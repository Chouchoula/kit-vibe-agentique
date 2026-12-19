// Interface interne de paiement : le reste de l'application ne connaît que ces fonctions
// et ses propres statuts. Pour passer à un vrai agrégateur (Stripe, Flutterwave, pawaPay,
// CinetPay, dLocal…), écrire un adaptateur qui expose les mêmes fonctions.
// Voir la skill paiements-agregateurs du kit.
import { creerSimulateur } from './simulateur.mjs';

export function choisirAgregateur(env = process.env) {
  const nom = env.AGREGATEUR || 'simulateur';
  if (nom === 'simulateur') return creerSimulateur({ secretNotification: env.SECRET_NOTIFICATION });
  throw new Error(`Agrégateur non pris en charge dans l'exemple : ${nom}`);
}
