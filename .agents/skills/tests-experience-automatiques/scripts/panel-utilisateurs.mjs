#!/usr/bin/env node
// Panel d'utilisateurs simulés pour tester l'usage d'une application. Aucune dépendance, aucun réseau.
// Distribue des cartes « profil × tâche » (même graine = mêmes cartes), écrit une consigne par carte
// pour un sous-agent, vérifie les réponses et les compte. Le script ne répond jamais à la place d'un
// utilisateur. Les utilisateurs simulés trouvent des blocages ; ce ne sont pas de vrais clients.
//
//   node panel-utilisateurs.mjs init --taches ux/taches.json [--n 12] [--seed 7] [--dir ux/panel]
//   node panel-utilisateurs.mjs consignes [--vague 6]
//   node panel-utilisateurs.mjs verifier
//   node panel-utilisateurs.mjs enregistrer U003 < reponse.txt
//   node panel-utilisateurs.mjs bilan
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROFILS = [
  { id: 'presse', nom: 'Pressé', contexte: 'Tu as 2 minutes entre deux rendez-vous et tu lis en diagonale.' },
  { id: 'novice', nom: 'Novice numérique', contexte: 'Tu utilises surtout WhatsApp et tu as peur de faire une erreur irréversible.' },
  { id: 'reseau-lent', nom: 'Réseau lent', contexte: 'Ta connexion 3G est instable et ton forfait de données est presque épuisé.' },
  { id: 'entree-de-gamme', nom: 'Téléphone modeste', contexte: 'Ton téléphone a un petit écran et presque plus de stockage.' },
  { id: 'une-main', nom: 'Une main', contexte: 'Tu es debout dans un bus et tu tiens ton téléphone d\'une seule main.' },
  { id: 'lecteur-ecran', nom: 'Lecteur d\'écran', contexte: 'Tu es non-voyant et tu utilises un lecteur d\'écran : seuls les libellés et l\'ordre de lecture comptent.' },
  { id: 'malvoyant', nom: 'Vue basse', contexte: 'Tu agrandis le texte à 200 % ; un texte coupé ou trop pâle t\'arrête.' },
  { id: 'mefiant', nom: 'Méfiant', contexte: 'Tu as déjà été arnaqué en ligne : tu veux le prix total, les frais et la façon d\'annuler avant de payer.' },
  { id: 'langue-seconde', nom: 'Langue seconde', contexte: 'Tu lis le français lentement ; le jargon et les phrases longues te perdent.' },
  { id: 'habitue', nom: 'Habitué', contexte: 'Tu reviens chaque semaine et tu veux finir la tâche le plus vite possible.' },
  { id: 'interrompu', nom: 'Interrompu', contexte: 'Un appel t\'interrompt au milieu du parcours ; tu reviens deux minutes après.' },
  { id: 'daltonien', nom: 'Daltonien', contexte: 'Tu ne distingues pas le rouge du vert.' },
];
const CHAMPS = ['id', 'reussi', 'etapes', 'blocages', 'compris', 'aime', 'reviendrait'];
const VAGUE = 6;

export class ErreurPanel extends Error {}

// Générateur pseudo-aléatoire à graine (mulberry32) : mêmes entrées, mêmes cartes.
function aleatoire(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function validerTaches(t) {
  if (!t || typeof t !== 'object') throw new ErreurPanel('ux/taches.json doit être un objet JSON');
  for (const k of ['app', 'public', 'taches']) if (!t[k] || (Array.isArray(t[k]) && !t[k].length)) throw new ErreurPanel(`ux/taches.json doit contenir « ${k} »`);
  for (const x of t.taches) if (!x.id || !x.but || !x.succes) throw new ErreurPanel('chaque tâche a besoin de « id », « but » et « succes »');
}

export function distribuer(taches, n = 12, graine = 7) {
  validerTaches(taches);
  if (!Number.isInteger(n) || n < 1) throw new ErreurPanel('--n doit être un entier ≥ 1');
  const rnd = aleatoire(graine);
  const profils = [...PROFILS, ...(taches.profils || [])];
  const melange = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ordreProfils = melange(profils);
  const cartes = [];
  for (let i = 0; i < n; i++) {
    const p = ordreProfils[i % ordreProfils.length];
    const t = taches.taches[i % taches.taches.length];
    cartes.push({ id: 'U' + String(i + 1).padStart(3, '0'), profil: p.id, nom_profil: p.nom, contexte: p.contexte, tache: t.id, but: t.but, succes: t.succes, etapes_max: t.etapes_max ?? null });
  }
  return cartes;
}

const lire = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const ecrire = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };

const CONSIGNE = (c, t, sortie) => `Tu es un utilisateur simulé dans un test d'usage. L'équipe veut savoir où des gens comme toi bloquent dans l'application « ${t.app} ». Ta réponse n'est utile que si elle est honnête : un blocage signalé vaut mieux qu'un « tout va bien » poli.

=== QUI TU ES ===
Profil : ${c.nom_profil}. ${c.contexte}
Tu fais partie du public visé : ${t.public}.
=== FIN ===

=== TA TÂCHE ===
${c.but}
Elle est réussie quand : ${c.succes}${c.etapes_max ? `\nUne personne habituée y arrive en ${c.etapes_max} étapes au plus.` : ''}
=== FIN ===

Comment tester :
- Si l'application tourne (${t.url || 'adresse non fournie'}) et que tu as un outil de navigateur, fais la tâche dedans, comme ce profil le ferait.
- Sinon, lis le code des écrans concernés (pages, composants, textes) et suis le parcours tel qu'un utilisateur le verrait.
- Ne modifie aucun fichier de l'application. N'invente rien qui n'est pas dans l'app. N'entre aucune vraie donnée de paiement.
- Compte une étape par écran ou par action importante (toucher un bouton, remplir un champ).

Crée le fichier ${sortie} avec ton outil d'écriture de fichier (ne te contente pas d'afficher la réponse), contenant UNIQUEMENT ce JSON, sans balise markdown :
{
  "id": "${c.id}",
  "reussi": true ou false,
  "etapes": nombre d'étapes faites (entier),
  "blocages": ["chaque endroit où tu as hésité, bloqué ou failli abandonner, avec l'écran ou le fichier"],
  "compris": true si tu as compris à chaque instant ce qui se passait, sinon false,
  "incomprehensions": ["les mots, icônes ou messages que ce profil ne comprendrait pas"],
  "aime": ["ce que ce profil apprécierait"],
  "reviendrait": une note de 1 (jamais) à 5 (certainement),
  "pourquoi": "une ou deux phrases, avec ta voix de ${c.nom_profil}"
}
`;

export function init(dir, fichierTaches, n = 12, graine) {
  if (!fs.existsSync(fichierTaches)) throw new ErreurPanel(`fichier introuvable : ${fichierTaches}`);
  let taches;
  try { taches = lire(fichierTaches); } catch { throw new ErreurPanel(`${fichierTaches} n'est pas un JSON valide`); }
  const g = Number.isInteger(graine) ? graine : Math.floor(Math.random() * 1e6) + 1;
  const cartes = distribuer(taches, n, g);
  ecrire(path.join(dir, 'panel.json'), { n, graine: g, taches });
  ecrire(path.join(dir, 'cartes.json'), cartes);
  fs.mkdirSync(path.join(dir, 'consignes'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'reponses'), { recursive: true });
  return { cartes, graine: g };
}

function etat(dir) {
  if (!fs.existsSync(path.join(dir, 'panel.json'))) throw new ErreurPanel(`pas de panel dans ${dir} : lance d'abord « init »`);
  return { panel: lire(path.join(dir, 'panel.json')), cartes: lire(path.join(dir, 'cartes.json')) };
}

export function probleme(fichier, id) {
  if (!fs.existsSync(fichier)) return 'manquante';
  let r;
  try { r = lire(fichier); } catch { return 'JSON invalide'; }
  const manque = CHAMPS.filter((k) => !(k in r));
  if (manque.length) return 'champs manquants : ' + manque.join(', ');
  if (r.id !== id) return `id ${JSON.stringify(r.id)} au lieu de ${id}`;
  if (typeof r.reussi !== 'boolean' || typeof r.compris !== 'boolean') return '« reussi » et « compris » doivent valoir true ou false';
  if (!Number.isInteger(r.etapes) || r.etapes < 0) return '« etapes » doit être un entier ≥ 0';
  if (!Array.isArray(r.blocages) || !Array.isArray(r.aime)) return '« blocages » et « aime » doivent être des listes';
  if (!Number.isInteger(r.reviendrait) || r.reviendrait < 1 || r.reviendrait > 5) return '« reviendrait » doit être un entier de 1 à 5';
  return null;
}

export function consignes(dir, vague = VAGUE) {
  const { panel, cartes } = etat(dir);
  const afaire = [];
  for (const c of cartes) {
    const sortie = path.resolve(dir, 'reponses', c.id + '.json');
    if (probleme(sortie, c.id) === null) continue;
    const f = path.resolve(dir, 'consignes', c.id + '.md');
    fs.writeFileSync(f, CONSIGNE(c, panel.taches, sortie));
    afaire.push([c.id, f]);
  }
  const vagues = [];
  for (let i = 0; i < afaire.length; i += vague) vagues.push(afaire.slice(i, i + vague));
  return vagues;
}

export function verifier(dir) {
  const { cartes } = etat(dir);
  return cartes.map((c) => [c.id, probleme(path.join(dir, 'reponses', c.id + '.json'), c.id)]).filter(([, p]) => p);
}

export function enregistrer(dir, id, texte) {
  const { cartes } = etat(dir);
  if (!cartes.some((c) => c.id === id)) throw new ErreurPanel(`aucun utilisateur ${id} dans ce panel`);
  const debut = texte.indexOf('{'); const fin = texte.lastIndexOf('}');
  if (debut < 0 || fin < debut) throw new ErreurPanel('aucun objet JSON dans la réponse');
  let obj;
  try { obj = JSON.parse(texte.slice(debut, fin + 1)); } catch (e) { throw new ErreurPanel('le JSON de la réponse est invalide : ' + e.message); }
  const f = path.join(dir, 'reponses', id + '.json');
  ecrire(f, obj);
  const p = probleme(f, id);
  if (p) { fs.rmSync(f); throw new ErreurPanel(`réponse de ${id} invalide (${p}) : relance sa consigne`); }
  return f;
}

export function bilan(dir) {
  const { panel, cartes } = etat(dir);
  const lignes = []; const ignores = [];
  for (const c of cartes) {
    const f = path.join(dir, 'reponses', c.id + '.json');
    const p = probleme(f, c.id);
    if (p) { ignores.push([c.id, p]); continue; }
    lignes.push({ ...c, ...lire(f), id: c.id });
  }
  if (!lignes.length) throw new ErreurPanel('aucune réponse valide : lance d\'abord les consignes');
  const taux = (rs) => rs.filter((r) => r.reussi).length / rs.length;
  const grouper = (cle) => {
    const m = new Map();
    for (const r of lignes) m.set(r[cle], [...(m.get(r[cle]) || []), r]);
    return [...m].map(([k, rs]) => ({ groupe: k, n: rs.length, reussite: taux(rs), etapes: rs.reduce((s, r) => s + r.etapes, 0) / rs.length, reviendrait: rs.reduce((s, r) => s + r.reviendrait, 0) / rs.length })).sort((a, b) => a.reussite - b.reussite);
  };
  const compte = (cle) => {
    const m = new Map();
    for (const r of lignes) for (const x of r[cle] || []) { const k = String(x).trim(); if (k) m.set(k, [...(m.get(k) || []), r.id]); }
    return [...m].sort((a, b) => b[1].length - a[1].length).slice(0, 15);
  };
  return {
    app: panel.taches.app, graine: panel.graine, distribues: cartes.length, repondus: lignes.length, ignores,
    reussite: taux(lignes), compris: lignes.filter((r) => r.compris).length / lignes.length,
    reviendrait: lignes.reduce((s, r) => s + r.reviendrait, 0) / lignes.length,
    par_tache: grouper('tache'), par_profil: grouper('profil'),
    blocages: compte('blocages'), incomprehensions: compte('incomprehensions'), aime: compte('aime'),
    depassements: lignes.filter((r) => r.etapes_max && r.etapes > r.etapes_max).map((r) => ({ id: r.id, tache: r.tache, etapes: r.etapes, max: r.etapes_max })),
  };
}

export function bilanMarkdown(b) {
  const pc = (v) => `${Math.round(v * 100)} %`;
  const L = [`# Panel d'utilisateurs simulés : ${b.app}`, '',
    `**${pc(b.reussite)} de tâches réussies** sur ${b.repondus} utilisateurs simulés · compréhension ${pc(b.compris)} · reviendraient ${b.reviendrait.toFixed(1)}/5. Graine ${b.graine}.`, '',
    'Utilisateurs simulés, pas de vrais clients : ces taux sont des plafonds. Servez-vous-en pour trouver les blocages, puis confirmez avec de vraies personnes.'];
  if (b.ignores.length) L.push('', `${b.ignores.length} carte(s) sans réponse valide, exclue(s) : ${b.ignores.map(([i, p]) => `${i} (${p})`).join(', ')}.`);
  for (const [titre, cle] of [['Par tâche', 'par_tache'], ['Par profil', 'par_profil']]) {
    L.push('', `## ${titre}`, '', '| groupe | utilisateurs | réussite | étapes (moy.) | reviendrait |', '|---|---:|---:|---:|---:|');
    for (const g of b[cle]) L.push(`| ${g.groupe} | ${g.n} | ${pc(g.reussite)} | ${g.etapes.toFixed(1)} | ${g.reviendrait.toFixed(1)}/5 |`);
  }
  for (const [titre, cle] of [['Blocages les plus fréquents', 'blocages'], ['Mots ou messages incompris', 'incomprehensions'], ['Ce qui plaît', 'aime']]) {
    if (!b[cle].length) continue;
    L.push('', `## ${titre}`, '');
    for (const [k, ids] of b[cle]) L.push(`- ${k.replace(/\n/g, ' ')} (${ids.length} : ${ids.slice(0, 4).join(', ')})`);
  }
  if (b.depassements.length) {
    L.push('', '## Tâches plus longues que prévu', '');
    for (const d of b.depassements) L.push(`- ${d.id} · ${d.tache} : ${d.etapes} étapes (max ${d.max})`);
  }
  return L.join('\n') + '\n';
}

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else o._.push(argv[i]);
  }
  return o;
}

async function principal(argv) {
  const a = args(argv);
  const dir = a.dir || path.join('ux', 'panel');
  const cmd = a._[0];
  try {
    if (cmd === 'init') {
      if (!a.taches) throw new ErreurPanel('indique --taches ux/taches.json');
      const { cartes, graine } = init(dir, a.taches, a.n ? Number(a.n) : 12, a.seed !== undefined ? Number(a.seed) : undefined);
      console.log(`${cartes.length} cartes distribuées (graine ${graine}) dans ${dir}. Suite : consignes`);
    } else if (cmd === 'consignes') {
      const vagues = consignes(dir, a.vague ? Number(a.vague) : VAGUE);
      const n = vagues.reduce((s, v) => s + v.length, 0);
      if (!n) console.log('Toutes les réponses sont valides. Suite : bilan');
      else {
        console.log(`${n} consignes en ${vagues.length} vague(s). Lance un sous-agent par consigne, une vague à la fois :`);
        vagues.forEach((v, i) => console.log(`vague ${i + 1} : ${v.map(([id, f]) => `${id}=${f}`).join(' ')}`));
      }
    } else if (cmd === 'verifier') {
      const p = verifier(dir);
      if (!p.length) console.log('Toutes les réponses sont présentes et valides.');
      for (const [id, pb] of p) console.log(`${id} : ${pb}`);
      return p.length ? 1 : 0;
    } else if (cmd === 'enregistrer') {
      const id = a._[1];
      const texte = fs.readFileSync(0, 'utf8');
      console.log('enregistré : ' + enregistrer(dir, id, texte));
    } else if (cmd === 'bilan') {
      const b = bilan(dir);
      const sortie = a.sortie || path.join(dir, 'resultats.md');
      fs.writeFileSync(sortie, bilanMarkdown(b));
      ecrire(path.join(dir, 'resultats.json'), b);
      console.log(`${Math.round(b.reussite * 100)} % de réussite sur ${b.repondus} utilisateurs. Écrit : ${sortie}`);
    } else {
      console.log('Usage : init --taches ux/taches.json [--n 12] [--seed 7] | consignes | verifier | enregistrer <id> | bilan');
      return cmd ? 2 : 0;
    }
  } catch (e) {
    if (e instanceof ErreurPanel) { console.error('erreur : ' + e.message); return 2; }
    throw e;
  }
  return 0;
}

// Chemins réels des deux côtés : sous macOS, /tmp et /var passent par des liens symboliques.
const estLance = (() => { try { return !!process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (estLance) {
  principal(process.argv.slice(2)).then((c) => process.exit(c));
}
