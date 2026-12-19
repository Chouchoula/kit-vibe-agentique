# Catalogue des e-mails, sécurité et code d'exemple

## Catalogue
| E-mail | Déclencheur | Contenu essentiel | Durée de validité |
|---|---|---|---|
| Vérification d'adresse | Inscription, changement d'adresse | Lien ou code, ce qui se passe si on n'a rien demandé | 24 h |
| Réinitialisation du mot de passe | Demande « mot de passe oublié » | Lien à usage unique, « si ce n'est pas vous, ignorez ce message » | 15 à 60 min |
| Lien magique ou code de connexion | Connexion sans mot de passe | Lien ou code à 6 chiffres, appareil et lieu approximatif | 10 à 15 min |
| Alerte de sécurité | Nouvelle connexion, mot de passe ou adresse modifiés | Quoi, quand, d'où ; lien « ce n'était pas moi » | — |
| Confirmation de commande et reçu | Paiement confirmé par le serveur (pas par le client) | Articles, total, devise, moyen de paiement (4 derniers chiffres au plus), référence | — |
| Échec de paiement ou relance | Notification de l'agrégateur | Ce qui a échoué, si l'argent a été débité, comment réessayer | — |
| Expédition, livraison, rendez-vous | Changement de statut | Statut, délai, suivi | — |
| Invitation | Un membre invite quelqu'un | Qui invite, à quoi, lien à usage unique | 7 jours |
| Export ou suppression de données | Demande de l'utilisateur | Confirmation, lien de téléchargement protégé | 24 à 72 h |

## Réinitialisation de mot de passe (Node.js, sans dépendance hors fournisseur)
```js
import crypto from 'node:crypto';

const APP_URL = process.env.APP_URL;           // ex. https://app.exemple.com — jamais l'en-tête Host
const DUREE_MS = 30 * 60 * 1000;               // 30 minutes

export async function demanderReinitialisation(adresse, { db, file }) {
  const utilisateur = await db.utilisateurs.parEmail(adresse.trim().toLowerCase());
  if (utilisateur) {
    const jeton = crypto.randomBytes(32).toString('base64url');                   // 256 bits
    const empreinte = crypto.createHash('sha256').update(jeton).digest('hex');
    await db.jetons.remplacer({ utilisateurId: utilisateur.id, type: 'reinitialisation', empreinte, expire: Date.now() + DUREE_MS });
    const lien = new URL('/reinitialiser', APP_URL);
    lien.searchParams.set('jeton', jeton);
    await file.ajouter('email', { a: utilisateur.email, modele: 'reinitialisation', donnees: { lien: lien.href, prenom: utilisateur.prenom } },
      { cleIdempotence: `reinit:${utilisateur.id}:${empreinte.slice(0, 16)}` });
  }
  // Même réponse dans tous les cas : ne révèle pas si le compte existe.
  return { message: 'Si un compte existe pour cette adresse, un e-mail vient d\'être envoyé.' };
}

export async function reinitialiser(jeton, nouveauMotDePasse, { db }) {
  const empreinte = crypto.createHash('sha256').update(String(jeton)).digest('hex');
  const ligne = await db.jetons.consommer({ type: 'reinitialisation', empreinte });  // supprime et renvoie la ligne, une seule fois
  if (!ligne || ligne.expire < Date.now()) throw new Error('lien_invalide_ou_expire');
  await db.utilisateurs.changerMotDePasse(ligne.utilisateurId, nouveauMotDePasse);  // hachage Argon2id ou bcrypt
  await db.sessions.revoquerTout(ligne.utilisateurId);
  await db.jetons.supprimerTout({ utilisateurId: ligne.utilisateurId, type: 'reinitialisation' });
}
```
Ajouter une limitation de débit (par exemple 5 demandes par heure par adresse et par IP) sur `demanderReinitialisation`.

## Envoi par SMTP avec Nodemailer (tâche d'envoi)
```js
import nodemailer from 'nodemailer';

// Créé une seule fois au démarrage. En local : Mailpit (SMTP_HOST=localhost, SMTP_PORT=1025, sans authentification).
const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
});

export async function envoyer({ a, sujet, texte, html }) {
  const info = await transport.sendMail({
    from: process.env.EMAIL_FROM,                // ex. "Mini boutique <commandes@notifications.exemple.com>"
    replyTo: process.env.EMAIL_REPLY_TO,
    to: a, subject: sujet.replace(/[\r\n]+/g, ' '), text: texte, html,
  });
  return info.messageId;                         // à journaliser, sans le contenu
}
```
Les SDK des fournisseurs (Resend, Postmark, SES, Brevo…) remplacent ce transport par un appel d'API ; garder la même fonction `envoyer`.

## Modèle HTML minimal et accessible
```html
<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><title>Réinitialiser votre mot de passe</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;">
  <div style="display:none;max-height:0;overflow:hidden;">Ce lien est valable 30 minutes.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:8px;">
      <tr><td style="padding:32px;font:16px/1.5 Arial,Helvetica,sans-serif;color:#1f2328;">
        <h1 style="font-size:22px;margin:0 0 16px;">Réinitialiser votre mot de passe</h1>
        <p>Bonjour {{prenom}}, vous avez demandé à changer votre mot de passe.</p>
        <p style="margin:24px 0;"><a href="{{lien}}" style="background:#0b6e4f;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">Choisir un nouveau mot de passe</a></p>
        <p>Le lien est valable 30 minutes et ne fonctionne qu'une fois. Si le bouton ne marche pas, copiez cette adresse : <br><a href="{{lien}}">{{lien}}</a></p>
        <p>Si vous n'avez rien demandé, ignorez ce message : votre mot de passe ne change pas.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body>
</html>
```
`{{prenom}}` et `{{lien}}` doivent être **échappés** par le moteur de modèles (React Email, MJML, Handlebars en mode échappé…). Fournir la même information en version texte.

## Tests à écrire
- Le lien généré commence par `APP_URL`, même si la requête a un en-tête `Host` différent.
- Un jeton ne fonctionne qu'une fois ; un jeton expiré est refusé.
- La réponse est identique pour une adresse connue et inconnue (texte, code HTTP, et durée comparable).
- Un prénom contenant `<script>` apparaît échappé dans le HTML.
- Deux demandes de reçu pour la même commande n'envoient qu'un e-mail (idempotence).
