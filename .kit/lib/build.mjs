// Génération des 3 formats d'agents, des commandes et du miroir des skills
// à partir d'une source unique : .kit/agents, .kit/commands et .agents/skills.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, KIT_DIR, readText, writeText, listFiles, listDirs, walk, rel, log, t as tr } from './util.mjs';
import { parseFrontmatter, stringifyFrontmatter } from './frontmatter.mjs';

// Langue des agents, commandes et skills du kit : « fr » (source) ou « en » (.kit/i18n/en).
// Choisie à l'installation (init --lang) et mémorisée dans kit.config.json à la racine du projet.
export const LANGS = ['fr', 'en'];
export const I18N_DIR = path.join(KIT_DIR, 'i18n');
export const CONFIG_PATH = (root = ROOT) => path.join(root, 'kit.config.json');

export function getLang(root = ROOT) {
  try {
    const lang = JSON.parse(readText(CONFIG_PATH(root))).lang;
    return LANGS.includes(lang) ? lang : 'fr';
  } catch { return 'fr'; }
}

const LANG = getLang();
const srcDir = (kind, lang = LANG) => (lang === 'fr' ? path.join(KIT_DIR, kind) : path.join(I18N_DIR, lang, kind));

export const PATHS = {
  agentsSrc: srcDir('agents'),
  commandsSrc: srcDir('commands'),
  skillsSrc: path.join(ROOT, '.agents', 'skills'),
  claudeSkillOverrides: path.join(KIT_DIR, 'overrides', 'claude-skills'),
  vendor: path.join(KIT_DIR, 'vendor.json'),
  claudeAgents: path.join(ROOT, '.claude', 'agents'),
  claudeCommands: path.join(ROOT, '.claude', 'commands'),
  claudeSkills: path.join(ROOT, '.claude', 'skills'),
  codexAgents: path.join(ROOT, '.codex', 'agents'),
  copilotAgents: path.join(ROOT, '.github', 'agents'),
  copilotPrompts: path.join(ROOT, '.github', 'prompts'),
  inventory: path.join(ROOT, 'docs', 'INVENTORY.md'),
};

export const CATEGORIES = ['coordination', 'dev', 'design', 'security'];
export const ACCESS = ['read-only', 'write'];
export const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const CLAUDE_TOOLS = {
  'read-only': ['Read', 'Grep', 'Glob', 'Bash', 'WebFetch', 'WebSearch', 'Skill', 'TodoWrite'],
  write: ['Read', 'Grep', 'Glob', 'Bash', 'Edit', 'Write', 'WebFetch', 'WebSearch', 'Skill', 'TodoWrite'],
};
const COPILOT_TOOLS = {
  'read-only': ['read', 'search', 'execute', 'web', 'todo'],
  write: ['read', 'search', 'edit', 'execute', 'web', 'todo'],
};
const CODEX_SANDBOX = { 'read-only': 'read-only', write: 'workspace-write' };

const T = {
  fr: {
    generated: (src) => `Fichier généré depuis ${src} par « node .kit/kit.mjs build ». Ne pas modifier à la main.`,
    common: '## Règles communes',
    agentsMd: '- Lis `AGENTS.md` et respecte ses règles avant toute action.',
    lang: '- Réponds dans la langue de l\'utilisateur.',
    secrets: '- Ne lis, n\'affiche et ne demande jamais de secret (clés, tokens, `.env`, mots de passe).',
    observed: '- Rapporte uniquement des résultats réellement observés ; signale ce qui n\'a pas été vérifié.',
    readOnly: '- **Lecture seule** : tu ne modifies aucun fichier, aucune dépendance, aucun état Git ni aucun système distant. Tu proposes des correctifs, tu ne les appliques pas.',
    design1: '- Lis `DESIGN.md` (et les jetons du projet) avant de proposer ou de modifier une interface ; toute nouvelle valeur visuelle passe par un jeton.',
    design2: '- N\'invente ni témoignage, ni chiffre, ni logo de marque existante ; ne copie pas l\'identité visuelle d\'une autre entreprise.',
    sec1: '- Lis `security/security-profile.json` et applique le niveau choisi sans l\'augmenter ni l\'abaisser silencieusement.',
    sec2: '- Aucun test actif (DAST, fuzzing, intrusion) sans autorisation écrite, périmètre et environnement confirmés.',
    sec3: '- Ne déclare jamais une application « certifiée », « conforme » ou « sécurisée ».',
    skills: (list) => `- Skills à charger en priorité : ${list}.`,
    end: '## Fin de réponse (obligatoire)',
    endIntro: 'Ton travail est terminé quand chaque section de ton livrable est remplie : ne prolonge pas la recherche au-delà. Termine toujours par ces trois sections, pour que celui qui t\'a lancé n\'ait rien à redécouvrir :',
    obstacles: '- **Obstacles rencontrés** : problèmes d\'installation ou d\'environnement, contournements trouvés, commandes qui ont exigé des options particulières, dépendances ou imports problématiques, instructions reçues ambiguës ou incomplètes. Écris « aucun » s\'il n\'y en a pas.',
    unverified: '- **Non vérifié** : ce que tu n\'as pas pu tester ou confirmer, et pourquoi.',
    next: '- **Prochaine étape** : l\'action la plus utile à faire ensuite, et par qui.',
    toml: "la séquence ''' est interdite dans le corps (TOML).",
  },
  en: {
    generated: (src) => `Generated from ${src} by "node .kit/kit.mjs build". Do not edit by hand.`,
    common: '## Common rules',
    agentsMd: '- Read `AGENTS.md` and follow its rules before doing anything.',
    lang: '- Answer in the user\'s language.',
    secrets: '- Never read, display or ask for a secret (keys, tokens, `.env`, passwords).',
    observed: '- Report only results you actually observed; say what was not verified.',
    readOnly: '- **Read-only**: you change no file, no dependency, no Git state and no remote system. You propose fixes; you do not apply them.',
    design1: '- Read `DESIGN.md` (and the project\'s tokens) before proposing or changing an interface; every new visual value goes through a token.',
    design2: '- Never invent testimonials, figures or logos of existing brands; never copy another company\'s visual identity.',
    sec1: '- Read `security/security-profile.json` and apply the chosen level without silently raising or lowering it.',
    sec2: '- No active testing (DAST, fuzzing, penetration testing) without written authorisation, a confirmed scope and a confirmed environment.',
    sec3: '- Never declare an application "certified", "compliant" or "secure".',
    skills: (list) => `- Skills to load first: ${list}.`,
    end: '## End of response (mandatory)',
    endIntro: 'Your work is done when every section of your deliverable is filled in: do not keep researching beyond that. Always finish with these three sections, so whoever launched you has nothing to rediscover:',
    obstacles: '- **Obstacles encountered**: installation or environment problems, workarounds found, commands that needed special options, problematic dependencies or imports, ambiguous or incomplete instructions. Write "none" if there were none.',
    unverified: '- **Not verified**: what you could not test or confirm, and why.',
    next: '- **Next step**: the most useful action to take next, and by whom.',
    toml: "the sequence ''' is not allowed in the body (TOML).",
  },
};
const t = (k, ...a) => { const v = (T[LANG] || T.fr)[k]; return typeof v === 'function' ? v(...a) : v; };

/** Marqueur posé dans chaque fichier généré : sert à ne supprimer que nos fichiers. */
export const GENERATED_MARK = /(Fichier généré depuis|Generated from) \S+ (par|by) /;

const GENERATED_MD = (src) => `<!-- ${t('generated', src)} -->\n\n`;

function commonFooter(agent) {
  const lines = [t('common'), t('agentsMd'), t('lang'), t('secrets'), t('observed')];
  if (agent.access === 'read-only') lines.push(t('readOnly'));
  if (agent.category === 'design') lines.push(t('design1'), t('design2'));
  if (agent.category === 'security') lines.push(t('sec1'), t('sec2'), t('sec3'));
  if (agent.skills?.length) lines.push(t('skills', agent.skills.map((x) => `\`${x}\``).join(', ')));
  lines.push('', t('end'), t('endIntro'), t('obstacles'), t('unverified'), t('next'));
  return lines.join('\n') + '\n';
}

export function loadAgents() {
  return listFiles(PATHS.agentsSrc, '.md').map((file) => {
    const full = path.join(PATHS.agentsSrc, file);
    const { data, body } = parseFrontmatter(readText(full));
    const skills = Array.isArray(data?.skills) ? data.skills : data?.skills ? [data.skills] : [];
    return { file, path: full, ...data, skills, body: body.trim() + '\n' };
  });
}

export function loadCommands() {
  return listFiles(PATHS.commandsSrc, '.md').map((file) => {
    const full = path.join(PATHS.commandsSrc, file);
    const { data, body } = parseFrontmatter(readText(full));
    return { file, path: full, ...data, body: body.trim() + '\n' };
  });
}

export function loadVendored() {
  try {
    return JSON.parse(readText(PATHS.vendor)).skills || [];
  } catch { return []; }
}

export function loadSkills() {
  return listDirs(PATHS.skillsSrc).map((dir) => {
    const full = path.join(PATHS.skillsSrc, dir, 'SKILL.md');
    if (!fs.existsSync(full)) return { dir, path: full, missing: true };
    const raw = readText(full);
    const { data, body } = parseFrontmatter(raw);
    return { dir, path: full, raw, data, body, lines: body.split('\n').length };
  });
}

function fullBody(agent) {
  return `${agent.body}\n${commonFooter(agent)}`;
}

export function renderClaude(agent) {
  const fm = {
    name: agent.name,
    description: agent.description,
    tools: [...CLAUDE_TOOLS[agent.access], ...(agent.delegates ? ['Agent'] : [])].join(', '),
    disallowedTools: agent.access === 'read-only' ? 'Edit, Write, NotebookEdit' : undefined,
    model: agent.model || 'inherit',
    color: agent.color,
    skills: agent.skills.length ? agent.skills : undefined,
  };
  let head = stringifyFrontmatter(fm);
  if (agent.access === 'read-only') {
    const hooks = [
      'hooks:',
      '  PreToolUse:',
      '    - matcher: "Bash"',
      '      hooks:',
      '        - type: command',
      '          command: node',
      '          args: ["${CLAUDE_PROJECT_DIR}/.kit/hooks/guard.mjs", "--read-only"]',
    ].join('\n');
    head = head.replace(/---\n$/, `${hooks}\n---\n`);
  }
  return head + GENERATED_MD(`.kit/agents/${agent.file}`) + fullBody(agent);
}

export function renderCopilot(agent) {
  const fm = {
    name: agent.name,
    description: agent.description,
    tools: [...COPILOT_TOOLS[agent.access], ...(agent.delegates ? ['agent'] : [])],
  };
  let head = stringifyFrontmatter(fm);
  if (agent.access === 'read-only') {
    // Hook propre à l'agent (Copilot CLI) : même garde-fou qu'avec Claude Code, en mode lecture seule.
    // Le dossier du dépôt est retrouvé par Git, quel que soit le dossier courant de la session.
    const posix = '"$(git rev-parse --show-toplevel 2>/dev/null || pwd)/.kit/hooks/guard.mjs" --read-only --format copilot';
    const win = '"$(git rev-parse --show-toplevel)/.kit/hooks/guard.mjs" --read-only --format copilot';
    head = head.replace(/---\n$/, [
      'hooks:',
      '  PreToolUse:',
      '    - type: command',
      `      command: 'node ${posix}'`,
      `      windows: 'node ${win}'`,
      '',
    ].join('\n') + '---\n');
  }
  return head + GENERATED_MD(`.kit/agents/${agent.file}`) + fullBody(agent);
}

function tomlString(s) {
  return JSON.stringify(s);
}

export function renderCodex(agent) {
  const body = fullBody(agent);
  if (body.includes("'''")) throw new Error(`${agent.file} : ${t('toml')}`);
  return [
    `# ${t('generated', `.kit/agents/${agent.file}`)}`,
    `name = ${tomlString(agent.name)}`,
    `description = ${tomlString(agent.description)}`,
    `sandbox_mode = ${tomlString(CODEX_SANDBOX[agent.access])}`,
    `developer_instructions = '''`,
    body.trimEnd(),
    `'''`,
    '',
  ].join('\n');
}

export function renderClaudeCommand(cmd) {
  const fm = { description: cmd.description, 'argument-hint': cmd['argument-hint'] };
  return stringifyFrontmatter(fm) + GENERATED_MD(`.kit/commands/${cmd.file}`) + cmd.body;
}

export function renderCopilotPrompt(cmd) {
  const fm = { description: cmd.description, agent: cmd.agent || 'agent' };
  const body = cmd.body.replace(/\$ARGUMENTS/g, '${input:demande}');
  return stringifyFrontmatter(fm) + GENERATED_MD(`.kit/commands/${cmd.file}`) + body;
}

function renderInventory(agents, skills, commands) {
  const vendoredNames = new Set(loadVendored().map((v) => v.name));
  const esc = (s) => String(s ?? '').replace(/\|/g, '\\|');
  const rows = (arr, fn) => arr.map(fn).join('\n');
  const byCat = (cat) => agents.filter((a) => a.category === cat);
  const agentTable = (list) => [
    '| Agent | Accès | Rôle |',
    '|---|---|---|',
    rows(list, (a) => `| \`${a.name}\` | ${a.access === 'read-only' ? 'lecture seule' : 'écriture'} | ${esc(a.description)} |`),
  ].join('\n');
  return `<!-- Fichier généré par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

# Inventaire du kit

${agents.length} agents · ${skills.length} skills · ${commands.length} commandes. Chaque agent existe en 3 formats : Claude Code (\`.claude/agents\`), Codex (\`.codex/agents\`) et GitHub Copilot (\`.github/agents\`).

## Coordination
${agentTable(byCat('coordination'))}

## Développement
${agentTable(byCat('dev'))}

## Design
${agentTable(byCat('design'))}

## Sécurité
${agentTable(byCat('security'))}

## Skills (\`.agents/skills\`, copiées dans \`.claude/skills\`)
| Skill | Description |
|---|---|
${rows(skills, (s) => `| \`${s.dir}\`${vendoredNames.has(s.dir) ? ' ¹' : ''} | ${esc(s.data?.description)} |`)}

¹ Skill tierce intégrée telle quelle (licence et source dans \`THIRD_PARTY_NOTICES.md\`).

## Commandes (\`.claude/commands\` et \`.github/prompts\`)
| Commande | Description |
|---|---|
${rows(commands, (cm) => `| \`/${cm.name}\` | ${esc(cm.description)} |`)}
`;
}

/** Calcule tous les fichiers générés : Map<chemin absolu, contenu | {copy: source}>. */
export function computeOutputs() {
  const agents = loadAgents();
  const commands = loadCommands();
  const skills = loadSkills().filter((s) => !s.missing);
  const out = new Map();
  for (const a of agents) {
    out.set(path.join(PATHS.claudeAgents, `${a.name}.md`), renderClaude(a));
    out.set(path.join(PATHS.copilotAgents, `${a.name}.agent.md`), renderCopilot(a));
    out.set(path.join(PATHS.codexAgents, `${a.name}.toml`), renderCodex(a));
  }
  for (const cm of commands) {
    out.set(path.join(PATHS.claudeCommands, `${cm.name}.md`), renderClaudeCommand(cm));
    out.set(path.join(PATHS.copilotPrompts, `${cm.name}.prompt.md`), renderCopilotPrompt(cm));
  }
  for (const s of skills) {
    // Une skill tierce peut fournir une variante propre à Claude Code (chemins, commande /nom).
    const override = path.join(PATHS.claudeSkillOverrides, s.dir);
    const srcDir = fs.existsSync(override) ? override : path.join(PATHS.skillsSrc, s.dir);
    for (const f of walk(srcDir)) {
      out.set(path.join(PATHS.claudeSkills, s.dir, path.relative(srcDir, f)), { copy: f });
    }
  }
  // L'inventaire n'est produit que dans le dépôt du kit, pas dans les projets équipés.
  if (isKitRepo()) {
    out.set(PATHS.inventory, renderInventory(agents, skills, commands));
    // Plugin Claude Code : `/plugin marketplace add Chouchoula/kit-vibe-agentique` (dépôt du kit uniquement).
    const [plugin, market] = renderPlugin(agents);
    out.set(path.join(ROOT, '.claude-plugin', 'plugin.json'), plugin);
    out.set(path.join(ROOT, '.claude-plugin', 'marketplace.json'), market);
  }
  return out;
}

/** Manifeste de plugin et place de marché Claude Code, générés depuis les agents (les dossiers d'agents ne sont pas acceptés). */
function renderPlugin(agents) {
  const pkg = JSON.parse(readText(path.join(ROOT, 'package.json')));
  const plugin = {
    $schema: 'https://json.schemastore.org/claude-code-plugin-manifest.json',
    name: 'kit-vibe-agentique',
    displayName: 'Kit vibe agentique',
    version: pkg.version,
    description: pkg.description,
    author: { name: 'Chouchoula', url: 'https://github.com/Chouchoula' },
    homepage: 'https://github.com/Chouchoula/kit-vibe-agentique',
    repository: 'https://github.com/Chouchoula/kit-vibe-agentique',
    license: 'MIT',
    keywords: ['agents', 'skills', 'security', 'devsecops', 'design', 'ux', 'french'],
    agents: agents.map((a) => `./.claude/agents/${a.name}.md`).sort(),
    commands: ['./.claude/commands/'],
    skills: ['./.claude/skills/'],
    hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/.kit/hooks/guard.mjs'] }] }] },
  };
  const market = {
    $schema: 'https://anthropic.com/claude-code/marketplace.schema.json',
    name: 'kit-vibe-agentique',
    description: 'Agent Command Center: agents, skills and a security gate for Claude Code.',
    owner: { name: 'Chouchoula', url: 'https://github.com/Chouchoula' },
    plugins: [{ name: 'kit-vibe-agentique', description: pkg.description, source: './', category: 'development', homepage: 'https://github.com/Chouchoula/kit-vibe-agentique' }],
  };
  return [JSON.stringify(plugin, null, 2) + '\n', JSON.stringify(market, null, 2) + '\n'];
}

export function isKitRepo() {
  try {
    return JSON.parse(readText(path.join(ROOT, 'package.json'))).name === 'kit-vibe-agentique';
  } catch { return false; }
}

export const GENERATED_DIRS = () => [
  PATHS.claudeAgents, PATHS.claudeCommands, PATHS.claudeSkills,
  PATHS.codexAgents, PATHS.copilotAgents, PATHS.copilotPrompts,
];

/** Fichiers des dossiers générés qui appartiennent au kit (marqueur, ou skill du kit dans .claude/skills). */
export function ownedGeneratedFiles() {
  const kitSkills = new Set(listDirs(PATHS.skillsSrc));
  const owned = [];
  for (const d of GENERATED_DIRS()) {
    for (const f of walk(d)) {
      if (d === PATHS.claudeSkills) {
        if (kitSkills.has(path.relative(d, f).split(path.sep)[0])) owned.push(f);
      } else {
        let head = '';
        try { head = fs.readFileSync(f, 'utf8').slice(0, 2000); } catch { /* fichier illisible : pas à nous */ }
        if (GENERATED_MARK.test(head)) owned.push(f);
      }
    }
  }
  return owned;
}

export function build({ quiet = false } = {}) {
  const outputs = computeOutputs();
  // Ne supprime que les fichiers produits par le kit : les agents, commandes et skills
  // que l'utilisateur a ajoutés lui-même dans ces dossiers sont conservés.
  for (const f of ownedGeneratedFiles()) fs.rmSync(f, { force: true });
  for (const [p, content] of outputs) {
    if (typeof content === 'string') writeText(p, content);
    else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(content.copy, p); }
  }
  if (!quiet) {
    const agents = loadAgents().length;
    log.ok(tr(`${agents} agents × 3 formats, ${loadCommands().length} commandes × 2 formats, ${loadSkills().length} skills copiées dans .claude/skills${isKitRepo() ? ', inventaire mis à jour' : ''}.`,
      `${agents} agents × 3 formats, ${loadCommands().length} commands × 2 formats, ${loadSkills().length} skills copied to .claude/skills${isKitRepo() ? ', inventory updated' : ''}.`));
  }
  return outputs;
}

/** Liste les écarts entre la source et les fichiers générés présents sur disque. */
export function diffOutputs() {
  const outputs = computeOutputs();
  const problems = [];
  for (const [p, content] of outputs) {
    if (!fs.existsSync(p)) { problems.push(tr(`manquant : ${rel(p)}`, `missing: ${rel(p)}`)); continue; }
    const expected = typeof content === 'string' ? content : fs.readFileSync(content.copy, 'utf8');
    if (readText(p) !== expected.replace(/\r\n/g, '\n')) problems.push(tr(`obsolète : ${rel(p)}`, `out of date: ${rel(p)}`));
  }
  for (const f of ownedGeneratedFiles()) if (!outputs.has(f)) problems.push(tr(`orphelin : ${rel(f)}`, `orphan: ${rel(f)}`));
  return problems;
}
