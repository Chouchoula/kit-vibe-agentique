// Interface de la mini boutique. Le navigateur n'envoie que des identifiants de produits et des quantités.
const fmt = (n, devise = 'XAF') => `${new Intl.NumberFormat('fr-FR').format(n)} ${devise}`;
const $ = (id) => document.getElementById(id);
const panier = new Map();
let produits = [];

async function api(chemin, options) {
  const r = await fetch(chemin, { headers: { 'content-type': 'application/json' }, ...options });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.erreur || `erreur_${r.status}`);
  return data;
}

function afficherPanier() {
  const lignes = $('lignes');
  lignes.innerHTML = '';
  let total = 0;
  for (const [id, qte] of panier) {
    const p = produits.find((x) => x.id === id);
    total += p.prix * qte;
    const li = document.createElement('li');
    li.textContent = `${p.nom} × ${qte} — ${fmt(p.prix * qte)}`;
    lignes.append(li);
  }
  $('panier-vide').hidden = panier.size > 0;
  $('total').textContent = fmt(total);
  $('payer').disabled = panier.size === 0;
}

async function boutique() {
  ({ produits } = await api('/api/produits'));
  const ul = $('produits');
  for (const p of produits) {
    const li = document.createElement('li');
    li.className = 'produit';
    li.innerHTML = `<div class="icone" aria-hidden="true"></div><h3></h3><p class="prix"></p><button type="button">Ajouter au panier</button>`;
    li.querySelector('.icone').textContent = p.image;
    li.querySelector('h3').textContent = p.nom;
    li.querySelector('.prix').textContent = fmt(p.prix);
    li.querySelector('button').addEventListener('click', () => {
      panier.set(p.id, Math.min((panier.get(p.id) || 0) + 1, 20));
      afficherPanier();
      $('message').textContent = `${p.nom} ajouté au panier.`;
    });
    ul.append(li);
  }
  afficherPanier();
  $('payer').addEventListener('click', async () => {
    $('payer').disabled = true;
    $('message').textContent = 'Création de la commande…';
    try {
      const articles = [...panier].map(([id, qte]) => ({ id, qte }));
      const { commande, urlPaiement } = await api('/api/commandes', { method: 'POST', body: JSON.stringify({ articles }) });
      sessionStorage.setItem('commande', JSON.stringify(commande));
      location.href = urlPaiement;
    } catch (e) {
      $('message').innerHTML = '<span class="erreur"></span>';
      $('message').firstChild.textContent = `La commande n'a pas pu être créée (${e.message}). Aucun montant n'a été débité. Réessayez.`;
      $('payer').disabled = false;
    }
  });
}

async function paiement(idPaiement) {
  $('boutique').hidden = true;
  $('paiement').hidden = false;
  let commande = null;
  try { commande = JSON.parse(sessionStorage.getItem('commande')); } catch { /* rien */ }
  $('montant-paiement').textContent = commande ? fmt(commande.total, commande.devise) : '—';

  async function decider(action) {
    $('approuver').disabled = $('refuser').disabled = true;
    $('etat').textContent = 'Vérification du paiement…';
    await api(`/simulateur/${idPaiement}/${action}`, { method: 'POST' }).catch(() => null);
    // L'application ne se fie pas au retour du client : elle relit le statut de la commande.
    if (commande) {
      const { commande: c } = await api(`/api/commandes/${commande.id}`);
      $('etat').textContent = c.statut === 'paid' ? `Paiement confirmé. Commande ${c.id}.`
        : c.statut === 'failed' ? 'Paiement refusé. Aucun montant n\'a été débité.'
        : 'Paiement en attente de confirmation.';
    }
    $('retour').hidden = false;
  }
  $('approuver').addEventListener('click', () => decider('approuver'));
  $('refuser').addEventListener('click', () => decider('refuser'));
}

const m = location.pathname.match(/^\/payer\/(pay_[0-9a-f]+)$/);
(m ? paiement(m[1]) : boutique()).catch((e) => { $('message').textContent = `Erreur : ${e.message}`; });
