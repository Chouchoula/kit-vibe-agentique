// Mini boutique : serveur HTTP sans dépendance.
// Règles appliquées (skill paiements-agregateurs) : montant calculé par le serveur, notification
// vérifiée (signature + relecture du statut), idempotence, statuts explicites, pas de secret côté client.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { PRODUITS, calculerTotal } from './catalogue.mjs';
import { choisirAgregateur } from './paiements/index.mjs';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const LIMITE_CORPS = 16 * 1024;

// En-têtes de sécurité envoyés sur toutes les réponses (pages et API).
const ENTETES_SECURITE = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains', // ignoré en http local, actif derrière HTTPS
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'cross-origin-opener-policy': 'same-origin',
};
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";

/** Limiteur de débit simple, en mémoire, par clé et par fenêtre fixe. En production multi-instance : Redis. */
export function creerLimiteur({ fenetreMs = 60_000, max = 30 } = {}) {
  const compteurs = new Map();
  return function autoriser(cle, maintenant = Date.now()) {
    const c = compteurs.get(cle);
    if (!c || maintenant - c.debut >= fenetreMs) {
      if (compteurs.size > 10_000) compteurs.clear(); // borne mémoire
      compteurs.set(cle, { debut: maintenant, n: 1 });
      return { ok: true };
    }
    c.n += 1;
    return c.n <= max ? { ok: true } : { ok: false, reessayerDans: Math.ceil((c.debut + fenetreMs - maintenant) / 1000) };
  };
}

export function creerApp({ agregateur = choisirAgregateur(), journal = () => {}, limites = {} } = {}) {
  // Limites par IP : création de commandes (anti-spam, la mémoire n'est pas infinie) et notifications.
  const limiteCommandes = creerLimiteur({ fenetreMs: 60_000, max: 10, ...limites.commandes });
  const limiteNotifications = creerLimiteur({ fenetreMs: 60_000, max: 120, ...limites.notifications });
  const commandes = new Map();          // id commande -> commande
  const evenementsTraites = new Set();  // idempotence : identifiants d'événements déjà traités

  function json(res, code, data) {
    res.writeHead(code, { ...ENTETES_SECURITE, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(data));
  }

  function lireCorps(req) {
    return new Promise((resolve, reject) => {
      let taille = 0; const morceaux = [];
      req.on('data', (c) => {
        taille += c.length;
        if (taille > LIMITE_CORPS) { reject(new Error('corps_trop_grand')); req.destroy(); return; }
        morceaux.push(c);
      });
      req.on('end', () => resolve(Buffer.concat(morceaux).toString('utf8')));
      req.on('error', reject);
    });
  }

  async function creerCommande(corps) {
    let demande;
    try { demande = JSON.parse(corps); } catch { return [400, { erreur: 'json_invalide' }]; }
    let panier;
    try { panier = calculerTotal(demande.articles); } catch (e) { return [400, { erreur: e.message }]; }
    // Tout champ « montant » ou « prix » envoyé par le client est ignoré : seul le catalogue fait foi.
    const id = 'cmd_' + crypto.randomBytes(6).toString('hex');
    const paiement = await agregateur.creerPaiement({
      montant: panier.total, devise: panier.devise, reference: id, cleIdempotence: `commande:${id}`,
    });
    const commande = { id, ...panier, statut: 'pending', paiementId: paiement.id, creee: new Date().toISOString() };
    commandes.set(id, commande);
    journal('commande_creee', { id, total: panier.total });
    return [201, { commande: publique(commande), urlPaiement: paiement.urlPaiement }];
  }

  async function recevoirNotification(corpsBrut, signature, ip = 'interne') {
    // 1. Signature sur le corps brut, en temps constant. Un échec est une activité suspecte : on la journalise.
    if (!agregateur.verifierNotification(corpsBrut, signature)) {
      journal('alerte_signature_invalide', { ip });
      return [401, { erreur: 'signature_invalide' }];
    }
    let evt;
    try { evt = JSON.parse(corpsBrut); } catch { return [400, { erreur: 'json_invalide' }]; }
    // 2. Idempotence : un événement déjà traité ne refait rien.
    if (evenementsTraites.has(evt.id)) return [200, { recu: true, deja_traite: true }];
    // 3. Relecture du statut chez l'agrégateur : seule source de vérité.
    const statut = await agregateur.lireStatut(evt.paiement);
    if (!statut) return [404, { erreur: 'paiement_inconnu' }];
    const commande = commandes.get(statut.reference);
    if (!commande || commande.paiementId !== statut.id) return [404, { erreur: 'commande_inconnue' }];
    // 4. Comparaison montant + devise avec la commande.
    if (statut.montant !== commande.total || statut.devise !== commande.devise) {
      journal('alerte_montant', { commande: commande.id });
      evenementsTraites.add(evt.id);
      return [200, { recu: true, livre: false }];
    }
    evenementsTraites.add(evt.id);
    if (commande.statut === 'pending') {
      if (statut.statut === 'succeeded') commande.statut = 'paid';
      else if (statut.statut === 'failed') commande.statut = 'failed';
    }
    journal('commande_mise_a_jour', { id: commande.id, statut: commande.statut });
    return [200, { recu: true }];
  }

  function publique(c) {
    return { id: c.id, statut: c.statut, total: c.total, devise: c.devise, lignes: c.lignes };
  }

  async function gerer(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const ip = req.socket.remoteAddress || 'inconnue';
    const refuserSiTropDeRequetes = (limiteur, route) => {
      const r = limiteur(ip);
      if (r.ok) return false;
      journal('alerte_limite_depassee', { ip, route });
      res.setHeader('retry-after', String(r.reessayerDans));
      json(res, 429, { erreur: 'trop_de_requetes' });
      return true;
    };
    try {
      if (req.method === 'GET' && url.pathname === '/api/produits') return json(res, 200, { produits: PRODUITS });
      if (req.method === 'POST' && url.pathname === '/api/commandes') {
        if (refuserSiTropDeRequetes(limiteCommandes, 'commandes')) return;
        // JSON obligatoire : un formulaire d'un autre site (requête « simple », sans prévol CORS) est refusé.
        if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return json(res, 415, { erreur: 'json_attendu' });
        const [code, data] = await creerCommande(await lireCorps(req));
        return json(res, code, data);
      }
      if (req.method === 'POST' && url.pathname === '/api/paiements/notification') {
        if (refuserSiTropDeRequetes(limiteNotifications, 'notification')) return;
        const [code, data] = await recevoirNotification(await lireCorps(req), req.headers['x-signature'], ip);
        return json(res, code, data);
      }
      const m = url.pathname.match(/^\/api\/commandes\/(cmd_[0-9a-f]+)$/);
      if (req.method === 'GET' && m) {
        const c = commandes.get(m[1]);
        return c ? json(res, 200, { commande: publique(c) }) : json(res, 404, { erreur: 'commande_inconnue' });
      }
      // Page de paiement hébergée par le simulateur (dans la réalité : page ou SDK de l'agrégateur).
      const p = url.pathname.match(/^\/simulateur\/(pay_[0-9a-f]+)\/(approuver|refuser)$/);
      if (req.method === 'POST' && p && agregateur.decider) {
        if (refuserSiTropDeRequetes(limiteCommandes, 'simulateur')) return;
        const notif = agregateur.decider(p[1], p[2] === 'approuver');
        if (!notif) return json(res, 409, { erreur: 'deja_decide' });
        const [code] = await recevoirNotification(notif.corps, notif.signature);
        return json(res, code === 200 ? 200 : 500, { ok: code === 200 });
      }
      if (req.method === 'GET') return servirFichier(url.pathname, res);
      return json(res, 404, { erreur: 'introuvable' });
    } catch (e) {
      return json(res, e.message === 'corps_trop_grand' ? 413 : 500, { erreur: e.message === 'corps_trop_grand' ? e.message : 'erreur_interne' });
    }
  }

  function servirFichier(chemin, res) {
    const nom = chemin === '/' || chemin.startsWith('/payer/') ? 'index.html' : path.basename(chemin);
    const fichier = path.join(PUBLIC, nom);
    if (!fichier.startsWith(PUBLIC) || !fs.existsSync(fichier)) return json(res, 404, { erreur: 'introuvable' });
    const types = { '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
    res.writeHead(200, {
      ...ENTETES_SECURITE,
      'content-type': types[path.extname(fichier)] || 'application/octet-stream',
      'content-security-policy': CSP,
    });
    fs.createReadStream(fichier).pipe(res);
  }

  return { serveur: http.createServer(gerer), commandes, recevoirNotification, agregateur };
}

// Chemins réels des deux côtés : sous macOS, /tmp et /var passent par des liens symboliques.
const estLance = (() => { try { return !!process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (estLance) {
  const port = Number(process.env.PORT) || 3000;
  creerApp({ journal: (t, d) => console.log(t, JSON.stringify(d)) }).serveur.listen(port, () => {
    console.log(`Mini boutique sur http://localhost:${port} (agrégateur : simulateur, mode test)`);
  });
}
