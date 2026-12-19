# Exemples Node.js (Express) — à adapter au framework du projet

Bibliothèques : `argon2`, `express-session` (avec un magasin persistant comme Redis ou la base), `express-rate-limit`, `pino`. Avec Better Auth ou un service géré, ces briques sont fournies : garder les mêmes réglages.

## Hachage Argon2id
```js
import argon2 from 'argon2';
const OPTIONS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 }; // minimum OWASP

export const hacher = (mdp) => argon2.hash(mdp, OPTIONS);
export async function verifier(hash, mdp) {
  const ok = await argon2.verify(hash, mdp);
  // Mettre à niveau un ancien hachage au fil des connexions.
  const aRehacher = ok && argon2.needsRehash(hash, OPTIONS);
  return { ok, aRehacher };
}
```

## Session et cookie
```js
app.set('trust proxy', 1); // derrière un proxy HTTPS
app.use(session({
  name: '__Host-sid',
  secret: process.env.SESSION_SECRET,          // longue valeur aléatoire, jamais commitée
  resave: false, saveUninitialized: false,
  store,                                       // Redis ou base, pas la mémoire en production
  cookie: { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 1000 * 60 * 60 * 8 },
}));
```

## Connexion : limitation, message unique, journal
```js
import rateLimit from 'express-rate-limit';
const limiteConnexion = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
  keyGenerator: (req) => `${req.ip}:${String(req.body?.email || '').toLowerCase()}` });

app.post('/api/connexion', limiteConnexion, async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const user = await db.utilisateurs.trouverParEmail(email);   // requête paramétrée
  // Hachage factice si le compte n'existe pas : même durée de réponse.
  const { ok, aRehacher } = await verifier(user?.hash ?? HASH_FACTICE, String(req.body?.motDePasse || ''));
  if (!user || !ok) {
    journal.warn({ evt: 'connexion_echec', email_hash: sha256(email), ip: req.ip });
    return res.status(401).json({ erreur: 'E-mail ou mot de passe incorrect.' });
  }
  if (aRehacher) await db.utilisateurs.majHash(user.id, await hacher(req.body.motDePasse));
  req.session.regenerate((err) => {                           // nouvel identifiant de session
    if (err) return res.status(500).end();
    req.session.userId = user.id;
    journal.info({ evt: 'connexion_ok', user: user.id, ip: req.ip });
    res.json({ ok: true });
  });
});
```

## Middleware commun pour l'administration
```js
function exigerRole(role) {
  return async (req, res, next) => {
    if (!req.session.userId) return res.status(401).json({ erreur: 'non_connecte' });
    const user = await db.utilisateurs.trouver(req.session.userId);
    if (!user || !user.roles.includes(role)) {
      journal.warn({ evt: 'acces_admin_refuse', user: req.session.userId, chemin: req.path, ip: req.ip });
      return res.status(403).json({ erreur: 'interdit' });
    }
    req.user = user; next();
  };
}
app.use('/admin', exigerRole('admin'));        // tout le préfixe, avant les routes
app.use('/api/admin', exigerRole('admin'));
```

## Déconnexion
```js
app.post('/api/deconnexion', (req, res) => req.session.destroy(() => res.clearCookie('__Host-sid', { path: '/' }).json({ ok: true })));
```
