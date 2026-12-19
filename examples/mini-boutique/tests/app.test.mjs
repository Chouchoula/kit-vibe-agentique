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
