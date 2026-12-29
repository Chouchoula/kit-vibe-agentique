// Scanner intégré « emails » : contrôles statiques des envois d'e-mails transactionnels.
// Aucune dépendance. Résultats en SARIF dans security/reports/kit-emails.sarif, lus par la porte.
// Indices à confirmer par la revue (statut « potential »), sauf les clés d'envoi exposées côté client,
// classées comme secrets et donc bloquantes. Voir la skill emails-transactionnels.
import fs from 'node:fs';
import path from 'node:path';
import { t } from './util.mjs';

const EXT = /\.(m?[jt]sx?|cjs|vue|svelte|astro|py|php|rb|go|java|kt|kts|swift|dart|cs)$|(^|[\\/])\.env(\.[\w-]+)?$/i;
const SKIP = /(^|[\\/])(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.expo|vendor|coverage|\.kit|\.agents|\.claude|\.codex|\.github|security|docs|strix_runs|Pods|\.dart_tool)([\\/]|$)/;
const TEST = /(^|[\\/])(tests?|__tests__|spec|e2e|fixtures?|mocks?)([\\/]|$)|\.(test|spec)\.[a-z]+$/i;
const CLIENT_FILE = /\.(swift|kt|kts|dart|jsx|tsx|vue|svelte|astro)$/i;
const CLIENT_DIR = /(^|[\\/])(app|screens|components|pages|ios|android|lib|public|client|frontend|web|mobile)([\\/])/i;
const SERVER_DIR = /(^|[\\/])(api|server|backend|functions|supabase[\\/]functions|routes|controllers|services|workers?|jobs|emails?|mail(er)?s?)([\\/])/i;

// Clés d'API de fournisseurs d'envoi (préfixes documentés).
const SEND_KEY = /\b(re_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}|SG\.[\w-]{16,}\.[\w-]{20,}|key-[0-9a-f]{32}|xkeysib-[0-9a-f]{64}-[0-9A-Za-z]{16})\b/;
const PUBLIC_ENV_SEND = /\b(NEXT_PUBLIC|EXPO_PUBLIC|VITE|REACT_APP|PUBLIC|NUXT_PUBLIC|GATSBY)_[A-Z0-9_]*(RESEND|SENDGRID|POSTMARK|MAILGUN|BREVO|SENDINBLUE|MAILJET|SES|SMTP|MAIL|EMAIL)[A-Z0-9_]*(KEY|TOKEN|PASS|PASSWORD|SECRET)\b/;
const HOST_HEADER = /req\.headers\.host|req\.headers\[['"]host['"]\]|req\.get\(\s*['"]host['"]\s*\)|req\.hostname|request\.host\b|request\.get_host\(\)|request\.headers\.get\(\s*['"](x-forwarded-)?host['"]\s*\)|headers\(\)\.get\(\s*['"](x-forwarded-)?host['"]\s*\)|\$_SERVER\[['"]HTTP_HOST['"]\]|x-forwarded-host/i;
const LINK_CONTEXT = /reset|verify|verif|confirm|magic|invit|activat|password|mot.?de.?passe|r[ée]initialis|lien/i;
const FORGOT = /forgot|reset|r[ée]initialis|mot.?de.?passe.?oubli|password.?reset|lost.?password/i;
const ENUMERATION = /(user|utilisateur|account|compte|e-?mail|adresse)\s*(is\s+)?(not\s+found|introuvable|n['’]existe\s+pas|does\s*n['’]?o?t\s+exist|inconnu|unknown|non\s+trouv)/i;
const WEAK_RANDOM = /Math\.random\(\)|\brandom\.randint\(|\brand\(\)|\bmt_rand\(|new\s+Random\(\)|uniqid\(/;
const TOKEN_CONTEXT = /token|jeton|reset|verify|otp|code|magic|invit/i;

export const RULES = [
  { id: 'MAIL001', name: 'cle-envoi-cote-client', severity: '9.0', level: 'error', category: 'secret',
    text: 'Clé d\'API d\'un fournisseur d\'envoi d\'e-mails (Resend, SendGrid, Mailgun, Brevo…) dans du code client : n\'importe qui peut envoyer des e-mails en votre nom. La révoquer et envoyer depuis le serveur.',
    en: "Email provider API key (Resend, SendGrid, Mailgun, Brevo…) in client code: anyone can send emails in your name. Revoke it and send from the server." },
  { id: 'MAIL002', name: 'cle-envoi-dans-variable-publique', severity: '8.0', level: 'error', category: 'secret',
    text: 'Variable d\'environnement publique (NEXT_PUBLIC_, EXPO_PUBLIC_, VITE_…) contenant une clé ou un mot de passe d\'envoi d\'e-mails : sa valeur sera intégrée au code envoyé au client.',
    en: "Public environment variable (NEXT_PUBLIC_, EXPO_PUBLIC_, VITE_…) holding an email sending key or password: its value will be bundled into the code sent to the client." },
  { id: 'MAIL003', name: 'lien-construit-depuis-host', severity: '7.0', level: 'error',
    text: 'Lien d\'e-mail (réinitialisation, vérification, invitation) construit à partir de l\'en-tête Host de la requête : un attaquant peut faire envoyer un lien vers son propre domaine et voler le jeton. Utiliser une adresse de base fixée en configuration (APP_URL).',
    en: "Email link (reset, verification, invitation) built from the request's Host header: an attacker can have a link to their own domain sent and steal the token. Use a base address fixed in configuration (APP_URL)." },
  { id: 'MAIL004', name: 'enumeration-de-comptes', severity: '5.0', level: 'warning',
    text: 'Le parcours « mot de passe oublié » semble répondre différemment quand le compte n\'existe pas : cela révèle quelles adresses ont un compte. Répondre toujours le même message.',
    en: "The \"forgot password\" flow seems to answer differently when the account does not exist: it reveals which addresses have an account. Always answer with the same message." },
  { id: 'MAIL005', name: 'jeton-aleatoire-faible', severity: '6.5', level: 'error',
    text: 'Jeton ou code envoyé par e-mail généré avec un aléa non cryptographique (Math.random, rand…) : il peut être deviné. Utiliser crypto.randomBytes, secrets.token_urlsafe ou équivalent.',
    en: "Token or code sent by email generated with non-cryptographic randomness (Math.random, rand…): it can be guessed. Use crypto.randomBytes, secrets.token_urlsafe or equivalent." },
];

function walk(dir, root, out = []) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const relp = path.relative(root, full);
    if (SKIP.test(relp)) continue;
    if (e.isDirectory()) walk(full, root, out);
    else if (EXT.test(e.name) && !TEST.test(relp)) out.push(full);
  }
  return out;
}
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

/** Analyse un projet et retourne les constats { rule, file, line }. */
export function scanEmails(root) {
  const findings = [];
  for (const file of walk(root, root)) {
    let text;
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    if (text.length > 1_500_000) continue;
    const relp = path.relative(root, file).split(path.sep).join('/');
    const isEnv = /(^|\/)\.env/.test(relp);
    const isClient = !SERVER_DIR.test(relp) && (CLIENT_FILE.test(relp) || /^\s*['"]use client['"]/m.test(text) || (CLIENT_DIR.test(relp) && !/\.(py|php|rb|go|java|cs)$/.test(relp)));

    const sk = SEND_KEY.exec(text);
    if (sk && isClient && !isEnv) findings.push({ rule: 'MAIL001', file: relp, line: lineOf(text, sk.index) });
    const pe = PUBLIC_ENV_SEND.exec(text);
    if (pe) findings.push({ rule: 'MAIL002', file: relp, line: lineOf(text, pe.index) });
    if (isEnv || isClient) continue;

    const lines = text.split('\n');
    lines.forEach((l, i) => {
      const win = lines.slice(Math.max(0, i - 8), i + 9).join('\n');
      if (HOST_HEADER.test(l) && LINK_CONTEXT.test(win)) findings.push({ rule: 'MAIL003', file: relp, line: i + 1 });
      if (WEAK_RANDOM.test(l) && TOKEN_CONTEXT.test(lines.slice(Math.max(0, i - 3), i + 4).join('\n'))) findings.push({ rule: 'MAIL005', file: relp, line: i + 1 });
    });
    if (FORGOT.test(relp) || FORGOT.test(text)) {
      const m = ENUMERATION.exec(text);
      if (m && FORGOT.test(text)) findings.push({ rule: 'MAIL004', file: relp, line: lineOf(text, m.index) });
    }
  }
  const seen = new Set();
  return findings.filter((f) => { const k = `${f.rule}:${f.file}:${f.line}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

/** Écrit le rapport SARIF et retourne le nombre de constats. */
export function writeEmailsSarif(root, outFile) {
  const findings = scanEmails(root);
  const sarif = {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{
      tool: { driver: { name: 'kit-emails', informationUri: 'https://github.com/Chouchoula/kit-vibe-agentique',
        rules: RULES.map((r) => ({ id: r.id, name: r.name, shortDescription: { text: t(r.text, r.en) },
          defaultConfiguration: { level: r.level },
          properties: { 'security-severity': r.severity, ...(r.category ? { category: r.category } : {}), tags: ['security', 'email'] } })) } },
      results: findings.map((f) => {
        const r = RULES.find((x) => x.id === f.rule);
        return { ruleId: f.rule, level: r.level, message: { text: t(r.text, r.en) },
          ...(r.category ? { properties: { category: r.category } } : {}),
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }] };
      }),
    }],
  };
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(sarif, null, 2) + '\n');
  return findings.length;
}
