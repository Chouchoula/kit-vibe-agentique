// Scanner intégré « durcissement » : configuration et pratiques de production vérifiables sans outil externe.
// Aucune dépendance. Résultats en SARIF dans security/reports/kit-durcissement.sarif, lus par la porte.
// Indices à confirmer par la revue (statut « potential »), sauf les fichiers secrets exposés ou suivis par Git,
// classés comme secrets et donc bloquants. Voir docs/CHECKLIST-SECURITE.md et la commande /securiser.
import fs from 'node:fs';
import path from 'node:path';
import { t } from './util.mjs';
import { spawnSync } from 'node:child_process';

const EXT = /\.(m?[jt]sx?|cjs|vue|svelte|astro|py|php|rb|go|java|kt|cs|html?)$|(^|[\\/])\.env(\.[\w-]+)?$|(^|[\\/])(settings|config)\.(py|ya?ml|json)$/i;
const SKIP = /(^|[\\/])(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.expo|vendor|coverage|\.kit|\.agents|\.claude|\.codex|\.github|security|docs|strix_runs|ux|Pods|\.dart_tool|playwright-report|test-results|\.venv|venv|__pycache__)([\\/]|$)/;
const TEST = /(^|[\\/])(tests?|__tests__|spec|e2e|fixtures?|mocks?)([\\/]|$)|\.(test|spec)\.[a-z]+$/i;
const PUBLIC_DIRS = ['public', 'static', 'www', 'wwwroot', 'htdocs', 'public_html', 'dist', 'build', 'out', 'web'];

export const RULES = [
  { id: 'DUR001', name: 'mode-debug-en-production', severity: '7.0', level: 'error', point: 20,
    text: 'Mode débogage activé dans une configuration qui peut partir en production (DEBUG=True, debug=True, APP_DEBUG=true) : il expose des traces, des variables et parfois une console. Le désactiver en production.',
    en: "Debug mode enabled in a configuration that can reach production (DEBUG=True, debug=True, APP_DEBUG=true): it exposes traces, variables and sometimes a console. Turn it off in production." },
  { id: 'DUR002', name: 'cors-trop-ouvert', severity: '7.0', level: 'error', point: 13,
    text: 'CORS trop ouvert : toutes les origines acceptées (« * », origine renvoyée telle quelle, CORS_ALLOW_ALL_ORIGINS), parfois avec les cookies. Lister les origines autorisées.',
    en: "CORS too open: every origin accepted (\"*\", origin echoed back, CORS_ALLOW_ALL_ORIGINS), sometimes with cookies. List the allowed origins." },
  { id: 'DUR003', name: 'cookie-non-securise', severity: '6.5', level: 'error', point: 15,
    text: 'Cookie de session sans protection (httpOnly ou secure à false, SameSite=None sans Secure, *_COOKIE_SECURE=False) : il peut être lu par un script ou envoyé en clair. Activer HttpOnly, Secure et SameSite=Lax ou Strict.',
    en: "Unprotected session cookie (httpOnly or secure set to false, SameSite=None without Secure, *_COOKIE_SECURE=False): a script can read it, or it travels in clear text. Turn on HttpOnly, Secure and SameSite=Lax or Strict." },
  { id: 'DUR004', name: 'requete-sql-construite', severity: '8.5', level: 'error', point: 10,
    text: 'Requête SQL construite par concaténation ou interpolation de variables : risque d\'injection SQL. Utiliser des requêtes paramétrées ou l\'ORM.',
    en: "SQL query built by concatenating or interpolating variables: SQL injection risk. Use parameterised queries or the ORM." },
  { id: 'DUR005', name: 'insertion-html-brute', severity: '6.0', level: 'warning', point: 7,
    text: 'Insertion de HTML brut (dangerouslySetInnerHTML, innerHTML, v-html, {@html}, |safe, mark_safe) : faille XSS si le contenu vient d\'un utilisateur. Afficher du texte, ou assainir avec DOMPurify ou équivalent.',
    en: "Raw HTML insertion (dangerouslySetInnerHTML, innerHTML, v-html, {@html}, |safe, mark_safe): XSS flaw if the content comes from a user. Display text, or sanitise with DOMPurify or equivalent." },
  { id: 'DUR006', name: 'hachage-faible-mot-de-passe', severity: '8.0', level: 'error', point: 5,
    text: 'Mot de passe haché avec un algorithme rapide (MD5, SHA-1, SHA-256…) ou bcrypt avec un coût inférieur à 10 : il se casse rapidement en cas de fuite. Utiliser Argon2id (ou bcrypt coût ≥ 10 sur un ancien système).',
    en: "Password hashed with a fast algorithm (MD5, SHA-1, SHA-256…) or bcrypt with a cost below 10: it is cracked quickly after a leak. Use Argon2id (or bcrypt cost ≥ 10 on an older system)." },
  { id: 'DUR007', name: 'fichier-expose', severity: '7.5', level: 'error', point: 23,
    text: 'Fichier sensible dans un dossier servi publiquement (sauvegarde, base de données, dossier .git, carte de sources, clé) : n\'importe qui peut le télécharger. Le retirer du dossier public.',
    en: "Sensitive file in a publicly served folder (backup, database, .git folder, source map, key): anyone can download it. Remove it from the public folder." },
  { id: 'DUR008', name: 'fichier-secret-expose', severity: '9.5', level: 'error', category: 'secret', point: 23,
    text: 'Fichier d\'environnement ou clé privée dans un dossier servi publiquement : les secrets sont téléchargeables. Le retirer, puis révoquer et remplacer les secrets.',
    en: "Environment file or private key in a publicly served folder: the secrets can be downloaded. Remove it, then revoke and replace the secrets." },
  { id: 'DUR009', name: 'televersement-sans-limite', severity: '6.5', level: 'error', point: 18,
    text: 'Téléversement de fichiers sans limite de taille ou sans filtre de type visible (multer, formidable, busboy, Flask, FastAPI) : déni de service et dépôt de fichiers dangereux. Fixer une taille maximale (limits.fileSize, MAX_CONTENT_LENGTH, max_body_size) et vérifier le contenu réel du fichier.',
    en: "File upload with no visible size limit or type filter (multer, formidable, busboy, Flask, FastAPI): denial of service and upload of dangerous files. Set a size limit (limits.fileSize, MAX_CONTENT_LENGTH, max_body_size) and check the file's real content." },
  { id: 'DUR010', name: 'en-tetes-securite-absents', severity: '5.5', level: 'warning', point: 14,
    text: 'Aucun en-tête de sécurité visible (helmet, Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options) pour ce serveur web. Les ajouter, HSTS compris pour imposer HTTPS.',
    en: "No visible security header (helmet, Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options) for this web server. Add them, HSTS included to enforce HTTPS." },
  { id: 'DUR011', name: 'https-non-impose', severity: '5.5', level: 'warning', point: 4,
    text: 'HTTPS non imposé : redirection désactivée (SECURE_SSL_REDIRECT=False) ou adresse http:// vers un service distant. Utiliser https:// partout et activer HSTS.',
    en: "HTTPS not enforced: redirect turned off (SECURE_SSL_REDIRECT=False) or http:// address to a remote service. Use https:// everywhere and turn on HSTS." },
  { id: 'DUR012', name: 'pas-de-limite-de-requetes', severity: '6.0', level: 'warning', point: 12,
    text: 'Routes de connexion, d\'inscription ou de code présentes, mais aucune limitation de débit visible dans le projet : attaques par force brute possibles. Ajouter une limite de requêtes par IP et par compte.',
    en: "Login, sign-up or code routes exist, but no rate limiting is visible in the project: brute-force attacks are possible. Add a request limit per IP and per account." },
  { id: 'DUR013', name: 'route-admin-sans-controle', severity: '7.5', level: 'error', point: 9,
    text: 'Route d\'administration déclarée sans contrôle d\'authentification ou de rôle visible à proximité. Vérifier qu\'un middleware ou un garde exige un administrateur connecté, côté serveur.',
    en: "Admin route declared with no authentication or role check visible nearby. Verify that a middleware or guard requires a signed-in administrator, on the server." },
  { id: 'DUR014', name: 'csrf-absent', severity: '6.0', level: 'warning', point: 16,
    text: 'Sessions par cookie utilisées, mais aucune protection CSRF visible (jeton CSRF, SameSite=Lax/Strict) : un site tiers peut déclencher des actions au nom de l\'utilisateur.',
    en: "Cookie sessions used, but no visible CSRF protection (CSRF token, SameSite=Lax/Strict): another site can trigger actions on the user's behalf." },
  { id: 'DUR015', name: 'variables-environnement-non-documentees', severity: '4.0', level: 'warning', point: 11,
    text: 'Variables d\'environnement utilisées par le code mais absentes du fichier d\'exemple (.env.example), ou aucun fichier d\'exemple : configuration incomplète en production. Les documenter et les valider au démarrage.',
    en: "Environment variables used by the code but missing from the example file (.env.example), or no example file: incomplete configuration in production. Document them and validate them at start-up." },
  { id: 'DUR016', name: 'dependance-inutilisee', severity: '2.0', level: 'note', point: 22,
    text: 'Dépendance déclarée dans package.json mais jamais importée ni utilisée dans les scripts : surface d\'attaque inutile. La retirer après vérification.',
    en: "Dependency declared in package.json but never imported nor used in the scripts: needless attack surface. Remove it after checking." },
  { id: 'DUR017', name: 'env-suivi-par-git', severity: '9.0', level: 'error', category: 'secret', point: 2,
    text: 'Fichier .env (hors exemple) suivi par Git : ses secrets sont dans l\'historique. Le retirer du suivi, l\'ajouter à .gitignore, puis révoquer et remplacer les secrets.',
    en: ".env file (not an example) tracked by Git: its secrets are in the history. Stop tracking it, add it to .gitignore, then revoke and replace the secrets." },
  { id: 'DUR018', name: 'env-absent-de-gitignore', severity: '4.0', level: 'warning', point: 2,
    text: 'Le fichier .gitignore ne protège pas .env : un secret risque d\'être commité. Ajouter .env et .env.* (sauf .env.example).',
    en: "The .gitignore file does not protect .env: a secret could be committed. Add .env and .env.* (except .env.example)." },
  { id: 'DUR019', name: 'pas-de-journal-securite', severity: '4.0', level: 'warning', point: 8,
    text: 'Routes de connexion présentes mais aucune journalisation visible (logger, pino, winston, logging, Sentry) : les tentatives suspectes ne laissent pas de trace. Journaliser les échecs de connexion, réinitialisations et changements de rôle.',
    en: "Login routes exist but no logging is visible (logger, pino, winston, logging, Sentry): suspicious attempts leave no trace. Log failed logins, resets and role changes." },
  { id: 'DUR020', name: 'secret-dans-historique-git', severity: '9.5', level: 'error', category: 'secret', point: 24,
    text: 'Secret détecté dans l\'historique Git (un commit passé l\'a ajouté, même s\'il a été retiré depuis) : il reste lisible par toute personne qui a cloné le dépôt. Révoquer et remplacer le secret ; réécrire l\'historique seulement après coup (git filter-repo).',
    en: "Secret found in the Git history (a past commit added it, even if it was removed since): anyone who cloned the repository can still read it. Revoke and replace the secret; rewrite the history only afterwards (git filter-repo)." },
  { id: 'DUR021', name: 'env-dans-historique-git', severity: '8.0', level: 'error', category: 'secret', point: 24,
    text: 'Un fichier .env a été commité dans le passé : les secrets qu\'il contenait sont dans l\'historique. Les considérer comme exposés : révoquer et remplacer.',
    en: "A .env file was committed in the past: the secrets it held are in the history. Treat them as exposed: revoke and replace them." },
];
const BY_ID = Object.fromEntries(RULES.map((r) => [r.id, r]));

function walk(dir, root, out = [], filter = EXT) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const relp = path.relative(root, full);
    if (SKIP.test(relp)) continue;
    if (e.isDirectory()) walk(full, root, out, filter);
    else if (filter.test(e.name) && !TEST.test(relp)) out.push(full);
  }
  return out;
}
// Chaîne littérale constante : même guillemet au début et à la fin, sans ${…} ni concaténation.
function constantString(expr) {
  const e = expr.trim().replace(/;\s*$/, '').trim();
  const q = e[0];
  if (!['"', "'", '`'].includes(q) || e.length < 2 || e[e.length - 1] !== q) return false;
  const body = e.slice(1, -1);
  if (q === '`' && body.includes('${')) return false;
  for (let i = 0; i < body.length; i++) { if (body[i] === '\\') { i++; continue; } if (body[i] === q) return false; }
  return true;
}
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
const exists = (p) => { try { fs.accessSync(p); return true; } catch { return false; } };

const SENSITIVE_ROUTE = /['"`]\/?(api\/)?[\w/-]*(login|signin|sign-in|connexion|register|signup|inscription|forgot|reset|otp|verify|commandes?|orders?|checkout|paiements?|payments?|webhooks?|notifications?|contact|upload|televers)\b/i;
const AUTH_ROUTE = /['"`]\/?(api\/)?(auth\/)?(login|signin|sign-in|connexion|register|signup|sign-up|inscription|forgot|reset|otp|verify|mot-de-passe)\b/i;
const ENV_USE = /process\.env\.([A-Z][A-Z0-9_]+)|process\.env\[['"]([A-Z][A-Z0-9_]+)['"]\]|import\.meta\.env\.([A-Z][A-Z0-9_]+)|os\.environ(?:\.get)?\(?\[?\s*['"]([A-Z][A-Z0-9_]+)['"]|os\.getenv\(\s*['"]([A-Z][A-Z0-9_]+)['"]|\benv\(\s*['"]([A-Z][A-Z0-9_]+)['"]|\benv\.([A-Z][A-Z0-9_]{2,})\b/g;
const RATE_LIMIT = /rate.?limit|ratelimit|limiter|limiteur|limite.?de.?(d[ée]bit|requ[êe]tes)|throttl|slowDown|@nestjs\/throttler|django[-_]ratelimit|RateLimiter|upstash\/ratelimit|express-brute|limitRequest/i;
const LOGGING = /\b(pino|winston|bunyan|logger|log4js|logging\.getLogger|Sentry|structlog|monolog|console\.(warn|error))\b/;
const SESSION_COOKIE = /express-session|cookie-session|req\.session|SESSION_ENGINE|session_start\(|iron-session|lucia/i;
const CSRF = /csrf|csurf|xsrf|lusca|sameSite\s*:\s*['"](strict|lax)|SameSite=(Strict|Lax)|double.?submit|@fastify\/csrf/i;
const ADMIN_GUARD = /auth|admin|role|permission|guard|protect|requireUser|ensureLogged|login_required|staff_member_required|superuser|verifyToken|jwt|session|@UseGuards|middleware|isStaff|withAuth|can\(|authorize|policy/i;

export function scanHardening(root) {
  const findings = [];
  const add = (rule, file, line, detail) => findings.push({ rule, file, line, ...(detail ? { detail } : {}) });
  const files = walk(root, root);
  const texts = new Map();
  for (const f of files) {
    try { const txt = fs.readFileSync(f, 'utf8'); if (txt.length < 1_500_000) texts.set(path.relative(root, f).split(path.sep).join('/'), txt); } catch { /* illisible */ }
  }
  const all = [...texts.values()].join('\n');
  // Limite de taille pour Flask et FastAPI : réglage du projet (hors commentaires) ou du serveur (nginx, .conf).
  const pyLimit = [...texts].some(([relp, txt]) => /\.py$/i.test(relp) && /^[^#\n]*\b(MAX_CONTENT_LENGTH['"\]]*|max_body_size)\s*=(?!=)(?!\s*None\b)/m.test(txt))
    || walk(root, root, [], /\.conf$/i).some((f) => { try { return /^\s*client_max_body_size\s+(?!0\s*;)/m.test(fs.readFileSync(f, 'utf8')); } catch { return false; } });
  let firstAuthRoute = null;
  let expressFile = null;
  let firstSensitiveRoute = null;
  let serverFile = null;

  for (const [relp, text] of texts) {
    const isEnv = /(^|\/)\.env/.test(relp);
    const isProdEnv = /(^|\/)\.env\.(prod|production)$/.test(relp);
    const lines = text.split('\n');

    // DUR001 mode debug
    const isDevFile = /(^|\/)(dev|development|local|test)[\w.-]*\.(py|ya?ml|json)$|settings[\\/](dev|local|test)/i.test(relp);
    lines.forEach((l, i) => {
      if (/^\s*#|^\s*\/\//.test(l)) return;
      if (!isDevFile && /^\s*DEBUG\s*=\s*True\b/.test(l) && /\.py$/.test(relp)) add('DUR001', relp, i + 1);
      if (/\.run\([^)]*debug\s*=\s*True/.test(l)) add('DUR001', relp, i + 1);
      if (isProdEnv && /^\s*(APP_DEBUG|DEBUG)\s*=\s*(true|1|True)\b/.test(l)) add('DUR001', relp, i + 1);
      if (/productionBrowserSourceMaps\s*:\s*true/.test(l)) add('DUR007', relp, i + 1, t('cartes de sources publiées en production', 'source maps published in production'));
    });
    if (isEnv) continue;

    // DUR002 CORS
    lines.forEach((l, i) => {
      const win = lines.slice(Math.max(0, i - 4), i + 5).join('\n');
      if (/origin\s*:\s*['"]\*['"]/.test(l) && /credentials\s*:\s*true/.test(win)) add('DUR002', relp, i + 1, t('toutes les origines avec cookies', 'every origin, with cookies'));
      else if (/origin\s*:\s*true\b/.test(l) || /callback\(\s*null\s*,\s*origin\s*\)/.test(l)) add('DUR002', relp, i + 1, t('origine renvoyée telle quelle', 'origin echoed back'));
      else if (/CORS_(ALLOW_ALL_ORIGINS|ORIGIN_ALLOW_ALL)\s*=\s*True/.test(l)) add('DUR002', relp, i + 1);
      else if (/Access-Control-Allow-Origin['"]?\s*[,:]\s*['"]\*['"]/.test(l) && /Allow-Credentials['"]?\s*[,:]\s*['"]?true/i.test(win)) add('DUR002', relp, i + 1, t('toutes les origines avec cookies', 'every origin, with cookies'));
    });

    // DUR003 cookies
    lines.forEach((l, i) => {
      if (/\b(httpOnly|httponly)\s*:\s*false\b/.test(l) || /\bsecure\s*:\s*false\b/.test(l) && /cookie|session/i.test(lines.slice(Math.max(0, i - 6), i + 2).join('\n'))) add('DUR003', relp, i + 1);
      if (/(SESSION|CSRF)_COOKIE_(SECURE|HTTPONLY)\s*=\s*False/.test(l)) add('DUR003', relp, i + 1);
      if (/sameSite\s*:\s*['"]none['"]/i.test(l) && !/secure\s*:\s*true/.test(lines.slice(Math.max(0, i - 4), i + 5).join('\n'))) add('DUR003', relp, i + 1, t('SameSite=None sans Secure', 'SameSite=None without Secure'));
    });

    // DUR004 SQL construit
    lines.forEach((l, i) => {
      const call = /(\.query|\.execute|\.raw|\$queryRawUnsafe|\$executeRawUnsafe|knex\.raw|sequelize\.query|cursor\.execute|\.exec|db\.(all|get|run|prepare))\s*\(/.exec(l);
      if (!call) return;
      const rest = l.slice(call.index + call[0].length) + (lines[i + 1] || '');
      const sql = /(SELECT|INSERT|UPDATE|DELETE|WHERE|FROM)\b/i;
      if (/`[^`]*\$\{/.test(rest) && sql.test(rest)) add('DUR004', relp, i + 1, t('interpolation ${…}', '${…} interpolation'));
      else if (/['"][^'"]*(SELECT|INSERT|UPDATE|DELETE|WHERE)[^'"]*['"]\s*\+\s*[A-Za-z_$]/i.test(rest)) add('DUR004', relp, i + 1, t('concaténation', 'concatenation'));
      else if (/\bf['"][^'"]*(SELECT|INSERT|UPDATE|DELETE|WHERE)[^'"]*\{/i.test(rest) || /['"][^'"]*(SELECT|INSERT|UPDATE|DELETE|WHERE)[^'"]*%s?['"]\s*%\s*[\w(]/i.test(rest)) add('DUR004', relp, i + 1, t('formatage de chaîne', 'string formatting'));
    });

    // DUR005 HTML brut
    lines.forEach((l, i) => {
      if (/dangerouslySetInnerHTML|\bv-html\s*=|\{@html\s|bypassSecurityTrust\w*\(|\bmark_safe\(|\|\s*safe\b|\bMarkup\(/.test(l)) add('DUR005', relp, i + 1);
      else {
        // Une chaîne constante (sans ${…}) affectée à innerHTML n'est pas une faille : seule une valeur variable compte.
        const h = /\.(innerHTML|outerHTML)\s*\+?=\s*(.*)$/.exec(l);
        if ((h && !constantString(h[2])) || /document\.write\(\s*(?!['"`])/.test(l)) add('DUR005', relp, i + 1);
      }
    });

    // DUR006 hachage faible
    lines.forEach((l, i) => {
      const win = lines.slice(Math.max(0, i - 3), i + 4).join('\n');
      if ((/createHash\(\s*['"](md5|sha1|sha256|sha512)['"]\s*\)/.test(l) || /hashlib\.(md5|sha1|sha256|sha512)\(/.test(l) || /\b(md5|sha1)\(\s*\$?\w*pass/i.test(l)) && /pass(word|wd)?|mot.?de.?passe|mdp/i.test(win)) add('DUR006', relp, i + 1);
      const b = /bcrypt\w*\.(hash|hashSync|genSalt|genSaltSync)\([^)]*?\b([4-9])\s*\)/.exec(l) || /bcrypt\.gensalt\(\s*(rounds\s*=\s*)?([4-9])\s*\)/.exec(l);
      if (b) add('DUR006', relp, i + 1, t(`bcrypt coût ${b[2]}`, `bcrypt cost ${b[2]}`));
    });

    // DUR009 téléversement
    lines.forEach((l, i) => {
      if (/\.py$/i.test(relp)) {
        // Python : Flask (request.files) et FastAPI / Starlette (UploadFile, File()) ; les lignes d'import ne comptent pas.
        const upload = !/^\s*(#|from\b|import\b|\w+\s*,?\s*$)/.test(l) && (/\brequest\.files\b|\bUploadFile\b/.test(l) || (/\bFile\s*\(/.test(l) && /\bfastapi\b/i.test(text)));
        if (upload && !pyLimit) add('DUR009', relp, i + 1, t('pas de limite de taille', 'no size limit'));
        return;
      }
      if (!/\bmulter\(|\bformidable\(|new\s+IncomingForm\(|\bbusboy\(|Busboy\(/i.test(l)) return;
      const win = lines.slice(i, i + 10).join('\n');
      if (!/limits|fileSize|maxFileSize|maxFiles/.test(win)) add('DUR009', relp, i + 1, t('pas de limite de taille', 'no size limit'));
      else if (/\bmulter\(/.test(l) && !/fileFilter/.test(win) && !/fileTypeFromBuffer|file-type|magic|mimetype/i.test(text)) add('DUR009', relp, i + 1, t('pas de filtre de type', 'no type filter'));
    });

    // DUR011 HTTPS
    lines.forEach((l, i) => {
      if (/SECURE_SSL_REDIRECT\s*=\s*False/.test(l)) add('DUR011', relp, i + 1);
      const m = /['"`]http:\/\/(?!localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|[\w.-]*example\.(com|org)|www\.w3\.org|schemas\.|json-schema\.org|xmlns|purl\.org|ns\.adobe)[\w.-]+\.[a-z]{2,}/i.exec(l);
      if (m && !/xmlns|DOCTYPE|@see|https?:\/\/[^'"`]*\.(dtd|xsd)/.test(l)) add('DUR011', relp, i + 1, t('adresse http://', 'http:// address'));
    });

    // DUR013 routes admin
    lines.forEach((l, i) => {
      if (!/(\.(get|post|put|patch|delete|use|all)|router\.\w+|@(Get|Post|Put|Patch|Delete|Controller)|\bpath|Route::\w+|\bre_path|\burl)\s*\(\s*['"`]\/?admin\b/i.test(l)) return;
      const win = lines.slice(Math.max(0, i - 3), i + 4).join('\n').replace(/['"`]\/?admin[\w/-]*['"`]/gi, '');
      if (!ADMIN_GUARD.test(win)) add('DUR013', relp, i + 1);
    });

    const serverSide = /createServer|express\(|fastify|router\.|@Controller|urlpatterns|Route::|app\.(get|post|route)|\breq\.|request\.(method|form|json)/.test(text);
    if (!firstSensitiveRoute && serverSide) { const m = SENSITIVE_ROUTE.exec(text); if (m && /(\.(get|post|put|use|all)|router\.|@(Get|Post)|\bpath|Route::|app\.route|pathname)/.test(text)) firstSensitiveRoute = [relp, lineOf(text, m.index)]; }
    if (!serverFile) { const k = text.search(/\bexpress\(\)|\b(http|https)\.createServer\(|\bcreateServer\(|\bFastify\(|\bfastify\(|new\s+Hono\(|\bKoa\(\)/); if (k >= 0) serverFile = [relp, lineOf(text, k)]; }
    if (!firstAuthRoute) { const m = AUTH_ROUTE.exec(text); if (m && /(\.(get|post|put|use|all)|router\.|@(Get|Post)|\bpath|Route::|app\.route)\s*\(/.test(text)) firstAuthRoute = [relp, lineOf(text, m.index)]; }
    if (!expressFile && /\bexpress\(\)/.test(text)) expressFile = [relp, lineOf(text, text.search(/\bexpress\(\)/))];
  }

  // Contrôles à l'échelle du projet
  const limitTarget = firstAuthRoute || firstSensitiveRoute;
  if (limitTarget && !RATE_LIMIT.test(all)) add('DUR012', limitTarget[0], limitTarget[1]);
  if (firstAuthRoute && !LOGGING.test(all)) add('DUR019', firstAuthRoute[0], firstAuthRoute[1]);
  if (SESSION_COOKIE.test(all) && !CSRF.test(all)) {
    const [relp, text] = [...texts].find(([, txt]) => SESSION_COOKIE.test(txt));
    add('DUR014', relp, lineOf(text, text.search(SESSION_COOKIE)));
  }
  const nextConfig = ['next.config.js', 'next.config.mjs', 'next.config.ts'].find((f) => exists(path.join(root, f)));
  const headersSeen = /helmet|Content-Security-Policy|Strict-Transport-Security|X-Content-Type-Options|SECURE_HSTS_SECONDS|SecurityMiddleware/i.test(all);
  const webServer = expressFile || serverFile;
  if (webServer && !headersSeen) add('DUR010', webServer[0], webServer[1]);
  else if (webServer && !/Strict-Transport-Security|\bhsts\b|SECURE_HSTS_SECONDS|helmet\(/i.test(all)) add('DUR011', webServer[0], webServer[1], t('en-tête Strict-Transport-Security (HSTS) absent', 'Strict-Transport-Security (HSTS) header missing'));
  else if (nextConfig && !headersSeen && !/async\s+headers\s*\(/.test(fs.readFileSync(path.join(root, nextConfig), 'utf8'))) add('DUR010', nextConfig, 1);

  // DUR007 / DUR008 fichiers exposés dans les dossiers publics
  for (const d of PUBLIC_DIRS) {
    const dir = path.join(root, d);
    if (!exists(dir)) continue;
    const stack = [dir];
    while (stack.length) {
      const cur = stack.pop();
      let ents = [];
      try { ents = fs.readdirSync(cur, { withFileTypes: true }); } catch { continue; }
      for (const e of ents) {
        const full = path.join(cur, e.name);
        const relp = path.relative(root, full).split(path.sep).join('/');
        if (e.isDirectory()) {
          if (e.name === '.git') add('DUR007', relp, 1, t('dossier .git publié', 'published .git folder'));
          else if (e.name !== 'node_modules') stack.push(full);
          continue;
        }
        if (/^\.env(\.(?!example|sample|template)[\w-]+)?$/.test(e.name) || /\.(pem|key|p12|pfx)$|^id_(rsa|ed25519)$/.test(e.name)) add('DUR008', relp, 1);
        else if (/\.(sql|sqlite3?|db|bak|backup|dump|old|orig|swp)$|\.(zip|tar|tgz|gz|7z|rar)$/i.test(e.name) && !/\.(js|css)\.gz$/.test(e.name)) add('DUR007', relp, 1, t('sauvegarde ou base de données', 'backup or database'));
        else if (/\.(js|css)\.map$/.test(e.name) && d !== 'dist' && d !== 'build') add('DUR007', relp, 1, t('carte de sources', 'source map'));
      }
    }
  }

  // DUR015 variables d'environnement : chaque variable doit figurer dans le fichier d'exemple le plus proche
  // (dossier du fichier, puis ses parents jusqu'à la racine) ; monodépôts et exemples compris.
  const EXAMPLES = ['.env.example', '.env.sample', '.env.template', '.env.dist'];
  const declaredCache = new Map();
  const nearestExample = (relDir) => {
    for (let d = relDir; ; d = path.posix.dirname(d)) {
      const f = EXAMPLES.map((e) => (d === '.' ? e : `${d}/${e}`)).find((e) => exists(path.join(root, e)));
      if (f) return f;
      if (d === '.' || d === '' || d === '/') return null;
    }
  };
  const missingByExample = new Map();
  for (const [relp, text] of texts) {
    if (/(playwright|vitest|jest|cypress|karma)\.config\./.test(relp)) continue; // variables des outils de test
    for (const m of text.matchAll(ENV_USE)) {
      const name = m.slice(1).find(Boolean);
      if (/^(NODE_ENV|CI|PORT|HOST|HOME|PATH|PWD|TZ|LANG|DEBUG|VERCEL|NETLIFY|MODE|DEV|PROD|SSR|BASE_URL|APP_URL)$/.test(name)) continue;
      const example = nearestExample(path.posix.dirname(relp));
      const key = example || `${path.posix.dirname(relp)}/(aucun .env.example)`;
      if (example) {
        if (!declaredCache.has(example)) declaredCache.set(example, new Set(fs.readFileSync(path.join(root, example), 'utf8').split('\n').map((l) => /^\s*#?\s*(?:export\s+)?([A-Z][A-Z0-9_]+)\s*=/.exec(l)?.[1]).filter(Boolean)));
        if (declaredCache.get(example).has(name)) continue;
      }
      if (!missingByExample.has(key)) missingByExample.set(key, { file: example || relp, line: example ? 1 : lineOf(text, m.index), names: new Set(), noExample: !example });
      missingByExample.get(key).names.add(name);
    }
  }
  for (const v of missingByExample.values()) {
    const names = [...v.names].slice(0, 12).join(', ');
    add('DUR015', v.file, v.line, v.noExample ? t(`aucun fichier .env.example ; variables utilisées : ${names}`, `no .env.example file; variables used: ${names}`) : t(`absentes : ${names}`, `missing: ${names}`));
  }

  // DUR016 dépendances inutilisées (package.json racine)
  const pkgPath = path.join(root, 'package.json');
  if (exists(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const scripts = JSON.stringify(pkg.scripts || {});
      const configText = fs.readdirSync(root).filter((f) => /config|rc(\.|$)|^\.?babel|^\.?eslint|^\.?prettier|tsconfig|vite|webpack|jest|vitest|playwright/i.test(f) && !fs.statSync(path.join(root, f)).isDirectory())
        .map((f) => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch { return ''; } }).join('\n');
      const corpus = all + '\n' + configText;
      for (const dep of Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) })) {
        if (/^@types\/|^(typescript|eslint|prettier|vite|vitest|jest|webpack|rollup|esbuild|tsx|ts-node|nodemon|concurrently|husky|lint-staged|tailwindcss|postcss|autoprefixer)$|^eslint-|^@eslint\/|^prettier-|^@playwright\/test$/.test(dep)) continue;
        const esc = dep.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
        if (scripts.includes(dep)) continue;
        if (new RegExp(`['"\`]${esc}(\\/[^'"\`]*)?['"\`]`).test(corpus)) continue;
        add('DUR016', 'package.json', 1, dep);
      }
    } catch { /* package.json illisible */ }
  }

  // DUR017 / DUR018 .env et Git
  if (exists(path.join(root, '.git'))) {
    const r = spawnSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' });
    if (r.status === 0) for (const f of r.stdout.split('\n')) if (/(^|\/)\.env(\.(?!example|sample|template|dist)[\w-]+)?$/.test(f)) add('DUR017', f, 1);
  }
  const gi = path.join(root, '.gitignore');
  if (exists(path.join(root, '.git')) && (!exists(gi) || !/^\s*\/?\.env(\*|\.\*)?\s*$/m.test(fs.readFileSync(gi, 'utf8')))) add('DUR018', '.gitignore', 1);

  // DUR020 / DUR021 historique Git : motifs à haute confiance seulement, valeurs jamais recopiées.
  for (const f of scanGitHistory(root)) add(f.rule, f.file, 1, f.detail);

  const seen = new Set();
  return findings.filter((f) => { const k = `${f.rule}:${f.file}:${f.line}:${f.detail || ''}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

const HISTORY_PATTERNS = [
  ['clé AWS', 'AWS key', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['clé privée', 'private key', /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  ['clé Stripe live', 'live Stripe key', /\b(sk|rk)_live_[0-9A-Za-z]{20,}/],
  ['jeton GitHub', 'GitHub token', /\b(ghp|gho|ghu|ghs|ghr)_[0-9A-Za-z]{36}\b|\bgithub_pat_[0-9A-Za-z_]{60,}/],
  ['jeton Slack', 'Slack token', /\bxox[baprs]-[0-9A-Za-z-]{10,}/],
  ['clé Google', 'Google key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['clé SendGrid', 'SendGrid key', /\bSG\.[0-9A-Za-z_-]{22}\.[0-9A-Za-z_-]{43}\b/],
  ['clé Resend', 'Resend key', /\bre_[0-9A-Za-z]{8,}_[0-9A-Za-z]{16,}/],
  ['clé OpenAI / Anthropic', 'OpenAI / Anthropic key', /\bsk-(proj-|ant-)?[0-9A-Za-z_-]{32,}/],
];
export function scanGitHistory(root) {
  const out = [];
  if (!exists(path.join(root, '.git'))) return out;
  // Seulement à la racine du dépôt : le préfixe vide le dit sans comparer de chemins
  // (liens symboliques sous macOS, noms courts 8.3 sous Windows).
  const top = spawnSync('git', ['rev-parse', '--show-prefix'], { cwd: root, encoding: 'utf8' });
  if (top.status !== 0 || top.stdout.trim() !== '') return out;
  const added = spawnSync('git', ['log', '--all', '--diff-filter=A', '--name-only', '--format=@@%h'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (added.status === 0) {
    let commit = '';
    for (const l of added.stdout.split('\n')) {
      if (l.startsWith('@@')) { commit = l.slice(2); continue; }
      if (/(^|\/)\.env(\.(?!example|sample|template|dist)[\w-]+)?$/.test(l)) out.push({ rule: 'DUR021', file: l, detail: t(`ajouté dans le commit ${commit}`, `added in commit ${commit}`) });
    }
  }
  const log = spawnSync('git', ['log', '--all', '-p', '--no-color', '--no-ext-diff', '-U0', '--format=@@%h'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (log.status !== 0) return out;
  let commit = ''; let file = '';
  const seen = new Set();
  for (const l of log.stdout.split('\n')) {
    if (l.startsWith('@@') && !l.startsWith('@@ ')) { commit = l.slice(2); continue; }
    if (l.startsWith('+++ ')) { file = l.replace(/^\+\+\+ (b\/)?/, ''); continue; }
    if (!l.startsWith('+') || l.startsWith('+++') || SKIP.test(file) || TEST.test(file) || /\.(md|lock)$|lock\.json$/.test(file)) continue;
    if (/example|exemple|dummy|factice|placeholder|xxxx|<[^>]+>/i.test(l)) continue;
    for (const [nom, nomEn, re] of HISTORY_PATTERNS) {
      if (!re.test(l)) continue;
      const k = `${nom}:${file}`;
      if (seen.has(k)) break;
      seen.add(k);
      out.push({ rule: 'DUR020', file, detail: t(`${nom}, commit ${commit} (valeur masquée)`, `${nomEn}, commit ${commit} (value hidden)`) });
      break;
    }
  }
  return out;
}

export function writeHardeningSarif(root, outFile) {
  const findings = scanHardening(root);
  const sarif = {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json', version: '2.1.0',
    runs: [{
      tool: { driver: { name: 'kit-durcissement', informationUri: 'https://github.com/Chouchoula/kit-vibe-agentique',
        rules: RULES.map((r) => ({ id: r.id, name: r.name, shortDescription: { text: t(r.text, r.en) }, defaultConfiguration: { level: r.level },
          properties: { 'security-severity': r.severity, ...(r.category ? { category: r.category } : {}), tags: ['security', 'hardening', `point-${r.point}`] } })) } },
      results: findings.map((f) => {
        const r = BY_ID[f.rule];
        return { ruleId: f.rule, level: r.level, message: { text: f.detail ? `${t(r.text, r.en)} (${f.detail})` : t(r.text, r.en) },
          ...(r.category ? { properties: { category: r.category } } : {}),
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }] };
      }),
    }],
  };
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(sarif, null, 2) + '\n');
  return findings.length;
}
