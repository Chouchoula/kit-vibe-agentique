# Node.js (Express) examples — adapt to the project's framework

Libraries: `argon2`, `express-session` (with a persistent store such as Redis or the database), `express-rate-limit`, `pino`. With Better Auth or a managed service these pieces are provided: keep the same settings.

## Argon2id hashing
```js
import argon2 from 'argon2';
const OPTIONS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 }; // OWASP minimum

export const hacher = (mdp) => argon2.hash(mdp, OPTIONS);
export async function verifier(hash, mdp) {
  const ok = await argon2.verify(hash, mdp);
  // Upgrade old hashes as users sign in.
  const aRehacher = ok && argon2.needsRehash(hash, OPTIONS);
  return { ok, aRehacher };
}
```

## Session and cookie
```js
app.set('trust proxy', 1); // behind an HTTPS proxy
app.use(session({
  name: '__Host-sid',
  secret: process.env.SESSION_SECRET,          // long random value, never committed
  resave: false, saveUninitialized: false,
  store,                                       // Redis or database, not memory in production
  cookie: { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 1000 * 60 * 60 * 8 },
}));
```

## Sign-in: limiting, single message, log
```js
import rateLimit from 'express-rate-limit';
const limiteConnexion = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
  keyGenerator: (req) => `${req.ip}:${String(req.body?.email || '').toLowerCase()}` });

app.post('/api/connexion', limiteConnexion, async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const user = await db.utilisateurs.trouverParEmail(email);   // parameterized query
  // Dummy hash when the account does not exist: same response time.
  const { ok, aRehacher } = await verifier(user?.hash ?? HASH_FACTICE, String(req.body?.motDePasse || ''));
  if (!user || !ok) {
    journal.warn({ evt: 'connexion_echec', email_hash: sha256(email), ip: req.ip });
    return res.status(401).json({ erreur: 'Incorrect email or password.' });
  }
  if (aRehacher) await db.utilisateurs.majHash(user.id, await hacher(req.body.motDePasse));
  req.session.regenerate((err) => {                           // new session id
    if (err) return res.status(500).end();
    req.session.userId = user.id;
    journal.info({ evt: 'connexion_ok', user: user.id, ip: req.ip });
    res.json({ ok: true });
  });
});
```

## Shared admin middleware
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
app.use('/admin', exigerRole('admin'));        // whole prefix, before the routes
app.use('/api/admin', exigerRole('admin'));
```

## Sign-out
```js
app.post('/api/deconnexion', (req, res) => req.session.destroy(() => res.clearCookie('__Host-sid', { path: '/' }).json({ ok: true })));
```
