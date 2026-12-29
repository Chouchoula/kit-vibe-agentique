// Installation du kit dans un dépôt de projet existant, sans écraser les fichiers de l'utilisateur.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, copyDir, log, rel, c, t, kitVersion } from './util.mjs';
import { spawnSync } from 'node:child_process';
import { build, diffOutputs, getLang, I18N_DIR, CONFIG_PATH } from './build.mjs';
import { setLevel, PROFILE_PATH } from './security.mjs';

// [source dans le kit, destination dans le projet, géré par le kit ?]
// Les entrées « gérées » sont remplacées par --update ; les autres ne sont jamais écrasées sans --force.
const PAYLOAD = [
  ['.agents/skills', '.agents/skills', true],
  ['.claude/agents', '.claude/agents', true],
  ['.claude/commands', '.claude/commands', true],
  ['.claude/skills', '.claude/skills', true],
  ['.codex/agents', '.codex/agents', true],
  ['.github/agents', '.github/agents', true],
  ['.github/prompts', '.github/prompts', true],
  ['.kit', '.kit', true],
  ['THIRD_PARTY_NOTICES.md', '.kit/THIRD_PARTY_NOTICES.md', true],
  ['security/SECURITY-LEVELS.md', 'security/SECURITY-LEVELS.md', true],
  ['security/TOOLS.md', 'security/TOOLS.md', true],
  ['security/findings.example.json', 'security/findings.example.json', true],
  // Suivie par la commande /securiser (/harden) : sans elle, l'agent n'a pas la liste des 26 points.
  ['docs/CHECKLIST-SECURITE.md', 'docs/CHECKLIST-SECURITE.md', true],
  ['security/reports/.gitkeep', 'security/reports/.gitkeep', true],
  ['.claude/settings.json', '.claude/settings.json', false],
  ['AGENTS.md', 'AGENTS.md', false],
  ['.kit/templates/CLAUDE.md', 'CLAUDE.md', false],
  ['.kit/templates/workflows/kit-security-gate.yml', '.github/workflows/kit-security-gate.yml', false],
  // Hook Copilot (CLI, agent cloud, VS Code) : le même garde-fou que Claude Code avant chaque commande shell.
  ['.kit/templates/github-hooks/kit-guard.json', '.github/hooks/kit-guard.json', true],
];

export function init(target, { force = false, update = false, level, lang, workflow = true } = {}) {
  const dest = path.resolve(target);
  if (!fs.existsSync(dest) || !fs.statSync(dest).isDirectory()) throw new Error(t(`Dossier cible introuvable : ${dest}`, `Target folder not found: ${dest}`));
  if (dest === ROOT) throw new Error(t('La cible est le kit lui-même. Indique le dossier de ton projet.', 'The target is the kit itself. Give your project folder.'));
  // Dans le dépôt du kit, régénère si besoin. Installé par npm (npx, global), le paquet est
  // déjà synchronisé et son dossier peut être en lecture seule : on ne réécrit que si nécessaire.
  try {
    if (diffOutputs().length) build({ quiet: true });
  } catch (e) {
    log.warn(t(`Fichiers générés du kit non régénérés (${e.code || e.message}) : copie de la version publiée.`, `Generated kit files not rebuilt (${e.code || e.message}): copying the published version.`));
  }
  // Langue : celle demandée, sinon celle déjà choisie pour ce projet, sinon le français.
  const finalLang = lang || getLang(dest);
  const i18n = (src) => {
    if (finalLang === 'fr') return src;
    if (src === 'docs/CHECKLIST-SECURITE.md') return 'docs/SECURITY-CHECKLIST.md';
    const map = {
      'AGENTS.md': 'AGENTS.md', '.kit/templates/CLAUDE.md': 'CLAUDE.md',
      'security/SECURITY-LEVELS.md': 'security/SECURITY-LEVELS.md', 'security/TOOLS.md': 'security/TOOLS.md',
      'security/findings.example.json': 'security/findings.example.json',
      '.kit/templates/workflows/kit-security-gate.yml': 'workflows/kit-security-gate.yml',
    };
    return map[src] ? path.relative(ROOT, path.join(I18N_DIR, finalLang, map[src])) : src;
  };

  const copied = [];
  const skipped = [];
  const alt = [];
  for (const [src, dst, managed] of PAYLOAD) {
    if (!workflow && dst.includes('workflows')) continue;
    const from = path.join(ROOT, i18n(src));
    const to = path.join(dest, src === 'docs/CHECKLIST-SECURITE.md' ? i18n(src) : dst);
    if (!fs.existsSync(from)) continue;
    const overwrite = force || (update && managed);
    if (fs.statSync(from).isDirectory()) {
      copyDir(from, to, { overwrite, onSkip: (p) => skipped.push(p), onCopy: (p) => copied.push(p) });
    } else if (!fs.existsSync(to) || overwrite) {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      copied.push(to);
    } else if (!managed && !update) {
      // Fichier utilisateur déjà présent : déposer une version de référence à côté.
      const side = to.replace(/(\.[^.\\/]+)?$/, (ext) => `.kit${ext || ''}`);
      fs.copyFileSync(from, side);
      alt.push([to, side]);
    } else {
      skipped.push(to);
    }
  }
  // La version du kit : le package.json du projet est celui de l'utilisateur, pas le nôtre.
  fs.writeFileSync(path.join(dest, '.kit', 'VERSION'), kitVersion() + '\n');
  // Version anglaise : mémoriser la langue, remplacer le texte des skills du kit, régénérer les agents.
  if (finalLang !== 'fr' || fs.existsSync(CONFIG_PATH(dest))) {
    const cfgPath = CONFIG_PATH(dest);
    let cfg = {};
    try { cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch { cfg = {}; }
    cfg.lang = finalLang;
    fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  }
  if (finalLang !== 'fr') {
    const skillsI18n = path.join(I18N_DIR, finalLang, 'skills');
    if (fs.existsSync(skillsI18n)) {
      const justCopied = new Set(copied);
      for (const dir of fs.readdirSync(skillsI18n)) {
        const fromDir = path.join(skillsI18n, dir);
        const toDir = path.join(dest, '.agents', 'skills', dir);
        const fresh = [...justCopied].some((p) => p.startsWith(toDir + path.sep));
        if (fresh || update || force) copyDir(fromDir, toDir, { overwrite: true });
      }
    }
  }
  if (finalLang !== 'fr' || update || force) {
    const r = spawnSync(process.execPath, [path.join(dest, '.kit', 'kit.mjs'), 'build'], { cwd: dest, encoding: 'utf8' });
    if (r.status !== 0) log.warn(t(`Régénération dans le projet en échec : ${(r.stderr || r.stdout).trim()}`, `Rebuild in the project failed: ${(r.stderr || r.stdout).trim()}`));
  }

  const profilePath = PROFILE_PATH(dest);
  if (!fs.existsSync(profilePath) || level) setLevel(level || 'L2', dest);
  ensureGitignore(dest);

  const en = finalLang === 'en';
  log.ok(en ? `${copied.length} file(s) installed in ${dest}` : `${copied.length} fichier(s) installé(s) dans ${dest}`);
  if (skipped.length) log.warn(en
    ? `${skipped.length} existing file(s) kept (use --update to refresh the kit's files, --force to replace everything).`
    : `${skipped.length} fichier(s) existant(s) conservé(s) (utiliser --update pour rafraîchir les fichiers du kit, --force pour tout remplacer).`);
  for (const [orig, side] of alt) {
    log.warn(en
      ? `${rel(orig, dest)} already exists: the kit's version was put in ${c.bold(rel(side, dest))}, to merge by hand.`
      : `${rel(orig, dest)} existe déjà : version du kit déposée dans ${c.bold(rel(side, dest))}, à fusionner à la main.`);
  }
  log.info(en ? `Security profile: ${rel(profilePath, dest)}` : `Profil sécurité : ${rel(profilePath, dest)}`);
  return { copied, skipped, alt, lang: finalLang };
}

function ensureGitignore(dest) {
  const gi = path.join(dest, '.gitignore');
  const lines = ['security/reports/*.sarif', 'security/reports/*.json', '.env', '.env.*', '!.env.example', 'strix_runs/', 'ux/panel/', '.strix/'];
  const current = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
  const missing = lines.filter((l) => !current.split(/\r?\n/).includes(l));
  if (!missing.length) return;
  const block = `${current && !current.endsWith('\n') ? '\n' : ''}\n# kit-vibe-agentique\n${missing.join('\n')}\n`;
  fs.appendFileSync(gi, block);
}
