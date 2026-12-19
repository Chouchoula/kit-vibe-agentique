// Simulateur d'agrégateur (mode test) : imite un agrégateur réel sans réseau ni compte marchand.
// - creerPaiement : renvoie une référence et une URL de paiement hébergée.
// - le client « approuve » sur cette page (comme une demande mobile money sur le téléphone) ;
// - le simulateur envoie alors une notification signée (HMAC-SHA256 du corps brut) ;
// - lireStatut : relecture du statut, seule source de vérité.
import crypto from 'node:crypto';

export function creerSimulateur({ secretNotification } = {}) {
  // Secret de notification : variable d'environnement, sinon un secret aléatoire de démonstration.
  const secret = secretNotification || crypto.randomBytes(32).toString('hex');
  const paiements = new Map();

  function signer(corpsBrut) {
    return crypto.createHmac('sha256', secret).update(corpsBrut).digest('hex');
  }

  return {
    nom: 'simulateur',
    signer,

    async creerPaiement({ montant, devise, reference, cleIdempotence }) {
      const existant = [...paiements.values()].find((p) => p.cleIdempotence === cleIdempotence);
      if (existant) return { id: existant.id, urlPaiement: `/payer/${existant.id}` };
      const id = 'pay_' + crypto.randomBytes(8).toString('hex');
      paiements.set(id, { id, montant, devise, reference, cleIdempotence, statut: 'pending', cree: Date.now() });
      return { id, urlPaiement: `/payer/${id}` };
    },

    /** Vérifie la signature d'une notification, en temps constant, sur le corps brut. */
    verifierNotification(corpsBrut, signature) {
      if (typeof signature !== 'string' || !/^[0-9a-f]{64}$/.test(signature)) return false;
      const attendu = Buffer.from(signer(corpsBrut), 'hex');
      const recu = Buffer.from(signature, 'hex');
      return attendu.length === recu.length && crypto.timingSafeEqual(attendu, recu);
    },

    async lireStatut(id) {
      const p = paiements.get(id);
      return p ? { id: p.id, statut: p.statut, montant: p.montant, devise: p.devise, reference: p.reference } : null;
    },

    /** Simule la décision du client (approuver ou refuser) puis construit la notification signée. */
    decider(id, approuve) {
      const p = paiements.get(id);
      if (!p || p.statut !== 'pending') return null;
      p.statut = approuve ? 'succeeded' : 'failed';
      const evenement = { id: 'evt_' + crypto.randomBytes(8).toString('hex'), type: 'payment.updated', paiement: p.id };
      const corps = JSON.stringify(evenement);
      return { corps, signature: signer(corps) };
    },
  };
}
