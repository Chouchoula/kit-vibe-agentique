// Interface interne de paiement : le reste de l'application ne connaît que ces fonctions
// et ses propres statuts. Pour passer à un vrai agrégateur (Stripe, Flutterwave, pawaPay,
// CinetPay, dLocal…), écrire un adaptateur qui expose les mêmes fonctions.
// Voir la skill paiements-agregateurs du kit.
import { creerSimulateur } from './simulateur.mjs';

export function choisirAgregateur(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const nom = env.AGREGATEUR || (production ? '' : 'simulateur');
  // En production, jamais de repli silencieux sur le simulateur : sa page /simulateur/…/approuver
  // permettrait à n'importe qui de valider un paiement sans payer.
  if (!nom) throw new Error('AGREGATEUR manquant : obligatoire en production (voir .env.example)');
  if (nom === 'simulateur') {
    if (production) throw new Error('Le simulateur de paiement est interdit en production');
    return creerSimulateur({ secretNotification: env.SECRET_NOTIFICATION });
  }
  throw new Error(`Agrégateur non pris en charge dans l'exemple : ${nom}`);
}
