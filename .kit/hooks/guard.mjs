#!/usr/bin/env node
// Hook PreToolUse (Claude Code) pour l'outil Bash.
// - Toujours : bloque les commandes destructrices évidentes et la lecture directe de secrets.
// - Avant « git push », publication ou déploiement : exécute la porte de sécurité et bloque si nécessaire.
// - Avec --read-only (agents d'audit) : bloque en plus les commandes qui modifient fichiers, Git ou dépendances.
// Code 2 = action refusée (le message sur stderr est renvoyé à l'agent). Code 0 = flux de permissions normal.
// Filet de sécurité « best effort » : il complète les règles de permissions, il ne les remplace pas.
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

// Langue des motifs de refus : réglée par main() (projet) ou par « kit strix » ; français par défaut.
let EN = false;
export function setGuardLang(lang) { EN = lang === 'en'; }
const tx = (fr, en) => (EN ? en : fr);

export const ALWAYS_BLOCK = [
  [/\brm\s+(-[a-zA-Z]*[rf][a-zA-Z]*\s+)+(\/|~|\$HOME|\*|\.)(\s|$)/, 'suppression récursive de la racine, du dossier personnel ou du projet', 'recursive deletion of the root, home or project folder'],
  [/\bgit\s+push\b[^|;&]*\s(--force|-f)(\s|$)/, 'git push --force (réécriture de l\'historique distant)', 'git push --force (rewrites remote history)'],
  [/\bgit\s+push\b[^|;&]*--force-with-lease/, 'git push --force-with-lease', 'git push --force-with-lease'],
  [/\bgit\s+(reset\s+--hard|clean\s+-[a-zA-Z]*f)/, 'perte de modifications locales (reset --hard / clean -f)', 'loss of local changes (reset --hard / clean -f)'],
  [/(^|[\s;&|])(cat|less|more|head|tail|type|bat|nl|strings|xxd|od)\s+(?:[^|;&]*[\s/\\])?\.env(\.[\w-]+)?(\s|$)/, 'lecture d\'un fichier .env', 'reading a .env file'],
  [/(^|[\s;&|])(cat|less|more|head|tail|type)\s+[^|;&]*\.(pem|key|p12|pfx)(\s|$)/, 'lecture d\'une clé privée', 'reading a private key'],
  [/(^|[\s;&|])(printenv|env)\s*($|\|)/, 'affichage de toutes les variables d\'environnement', 'printing every environment variable'],
  [/\bmkfs(\.\w+)?\b|\bdd\s+if=.*\bof=\/dev\//, 'écriture directe sur un disque', 'writing directly to a disk'],
  [/:\(\)\s*\{\s*:\|:&\s*\};:/, 'fork bomb', 'fork bomb'],
  [/\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba|z)?sh\b/, 'exécution d\'un script téléchargé (curl | sh)', 'running a downloaded script (curl | sh)'],
];

export const RELEASE = /\bgit\s+push\b|\bgh\s+(pr\s+merge|release\s+create)\b|\bnpm\s+publish\b|\bpnpm\s+publish\b|\byarn\s+(npm\s+)?publish\b|\bvercel\b[^|;&]*--prod|\bnetlify\s+deploy\b[^|;&]*--prod|\bfly\s+deploy\b|\beas\s+(submit|update)\b|\bfirebase\s+deploy\b|\bkubectl\s+apply\b|\bterraform\s+apply\b/;

export const WRITE_PATTERNS = [
  [/(^|[^0-9&>])>{1,2}(?!\s*\/dev\/null)(?!&)/, 'redirection vers un fichier', 'redirect to a file'],
  [/\b(rm|rmdir|mv|cp|mkdir|touch|chmod|chown|ln|truncate|shred|unlink)\b/, 'modification du système de fichiers', 'file system change'],
  [/\b(sed|perl)\s+[^|;&]*-i\b/, 'édition de fichier en place', 'in-place file edit'],
  [/\btee\b/, 'écriture via tee', 'write through tee'],
  [/\bgit\s+(add|commit|push|pull|merge|rebase|reset|checkout|switch|restore|stash|cherry-pick|revert|tag|apply|am|clean|rm|mv|branch\s+-[dD]|init|clone|fetch)\b/, 'modification de l\'état Git', 'Git state change'],
  [/\b(npm|pnpm|yarn|bun)\s+(i|install|add|remove|rm|uninstall|update|upgrade|ci|publish|link|audit\s+fix|dedupe)\b/, 'modification des dépendances JavaScript', 'JavaScript dependency change'],
  [/\bnpx\s+(-y\s+)?(prisma\s+(migrate|db\s+push)|drizzle-kit\s+push)\b/, 'migration de base de données', 'database migration'],
  [/\b(pip|pip3|uv|poetry|pipenv)\s+(install|add|remove|uninstall|sync|lock)\b/, 'modification des dépendances Python', 'Python dependency change'],
  [/\b(composer|bundle|gem|cargo|go)\s+(install|require|update|add|get|remove|mod\s+tidy)\b/, 'modification des dépendances', 'dependency change'],
  [/\b(docker|podman)\s+(run|rm|rmi|build|push|compose\s+(up|down))\b/, 'action conteneur', 'container action'],
  [/\b(kubectl|helm|terraform|pulumi)\s+(apply|delete|install|upgrade|destroy|up)\b/, 'action d\'infrastructure', 'infrastructure action'],
  [/\b(psql|mysql|sqlite3|mongosh)\b[^|]*\b(insert|update|delete|drop|alter|truncate|create)\b/i, 'écriture en base de données', 'database write'],
  [/\bcurl\b[^|]*(-X\s*(POST|PUT|PATCH|DELETE)|--data|-d\s|-F\s|--upload-file)/i, 'requête HTTP modifiante', 'HTTP request that changes data'],
  [/\b(semgrep|gitleaks|trivy|osv-scanner)\b[^|;&]*(--autofix|--fix)\b/, 'correction automatique par un scanner', 'automatic fix by a scanner'],
];

// ---------------------------------------------------------------------------
// Strix (tests d'intrusion par agents IA) : verrou d'autorisation.
// Toute exécution qui attaque une cible exige une autorisation valide dans
// security/security-profile.json, des cibles dans son périmètre (scope), un
// plafond de dépense et le mode non interactif. Paiements, création de jetons
// et envoi de code source vers le cloud restent des actions humaines.
// ---------------------------------------------------------------------------

/** Découpe une ligne de commande en segments (séparés par && || ; |) puis en mots, guillemets compris. */
export function splitCommand(cmd) {
  const segments = [];
  let words = [], cur = '', quote = null, has = false;
  const pushWord = () => { if (has) words.push(cur); cur = ''; has = false; };
  const pushSeg = () => { pushWord(); if (words.length) segments.push(words); words = []; };
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (quote) { if (ch === quote) quote = null; else { cur += ch; has = true; } continue; }
    if (ch === '"' || ch === "'") { quote = ch; has = true; continue; }
    if (/\s/.test(ch)) { pushWord(); continue; }
    if (ch === ';' || ch === '|' || (ch === '&' && cmd[i + 1] === '&')) { if (ch === '&' || (ch === '|' && cmd[i + 1] === '|')) i++; pushSeg(); continue; }
    cur += ch; has = true;
  }
  pushSeg();
  return segments;
}

// Repère des VALEURS d'identifiants, pas les mots du sujet (« tester la réinitialisation du mot de passe » reste permis).
const CREDENTIAL_HINT = new RegExp([
  String.raw`[^\s@/]+@[^\s:/]+\.[a-z]{2,}\s*[:/]\s*\S+`,                       // email:motdepasse ou email/motdepasse
  String.raw`\b(mot\s+de\s+passe|password|passwd|pwd|mdp|pw|token|jeton|secret|api[_-]?key|cl[ée]\s+d'?api)\s*[:=]\s*\S+`,
  String.raw`\bbearer\s+[a-z0-9._~+/-]{12,}`,
  String.raw`\b(sk|pk|rk)[-_](live|test|proj|ant)?[-_]?[a-z0-9]{12,}`,
  String.raw`\b(ghp|gho|github_pat|glpat|xox[bap])[-_][a-z0-9_]{10,}`,
  String.raw`\bAKIA[0-9A-Z]{16}\b`,
  String.raw`\beyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}`,
].join('|'), 'i');
const CODE_HOSTS = /^(www\.)?(github\.com|gitlab\.com|bitbucket\.org)$/i;

export function authorizationProblem(profile, now = Date.now()) {
  const a = profile?.authorization;
  if (!a || a.active_testing !== true) return tx('aucune autorisation de tests actifs (authorization.active_testing vaut false)', 'no authorisation for active tests (authorization.active_testing is false)');
  if (!Array.isArray(a.scope) || a.scope.length === 0) return tx('périmètre (authorization.scope) vide', 'empty scope (authorization.scope)');
  if (!a.approved_by) return tx('approbateur (authorization.approved_by) absent', 'no approver (authorization.approved_by)');
  if (!a.expires || Number.isNaN(Date.parse(a.expires))) return tx("date d'expiration (authorization.expires) absente", 'no expiry date (authorization.expires)');
  if (Date.parse(a.expires) < now) return tx(`autorisation expirée le ${a.expires}`, `authorisation expired on ${a.expires}`);
  if (/prod/i.test(String(a.environment || ''))) return tx('environnement de production : tests actifs refusés par le kit (utiliser une préproduction)', 'production environment: active tests refused by the kit (use staging)');
  return null;
}

function hostOf(value) {
  try { return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `http://${value}`).hostname.toLowerCase(); } catch { return null; }
}

/** Classe une cible Strix : { kind: 'web' | 'code', host? }. */
export function classifyTarget(t) {
  if (/^postman:\/\//i.test(t)) return { kind: 'code' };
  if (/^https?:\/\//i.test(t)) {
    const host = hostOf(t);
    return CODE_HOSTS.test(host || '') ? { kind: 'code' } : { kind: 'web', host };
  }
  if (/^(\.{1,2}[\\/]|[\\/]|~)/.test(t) || /\.(ya?ml|json)$/i.test(t) || t === '.' || t === '..') return { kind: 'code' };
  if (/^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(t) || /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(t) || /^localhost(:\d+)?$/i.test(t)) return { kind: 'web', host: hostOf(t) };
  return { kind: 'code' };
}

function inScope(target, scope) {
  if (target.kind === 'code') return scope.some((s) => String(s).toLowerCase() === 'code');
  return scope.some((s) => {
    const v = String(s).toLowerCase();
    if (v === 'code') return false;
    const h = hostOf(v);
    return h && target.host && (h === target.host);
  });
}

function optValues(args, names) {
  const out = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    for (const n of names) {
      if (a === n && args[i + 1] !== undefined) out.push(args[++i]);
      else if (a.startsWith(`${n}=`)) out.push(a.slice(n.length + 1));
    }
  }
  return out;
}

// Le binaire « strix », ou le paquet lancé par pipx run / uvx / python -m (strix-agent, strix).
const STRIX_BIN = /^(?:.*[\\/])?(strix(-agent)?)(\.exe)?$/i;

// Préfixes qui lancent la commande suivante : on regarde au-delà (sudo strix, pipx run strix-agent, timeout 60 strix…).
const LAUNCHERS = new Set(['sudo', 'env', 'nice', 'nohup', 'time', 'exec', 'command', 'doas', 'stdbuf', 'uvx', 'npx', 'pipx', 'run', 'uv', 'timeout', 'xargs']);
function commandIndex(words) {
  let i = 0;
  while (i < words.length) {
    const w = words[i];
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w) || w.startsWith('-') || /^\d+[smhd]?$/.test(w)) { i++; continue; }
    if (LAUNCHERS.has(w.replace(/^.*[\\/]/, ''))) { i++; continue; }
    if (/^python(3(\.\d+)?)?(\.exe)?$/.test(w.replace(/^.*[\\/]/, '')) && words[i + 1] === '-m') { i += 2; continue; }
    return i;
  }
  return -1;
}

/** Vérifie une invocation de Strix. Retourne null (autorisée) ou la raison du refus. */
export function inspectStrix(words, { readOnly = false, profile = null, readFile = null, now = Date.now() } = {}) {
  const envAssign = words.filter((w) => /^[A-Za-z_][A-Za-z0-9_]*=/.test(w));
  const i = commandIndex(words);
  if (i < 0 || !STRIX_BIN.test(words[i])) return null;
  if (envAssign.some((e) => /^(LLM_API_KEY|STRIX_API_TOKEN|[A-Z_]*(KEY|TOKEN|SECRET|PASSWORD))=/i.test(e))) {
    return tx('clé ou jeton écrit dans la ligne de commande : définis LLM_API_KEY / STRIX_API_TOKEN dans ton environnement ou ton gestionnaire de secrets, jamais dans la commande', 'key or token written on the command line: set LLM_API_KEY / STRIX_API_TOKEN in your environment or secret manager, never in the command');
  }
  const args = words.slice(i + 1);
  const first = args[0];
  if (!first || ['--version', '-v', 'version', '--help', '-h', 'view'].includes(first)) return null;
  if (first === '--update') return readOnly ? tx('agent en lecture seule : mise à jour de Strix réservée à l\'utilisateur', 'read-only agent: only the user may update Strix') : null;

  if (first === 'cloud') {
    const sub = args[1];
    if (sub === 'billing') return tx('paiement ou abonnement Strix : à faire par l\'utilisateur lui-même (l\'agent ne dépense jamais d\'argent)', 'Strix payment or subscription: the user does it themselves (the agent never spends money)');
    if (sub === 'tokens' && args.includes('create')) return tx('création de jeton d\'accès : à faire par l\'utilisateur, puis le ranger dans le gestionnaire de secrets', 'access token creation: the user does it, then stores it in the secret manager');
    if (sub === 'scans' && args[2] === 'start' && args.includes('--source') && !args.includes('--dry-run')) {
      return tx('envoi du code source vers app.strix.ai : lance d\'abord « --dry-run --show-files », montre la liste et l\'empreinte à l\'utilisateur ; l\'envoi final (--approve-sha256) est fait par l\'utilisateur', 'sending source code to app.strix.ai: run "--dry-run --show-files" first, show the user the list and the fingerprint; the user does the final upload (--approve-sha256)');
    }
    const launches = (sub === 'scans' && ['start', 'rerun'].includes(args[2])) || (sub === 'pr-reviews' && args[2] === 'start') || (sub === 'vulns' && args[2] === 'retest');
    if (launches) {
      const p = authorizationProblem(profile, now);
      if (p) return tx(`test d'intrusion cloud refusé : ${p}`, `cloud penetration test refused: ${p}`);
    }
    return null;
  }

  // Exécution locale (Docker) : attaque réelle des cibles.
  const p = authorizationProblem(profile, now);
  if (p) return tx(`test d'intrusion Strix refusé : ${p}. Renseigne authorization dans security/security-profile.json (voir security/SECURITY-LEVELS.md)`, `Strix penetration test refused: ${p}. Fill in authorization in security/security-profile.json (see security/SECURITY-LEVELS.md)`);
  if (!args.includes('-n') && !args.includes('--non-interactive')) return tx('ajoute -n (mode non interactif) : l\'interface plein écran bloque les agents', 'add -n (non-interactive mode): the full-screen interface blocks agents');
  if (!optValues(args, ['--max-budget']).length && !args.some((a) => a.startsWith('--max-budget='))) return tx('ajoute --max-budget <USD> : un plafond de dépense est obligatoire', 'add --max-budget <USD>: a spending cap is required');
  for (const ins of optValues(args, ['--instruction'])) {
    if (CREDENTIAL_HINT.test(ins)) return tx('identifiants dans --instruction : mets-les dans un fichier ignoré par Git et passe --instruction-file (jamais dans la commande ni dans la conversation)', 'credentials in --instruction: put them in a file ignored by Git and pass --instruction-file (never in the command or the conversation)');
  }
  const targets = optValues(args, ['-t', '--target']);
  for (const file of optValues(args, ['--target-list'])) {
    let content = null;
    try { content = readFile ? readFile(file) : null; } catch { content = null; }
    if (content === null) return tx(`liste de cibles illisible (${file}) : impossible de vérifier le périmètre`, `unreadable target list (${file}): the scope cannot be checked`);
    targets.push(...content.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')));
  }
  const resume = args.includes('-r') || args.includes('--resume') || args.some((a) => a.startsWith('--resume='));
  if (!targets.length && !resume) return tx('aucune cible (-t) : impossible de vérifier le périmètre', 'no target (-t): the scope cannot be checked');
  const scope = profile.authorization.scope;
  for (const t of targets) {
    const c = classifyTarget(t);
    if (c.kind === 'code' && readOnly) return tx(`agent en lecture seule : Strix monte « ${t} » en écriture ; l'analyse de code se lance sur une copie propre (git worktree), par l'utilisateur ou l'agent principal`, `read-only agent: Strix mounts "${t}" with write access; code analysis runs on a clean copy (git worktree), started by the user or the main agent`);
    if (!inScope(c, scope)) {
      return c.kind === 'code'
        ? tx(`cible de code « ${t} » hors périmètre : ajoute "code" à authorization.scope pour autoriser l'analyse de code`, `code target "${t}" out of scope: add "code" to authorization.scope to allow code analysis`)
        : tx(`cible « ${t} » hors périmètre autorisé (${scope.join(', ')})`, `target "${t}" outside the authorised scope (${scope.join(', ')})`);
    }
  }
  return null;
}

/** Cherche Strix dans chaque segment, y compris dans un sous-shell entre guillemets et via « kit.mjs strix ». */
export function checkStrixAnywhere(cmd, opts, depth) {
  if (depth > 3) return tx('commande Strix trop imbriquée : lance-la directement', 'Strix command nested too deeply: run it directly');
  for (const words of splitCommand(cmd)) {
    for (const w of words) {
      if (/\s/.test(w) && /strix/i.test(w)) {
        const r = checkStrixAnywhere(w, opts, depth + 1);
        if (r) return r;
      }
    }
    const k = words.findIndex((w) => /(^|[\\/])kit\.mjs$/.test(w));
    if (k >= 0 && words[k + 1] === 'strix') {
      const rest = words.slice(k + 2);
      if (rest[0] === '--') rest.shift();
      const r = inspectStrix(['strix', ...rest], opts);
      if (r) return r;
      continue;
    }
    const r = inspectStrix(words, opts);
    if (r) return r;
  }
  return null;
}

/** Analyse une commande. Retourne { action: 'block' | 'gate' | 'allow', reason }. */
export function inspect(command, { readOnly = false, profile = null, readFile = null } = {}) {
  const cmd = String(command || '');
  for (const [re, reason, reasonEn] of ALWAYS_BLOCK) if (re.test(cmd)) return { action: 'block', reason, reasonEn };
  if (/strix/i.test(cmd)) {
    const r = checkStrixAnywhere(cmd, { readOnly, profile, readFile }, 0);
    if (r) return { action: 'block', reason: r };
  }
  if (readOnly) {
    // Les rapports de scanners écrits dans security/reports restent autorisés.
    const scannerReport = /\b(semgrep|gitleaks|trivy|osv-scanner|zap-(baseline|full-scan|api-scan)\.py|zaproxy|node\s+\S*kit\.mjs\s+(scan|gate|status|validate|doctor|strix-import))\b/.test(cmd)
      && !/[;&|]/.test(cmd.replace(/\|\|/g, ''))
      && !/--(autofix|fix)\b/.test(cmd);
    if (!scannerReport) {
      for (const [re, reason, reasonEn] of WRITE_PATTERNS) if (re.test(cmd)) return { action: 'block', reason: `agent en lecture seule : ${reason}`, reasonEn: `read-only agent: ${reasonEn}` };
    }
  }
  if (RELEASE.test(cmd)) return { action: 'gate', reason: 'livraison, publication ou déploiement' };
  return { action: 'allow' };
}

/**
 * Retrouve la commande shell dans l'entrée du hook, quel que soit l'outil :
 * Claude Code et Copilot au format VS Code (tool_input.command), Copilot natif (toolArgs, objet ou JSON).
 */
export function extractCommand(input) {
  let args = input?.tool_input ?? input?.toolArgs ?? input?.toolInput;
  if (typeof args === 'string') {
    try { args = JSON.parse(args); } catch { return args; }
  }
  if (!args || typeof args !== 'object') return '';
  const v = args.command ?? args.cmd ?? args.script ?? args.commandLine ?? '';
  return Array.isArray(v) ? v.join(' ') : String(v);
}

// Langue des messages : celle du projet (kit.config.json), français par défaut.
function projectLang(root) {
  try { return JSON.parse(readFileSync(path.join(root, 'kit.config.json'), 'utf8')).lang === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
}
const MSG = {
  fr: {
    unreadable: 'Hook kit : entrée illisible, commande refusée par prudence.',
    refused: (r) => `Refusé par le hook de sécurité du kit : ${r}. Si c'est nécessaire, demande à l'utilisateur de l'exécuter lui-même.`,
    blocked: (p, list) => `Livraison bloquée par la porte de sécurité (profil ${p}) :\n${list}\nLancer « node .kit/kit.mjs gate » pour le détail.`,
    gateError: (m) => `Porte de sécurité impossible à évaluer (${m}) : livraison refusée par prudence.`,
  },
  en: {
    unreadable: 'Kit hook: unreadable input, command refused as a precaution.',
    refused: (r) => `Refused by the kit's security hook: ${r}. If it is really needed, ask the user to run it themselves.`,
    blocked: (p, list) => `Release blocked by the security gate (profile ${p}):\n${list}\nRun "node .kit/kit.mjs gate" for details.`,
    gateError: (m) => `Security gate could not be evaluated (${m}): release refused as a precaution.`,
  },
};

async function main() {
  const readOnly = process.argv.includes('--read-only');
  // Copilot lit la décision en JSON sur la sortie standard ; Claude Code lit le code 2 et stderr.
  const copilot = process.argv.includes('--format') && process.argv[process.argv.indexOf('--format') + 1] === 'copilot';
  const deny = (text) => {
    if (copilot) process.stdout.write(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: text }) + '\n');
    process.stderr.write(`${text}\n`);
    process.exit(2);
  };
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch {
    deny(MSG[projectLang(process.env.CLAUDE_PROJECT_DIR || process.cwd())].unreadable);
  }
  const command = extractCommand(input);
  // Racine du projet : celle donnée par Claude Code, sinon celle où ce hook est installé (.kit/hooks/guard.mjs).
  const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const M = MSG[projectLang(root)];
  setGuardLang(projectLang(root));
  let profile = null;
  if (/\bstrix\b/i.test(command)) {
    try {
      const { readProfile } = await import(pathToFileURL(path.join(root, '.kit', 'lib', 'security.mjs')).href);
      profile = readProfile(root);
    } catch { profile = null; }
  }
  const readFile = (f) => readFileSync(path.resolve(input.cwd || root, f), 'utf8');
  const verdict = inspect(command, { readOnly, profile, readFile });
  if (verdict.action === 'block') {
    deny(M.refused(M === MSG.en && verdict.reasonEn ? verdict.reasonEn : verdict.reason));
  }
  if (verdict.action === 'gate') {
    try {
      const { runGate } = await import(pathToFileURL(path.join(root, '.kit', 'lib', 'gate.mjs')).href);
      const result = runGate({ root });
      if (result.blockers.length) {
        const list = result.blockers.slice(0, 5).map((b) => `- ${b.finding.id}${EN ? ':' : ' :'} ${b.finding.title} (${b.reason})`).join('\n');
        deny(M.blocked(result.profile.profile, list));
      }
    } catch (e) {
      deny(M.gateError(e.message));
    }
  }
  process.exit(0);
}

// Chemins réels des deux côtés : sous macOS, /tmp et /var passent par des liens symboliques.
const isMain = (() => { try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (isMain) main();
