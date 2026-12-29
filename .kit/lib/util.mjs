// Utilitaires communs du CLI — aucune dépendance externe (Node.js >= 18).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const KIT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = path.resolve(KIT_DIR, '..');

// Langue des messages : --lang de la commande, sinon celle du projet (kit.config.json), sinon le français.
let forcedLang = null;
export function setMessageLang(lang) { forcedLang = lang === 'en' || lang === 'fr' ? lang : null; }
export function messageLang(root = ROOT) {
  if (forcedLang) return forcedLang;
  try { return JSON.parse(fs.readFileSync(path.join(root, 'kit.config.json'), 'utf8').replace(/^\uFEFF/, '')).lang === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
}
/** Texte français ou anglais selon la langue des messages. */
export const t = (fr, en) => (messageLang() === 'en' ? en : fr);

/** Version du kit : package.json dans son dépôt ou son paquet npm, .kit/VERSION dans un projet équipé. */
export function kitVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    if (pkg.name === 'kit-vibe-agentique') return pkg.version;
  } catch { /* pas de package.json lisible */ }
  try { return fs.readFileSync(path.join(KIT_DIR, 'VERSION'), 'utf8').trim(); } catch { return '?'; }
}

const useColor = (process.stdout.isTTY || Boolean(process.env.FORCE_COLOR)) && !process.env.NO_COLOR;
const wrap = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));
export const c = {
  bold: wrap('1'), dim: wrap('2'), red: wrap('31'), green: wrap('32'),
  yellow: wrap('33'), blue: wrap('34'), magenta: wrap('35'), cyan: wrap('36'),
};

export const log = {
  info: (m) => console.log(`${c.cyan('•')} ${m}`),
  ok: (m) => console.log(`${c.green('✔')} ${m}`),
  warn: (m) => console.log(`${c.yellow('!')} ${m}`),
  err: (m) => console.error(`${c.red('✖')} ${m}`),
  title: (m) => console.log(`\n${c.bold(m)}`),
};

export function readText(p) {
  return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

export function writeText(p, content) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
}

export function readJson(p, fallback = undefined) {
  if (!fs.existsSync(p)) {
    if (fallback !== undefined) return fallback;
    throw new Error(t(`Fichier introuvable : ${rel(p)}`, `File not found: ${rel(p)}`));
  }
  try {
    return JSON.parse(readText(p));
  } catch (e) {
    throw new Error(t(`JSON invalide dans ${rel(p)} : ${e.message}`, `Invalid JSON in ${rel(p)}: ${e.message}`));
  }
}

export function writeJson(p, data) {
  writeText(p, JSON.stringify(data, null, 2) + '\n');
}

export function rel(p, base = ROOT) {
  return path.relative(base, p).split(path.sep).join('/') || '.';
}

export function listDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory()).map((d) => d.name).sort();
}

export function listFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && (!ext || d.name.endsWith(ext)))
    .map((d) => d.name).sort();
}

export function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.isFile()) out.push(p);
  }
  return out.sort();
}

export function copyDir(src, dst, { overwrite = true, onSkip, onCopy } = {}) {
  for (const file of walk(src)) {
    const target = path.join(dst, path.relative(src, file));
    if (fs.existsSync(target) && !overwrite) { onSkip?.(target); continue; }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(file, target);
    onCopy?.(target);
  }
}

export function rmDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

/** Recherche un exécutable dans le PATH sans lancer de processus (Windows, macOS, Linux). */
export function which(cmd) {
  const exts = process.platform === 'win32'
    ? (process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM;.PS1').split(';').concat([''])
    : [''];
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    if (!dir) continue;
    for (const ext of exts) {
      const p = path.join(dir, cmd + ext.toLowerCase());
      const P = path.join(dir, cmd + ext);
      for (const cand of [p, P]) {
        try {
          if (fs.statSync(cand).isFile()) return cand;
        } catch { /* absent */ }
      }
    }
  }
  return null;
}

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) args[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('-')) args[k] = argv[++i];
      else args[k] = true;
    } else if (a.startsWith('-') && a.length === 2) {
      args[a.slice(1)] = true;
    } else {
      args._.push(a);
    }
  }
  return args;
}
