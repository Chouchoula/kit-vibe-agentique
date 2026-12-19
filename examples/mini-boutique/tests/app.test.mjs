import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerApp } from '../server/app.mjs';
import { creerSimulateur } from '../server/paiements/simulateur.mjs';

async function demarrer() {
  const agregateur = creerSimulateur({});
  const app = creerApp({ agregateur });
  await new Promise((r) => app.serveur.listen(0, r));
  const base = `http://127.0.0.1:${app.serveur.address().port}`;
  const post = (p, body, headers = {}) => fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { app, agregateur, base, post, fin: () => new Promise((r) => app.serveur.close(r)) };
}

test('le montant vient du catalogue, jamais du client', async () => {
  const s = await demarrer();
  const r = await s.post('/api/commandes', { articles: [{ id: 'cafe-250', qte: 2 }], montant: 1, total: 1, prix: 1 });
  assert.equal(r.status, 201);
  const { commande } = await r.json();
  assert.equal(commande.total, 5000);
  await s.fin();
});

test('panier invalide refusé', async () => {
  const s = await demarrer();
  for (const articles of [[], [{ id: 'inconnu', qte: 1 }], [{ id: 'cafe-250', qte: 0 }], [{ id: 'cafe-250', qte: 999 }]]) {
    assert.equal((await s.post('/api/commandes', { articles })).status, 400);
  }
  await s.fin();
});

test('notification à signature invalide : refusée, sans effet', async () => {
  const s = await demarrer();
  const { commande, urlPaiement } = await (await s.post('/api/commandes', { articles: [{ id: 'miel-500', qte: 1 }] })).json();
  const corps = JSON.stringify({ id: 'evt_faux', paiement: urlPaiement.split('/').pop() });
  assert.equal((await s.post('/api/paiements/notification', corps, { 'x-signature': 'a'.repeat(64) })).status, 401);
  assert.equal((await s.post('/api/paiements/notification', corps)).status, 401);
  assert.equal(s.app.commandes.get(commande.id).statut, 'pending');
  await s.fin();
});

test('parcours complet et idempotence : la même notification deux fois ne crédite qu\'une fois', async () => {
  const s = await demarrer();
  const { commande, urlPaiement } = await (await s.post('/api/commandes', { articles: [{ id: 'manioc-1kg', qte: 3 }] })).json();
  const notif = s.agregateur.decider(urlPaiement.split('/').pop(), true);
  const r1 = await s.post('/api/paiements/notification', notif.corps, { 'x-signature': notif.signature });
  const r2 = await s.post('/api/paiements/notification', notif.corps, { 'x-signature': notif.signature });
  assert.equal(r1.status, 200);
  assert.equal((await r2.json()).deja_traite, true);
  const lu = await (await fetch(`${s.base}/api/commandes/${commande.id}`)).json();
  assert.equal(lu.commande.statut, 'paid');
  await s.fin();
});

test('paiement refusé : commande non livrée', async () => {
  const s = await demarrer();
  const { commande, urlPaiement } = await (await s.post('/api/commandes', { articles: [{ id: 'cafe-250', qte: 1 }] })).json();
  const r = await s.post(`/simulateur/${urlPaiement.split('/').pop()}/refuser`, '');
  assert.equal(r.status, 200);
  assert.equal(s.app.commandes.get(commande.id).statut, 'failed');
  await s.fin();
});

test('montant différent chez l\'agrégateur : non livré', async () => {
  const s = await demarrer();
  const { commande, urlPaiement } = await (await s.post('/api/commandes', { articles: [{ id: 'cafe-250', qte: 1 }] })).json();
  s.app.commandes.get(commande.id).total = 999999; // simule un écart entre la commande et le paiement
  const notif = s.agregateur.decider(urlPaiement.split('/').pop(), true);
  const r = await s.post('/api/paiements/notification', notif.corps, { 'x-signature': notif.signature });
  assert.equal((await r.json()).livre, false);
  assert.equal(s.app.commandes.get(commande.id).statut, 'pending');
  await s.fin();
});

test('pages servies avec une politique de sécurité du contenu', async () => {
  const s = await demarrer();
  const r = await fetch(s.base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal((await fetch(s.base + '/../package.json')).status, 404);
  await s.fin();
});

// --- Protections ajoutées après l'audit /securiser (voir AUDIT-SECURITE.md) ---
import { choisirAgregateur } from '../server/paiements/index.mjs';

test('en-têtes de sécurité sur l\'API et sur les pages (HSTS, nosniff, anti-cadre)', async () => {
  const s = await demarrer();
  for (const chemin of ['/api/produits', '/']) {
    const r = await fetch(s.base + chemin);
    assert.match(r.headers.get('strict-transport-security') || '', /max-age=\d{7,}/, chemin);
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff', chemin);
    assert.equal(r.headers.get('x-frame-options'), 'DENY', chemin);
    assert.equal(r.headers.get('referrer-policy'), 'no-referrer', chemin);
  }
  assert.match((await fetch(s.base + '/')).headers.get('content-security-policy'), /frame-ancestors 'none'/);
  await s.fin();
});

test('commande refusée si le corps n\'est pas du JSON (formulaire d\'un autre site)', async () => {
  const s = await demarrer();
  const r = await fetch(s.base + '/api/commandes', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'articles=cafe-250' });
  assert.equal(r.status, 415);
  assert.equal(s.app.commandes.size, 0);
  await s.fin();
});

test('limite de requêtes : 429 au-delà du seuil, avec Retry-After, et alerte journalisée', async () => {
  const evenements = [];
  const agregateur = creerSimulateur({});
  const app = creerApp({ agregateur, limites: { commandes: { max: 3 } }, journal: (t) => evenements.push(t) });
  await new Promise((r) => app.serveur.listen(0, r));
  const base = `http://127.0.0.1:${app.serveur.address().port}`;
  const envoyer = () => fetch(base + '/api/commandes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ articles: [{ id: 'cafe-250', qte: 1 }] }) });
  for (let i = 0; i < 3; i++) assert.equal((await envoyer()).status, 201);
  const r = await envoyer();
  assert.equal(r.status, 429);
  assert.ok(Number(r.headers.get('retry-after')) > 0);
  assert.equal(app.commandes.size, 3);
  assert.ok(evenements.includes('alerte_limite_depassee'));
  await new Promise((r2) => app.serveur.close(r2));
});

test('signature de notification invalide : alerte journalisée (activité suspecte)', async () => {
  const evenements = [];
  const app = creerApp({ agregateur: creerSimulateur({}), journal: (t, d) => evenements.push([t, d]) });
  const [code] = await app.recevoirNotification('{"id":"evt_x"}', 'fausse', '203.0.113.7');
  assert.equal(code, 401);
  assert.deepEqual(evenements.find(([t]) => t === 'alerte_signature_invalide'), ['alerte_signature_invalide', { ip: '203.0.113.7' }]);
});

test('production : le simulateur de paiement est refusé, AGREGATEUR est obligatoire', () => {
  assert.throws(() => choisirAgregateur({ NODE_ENV: 'production' }), /AGREGATEUR manquant/);
  assert.throws(() => choisirAgregateur({ NODE_ENV: 'production', AGREGATEUR: 'simulateur' }), /interdit en production/);
  assert.ok(choisirAgregateur({}).decider, 'le simulateur reste disponible en développement');
});
