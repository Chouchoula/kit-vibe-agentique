# Email catalogue, security and sample code

The code samples and the template keep French identifiers and text, as in the kit's default language; the logic is the same in any language.

## Catalogue
| Email | Trigger | Essential content | Validity |
|---|---|---|---|
| Address verification | Sign-up, address change | Link or code, what happens if you didn't ask | 24 h |
| Password reset | "Forgot password" request | Single-use link, "if this wasn't you, ignore this message" | 15 to 60 min |
| Magic link or sign-in code | Passwordless sign-in | Link or 6-digit code, device and approximate location | 10 to 15 min |
| Security alert | New sign-in, password or address changed | What, when, from where; "this wasn't me" link | — |
| Order confirmation and receipt | Payment confirmed by the server (not by the client) | Items, total, currency, payment method (last 4 digits at most), reference | — |
| Payment failure or reminder | Aggregator notification | What failed, whether money was taken, how to retry | — |
| Shipping, delivery, appointment | Status change | Status, delay, tracking | — |
| Invitation | A member invites someone | Who invites, to what, single-use link | 7 days |
| Data export or deletion | User request | Confirmation, protected download link | 24 to 72 h |

## Password reset (Node.js, no dependency besides the provider)
```js
import crypto from 'node:crypto';

const APP_URL = process.env.APP_URL;           // e.g. https://app.example.com — never the Host header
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
  // Same answer in every case: doesn't reveal whether the account exists.
  return { message: 'If an account exists for this address, an email has just been sent.' };
}

export async function reinitialiser(jeton, nouveauMotDePasse, { db }) {
  const empreinte = crypto.createHash('sha256').update(String(jeton)).digest('hex');
  const ligne = await db.jetons.consommer({ type: 'reinitialisation', empreinte });  // deletes and returns the row, only once
  if (!ligne || ligne.expire < Date.now()) throw new Error('lien_invalide_ou_expire');
  await db.utilisateurs.changerMotDePasse(ligne.utilisateurId, nouveauMotDePasse);  // Argon2id or bcrypt hashing
  await db.sessions.revoquerTout(ligne.utilisateurId);
  await db.jetons.supprimerTout({ utilisateurId: ligne.utilisateurId, type: 'reinitialisation' });
}
```
Add rate limiting (for example 5 requests an hour per address and per IP) to `demanderReinitialisation`.

## Sending over SMTP with Nodemailer (send job)
```js
import nodemailer from 'nodemailer';

// Created once at startup. Locally: Mailpit (SMTP_HOST=localhost, SMTP_PORT=1025, no authentication).
const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
});

export async function envoyer({ a, sujet, texte, html }) {
  const info = await transport.sendMail({
    from: process.env.EMAIL_FROM,                // e.g. "Mini shop <orders@notifications.example.com>"
    replyTo: process.env.EMAIL_REPLY_TO,
    to: a, subject: sujet.replace(/[\r\n]+/g, ' '), text: texte, html,
  });
  return info.messageId;                         // to log, without the content
}
```
Provider SDKs (Resend, Postmark, SES, Brevo…) replace this transport with an API call; keep the same `envoyer` function.

## Minimal accessible HTML template
See the French reference for the full template: a 600 px `role="presentation"` table, `lang`, `color-scheme`, hidden preview text, one button plus the same link in text, and a "if you didn't ask, ignore this message" line. `{{prenom}}` and `{{lien}}` must be **escaped** by the template engine (React Email, MJML, Handlebars in escaped mode…). Provide the same information as plain text.

## Tests to write
- The generated link starts with `APP_URL`, even if the request has a different `Host` header.
- A token works only once; an expired token is refused.
- The answer is identical for a known and an unknown address (text, HTTP status, and comparable duration).
- A first name containing `<script>` appears escaped in the HTML.
- Two receipt requests for the same order send only one email (idempotency).
