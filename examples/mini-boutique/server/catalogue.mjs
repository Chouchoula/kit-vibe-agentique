// Catalogue de la boutique : la seule source des prix. Le client n'envoie jamais un montant.
// Montants en entiers, dans l'unité de la devise (XAF n'a pas de décimales).
export const DEVISE = 'XAF';

export const PRODUITS = [
  { id: 'cafe-250', nom: 'Café moulu 250 g', prix: 2500, image: '☕' },
  { id: 'miel-500', nom: 'Miel de forêt 500 g', prix: 4000, image: '🍯' },
  { id: 'manioc-1kg', nom: 'Farine de manioc 1 kg', prix: 1500, image: '🌾' },
];

const QTE_MAX = 20;

/** Calcule le total d'un panier à partir du catalogue. Lève une erreur si le panier est invalide. */
export function calculerTotal(articles) {
  if (!Array.isArray(articles) || articles.length === 0) throw new Error('panier_vide');
  let total = 0;
  const lignes = [];
  for (const a of articles) {
    const produit = PRODUITS.find((p) => p.id === a?.id);
    const qte = Number(a?.qte);
    if (!produit) throw new Error('produit_inconnu');
    if (!Number.isInteger(qte) || qte < 1 || qte > QTE_MAX) throw new Error('quantite_invalide');
    total += produit.prix * qte;
    lignes.push({ id: produit.id, nom: produit.nom, qte, prix: produit.prix });
  }
  return { total, devise: DEVISE, lignes };
}
