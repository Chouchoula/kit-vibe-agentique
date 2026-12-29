// Validation du kit : skills, sources d'agents, commandes, synchronisation, profil sécurité.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readText, readJson, rel, walk, t } from './util.mjs';
import { fichiersIncomplets } from './scaffold.mjs';
import { loadAgents, loadCommands, loadSkills, loadVendored, diffOutputs, CATEGORIES, ACCESS, NAME_RE, isKitRepo, getLang, I18N_DIR, PATHS } from './build.mjs';
import { parseFrontmatter } from './frontmatter.mjs';
import { readProfile, checkProfile, FINDINGS_PATH } from './security.mjs';
import { SEVERITIES, STATUSES } from './gate.mjs';

const SECRET_PATTERNS = [
  /AKIA[0-9A-Z]{16}/, /ghp_[A-Za-z0-9]{36}/, /sk-[A-Za-z0-9]{32,}/, /xox[baprs]-[A-Za-z0-9-]{10,}/,
  /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, /AIza[0-9A-Za-z_-]{35}/,
];

export function validate({ checkSync = true } = {}) {
  const errors = [];
  const warnings = [];
  const E = (m) => errors.push(m);
  const W = (m) => warnings.push(m);

  // Skills
  const skills = loadSkills();
  const skillNames = new Set();
  const vendored = new Set(loadVendored().map((v) => v.name));
  for (const v of vendored) {
    const dir = path.join(ROOT, '.agents', 'skills', v);
    if (!fs.existsSync(dir)) E(t(`.kit/vendor.json : skill tierce « ${v} » introuvable`, `.kit/vendor.json: third-party skill "${v}" not found`));
    else if (!['LICENSE', 'LICENSE.txt', 'LICENSE.md'].some((f) => fs.existsSync(path.join(dir, f)))) E(t(`.agents/skills/${v} : fichier de licence manquant (skill tierce)`, `.agents/skills/${v}: licence file missing (third-party skill)`));
  }
  if (skills.length === 0) E(t('aucune skill trouvée dans .agents/skills', 'no skill found in .agents/skills'));
  for (const s of skills) {
    const where = `.agents/skills/${s.dir}/SKILL.md`;
    if (s.missing) { E(t(`${where} manquant`, `${where} missing`)); continue; }
    if (!s.raw.startsWith('---\n')) { E(t(`${where} : l'en-tête YAML doit commencer à la ligne 1`, `${where}: the YAML header must start on line 1`)); continue; }
    if (!s.data) { E(t(`${where} : en-tête YAML illisible`, `${where}: unreadable YAML header`)); continue; }
    if (s.data.name !== s.dir) E(t(`${where} : name (« ${s.data.name} ») doit être identique au dossier`, `${where}: name ("${s.data.name}") must match the folder`));
    if (!NAME_RE.test(s.dir) || s.dir.length > 64) E(t(`${where} : nom invalide (minuscules, chiffres, tirets, 64 car. max)`, `${where}: invalid name (lowercase, digits, hyphens, 64 characters max)`));
    const d = String(s.data.description || '');
    if (d.length < 40) E(t(`${where} : description trop courte (${d.length} car., minimum 40)`, `${where}: description too short (${d.length} characters, minimum 40)`));
    if (d.length > 1024) E(t(`${where} : description trop longue (${d.length} car., maximum 1024)`, `${where}: description too long (${d.length} characters, maximum 1024)`));
    if (s.lines < 25 && !vendored.has(s.dir)) W(t(`${where} : contenu court (${s.lines} lignes)`, `${where}: short content (${s.lines} lines)`));
    if (s.lines > 500) W(t(`${where} : plus de 500 lignes, découper en fichiers de référence`, `${where}: more than 500 lines, split into reference files`));
    skillNames.add(s.dir);
  }

  // Qualité des descriptions de skills : « quand l'utiliser » et pas de quasi-doublons
  const words = (txt) => new Set(String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  const own = skills.filter((s) => s.data && !vendored.has(s.dir));
  for (const s of own) {
    if (!/(à utiliser|a utiliser|use when|use to|to use|use for|use before|use after|use during|use only|use at|use it)/i.test(String(s.data.description))) {
      W(t(`.agents/skills/${s.dir}/SKILL.md : la description ne dit pas quand l'utiliser (« À utiliser quand … »)`, `.agents/skills/${s.dir}/SKILL.md: the description does not say when to use it ("Use when…")`));
    }
  }
  for (let i = 0; i < own.length; i++) {
    for (let j = i + 1; j < own.length; j++) {
      const a = words(own[i].data.description), b = words(own[j].data.description);
      const inter = [...a].filter((w) => b.has(w)).length;
      const jac = inter / (a.size + b.size - inter || 1);
      if (jac > 0.45) W(t(`descriptions très proches (${Math.round(jac * 100)} %) : ${own[i].dir} et ${own[j].dir} — risque de confusion au déclenchement`, `very similar descriptions (${Math.round(jac * 100)}%): ${own[i].dir} and ${own[j].dir} — risk of triggering the wrong one`));
    }
  }
  // Scripts des skills : exécutables (hors Windows)
  if (process.platform !== 'win32') {
    for (const s of skills) {
      for (const f of walk(path.join(ROOT, '.agents', 'skills', s.dir, 'scripts'))) {
        if (/\.(mjs|js|sh|py)$/.test(f) && !(fs.statSync(f).mode & 0o111) && !vendored.has(s.dir)) W(t(`${rel(f)} : script non exécutable (chmod +x)`, `${rel(f)}: script not executable (chmod +x)`));
      }
    }
  }
  // Tests de déclenchement
  const evalPath = path.join(ROOT, '.kit', 'evals', 'declenchement.json');
  if (fs.existsSync(evalPath)) {
    try {
      const cas = readJson(evalPath).cas || [];
      for (const c of cas) {
        if (!c.demande || !c.skill) E(t('.kit/evals/declenchement.json : chaque cas doit avoir « demande » et « skill »', '.kit/evals/declenchement.json: every case needs "demande" and "skill"'));
        else if (!skillNames.has(c.skill)) E(t(`.kit/evals/declenchement.json : skill inconnue « ${c.skill} »`, `.kit/evals/declenchement.json: unknown skill "${c.skill}"`));
      }
    } catch (e) { E(e.message); }
  }

  // Agents
  const lang = getLang();
  const agentsDir = rel(PATHS.agentsSrc);
  const commandsDir = rel(PATHS.commandsSrc);
  const SECTIONS = lang === 'fr' ? ['## Mission', '## Livrable'] : ['## Mission', '## Deliverable'];
  const agents = loadAgents();
  const seen = new Set();
  if (agents.length === 0) E(t(`aucun agent trouvé dans ${agentsDir}`, `no agent found in ${agentsDir}`));
  for (const a of agents) {
    const where = `${agentsDir}/${a.file}`;
    if (!a.name) { E(t(`${where} : name manquant`, `${where}: name missing`)); continue; }
    if (`${a.name}.md` !== a.file) E(t(`${where} : le fichier doit s'appeler ${a.name}.md`, `${where}: the file must be called ${a.name}.md`));
    if (!NAME_RE.test(a.name)) E(t(`${where} : nom invalide`, `${where}: invalid name`));
    if (seen.has(a.name)) E(t(`${where} : nom en double`, `${where}: duplicate name`));
    seen.add(a.name);
    if (!a.description || a.description.length < 30) E(t(`${where} : description manquante ou trop courte`, `${where}: description missing or too short`));
    if (!CATEGORIES.includes(a.category)) E(t(`${where} : category doit valoir ${CATEGORIES.join(', ')}`, `${where}: category must be one of ${CATEGORIES.join(', ')}`));
    if (!ACCESS.includes(a.access)) E(t(`${where} : access doit valoir ${ACCESS.join(', ')}`, `${where}: access must be one of ${ACCESS.join(', ')}`));
    for (const sk of a.skills) if (!skillNames.has(sk)) E(t(`${where} : skill inconnue « ${sk} »`, `${where}: unknown skill "${sk}"`));
    if (a.body.split('\n').length < 15) W(t(`${where} : instructions courtes`, `${where}: short instructions`));
    for (const section of SECTIONS) {
      if (!a.body.includes(section)) E(t(`${where} : section « ${section} » manquante`, `${where}: section "${section}" missing`));
    }
  }
  const bodies = new Map();
  for (const a of agents) {
    const key = a.body.trim();
    if (bodies.has(key)) E(t(`${agentsDir}/${a.file} : instructions identiques à ${bodies.get(key)}`, `${agentsDir}/${a.file}: same instructions as ${bodies.get(key)}`));
    bodies.set(key, a.file);
  }

  // Commandes
  const cmds = loadCommands();
  for (const cm of cmds) {
    const where = `${commandsDir}/${cm.file}`;
    // En français, le nom de la commande est celui du fichier ; en anglais, le fichier garde le nom français (appariement).
    if (!cm.name || (lang === 'fr' && `${cm.name}.md` !== cm.file) || !NAME_RE.test(cm.name)) E(t(`${where} : name invalide ou différent du nom du fichier`, `${where}: name invalid or different from the file name`));
    if (!cm.description) E(t(`${where} : description manquante`, `${where}: description missing`));
    if (cm.agent && cm.agent !== 'agent' && !seen.has(cm.agent)) E(t(`${where} : agent inconnu « ${cm.agent} »`, `${where}: unknown agent "${cm.agent}"`));
  }

  // Squelettes créés par « kit new » et pas encore remplis
  for (const f of fichiersIncomplets(vendored)) E(t(`${f} : il reste des parties « À COMPLÉTER » / « TO COMPLETE » à écrire`, `${f}: parts marked "TO COMPLETE" still have to be written`));

  // Traductions : chaque agent, commande et skill du kit existe en anglais, avec les mêmes réglages.
  if (isKitRepo()) checkTranslations({ E, W, vendored });

  // Synchronisation source -> fichiers générés
  if (checkSync) {
    const diff = diffOutputs();
    if (diff.length) E(t(`fichiers générés désynchronisés (lancer « node .kit/kit.mjs build ») :\n    - ${diff.slice(0, 15).join('\n    - ')}${diff.length > 15 ? `\n    … et ${diff.length - 15} autres` : ''}`, `generated files out of date (run "node .kit/kit.mjs build"):\n    - ${diff.slice(0, 15).join('\n    - ')}${diff.length > 15 ? `\n    … and ${diff.length - 15} more` : ''}`));
  }

  // Profil sécurité et constats
  try {
    for (const e of checkProfile(readProfile())) E(`security/security-profile.json : ${e}`);
  } catch (e) { E(e.message); }
  if (fs.existsSync(FINDINGS_PATH())) {
    try {
      const data = readJson(FINDINGS_PATH());
      const ids = new Set();
      for (const f of data.findings || []) {
        if (!f.id) E(t('security/findings.json : constat sans id', 'security/findings.json: finding without an id'));
        if (ids.has(f.id)) E(t(`security/findings.json : id en double ${f.id}`, `security/findings.json: duplicate id ${f.id}`));
        ids.add(f.id);
        if (!SEVERITIES.includes(f.severity)) E(t(`security/findings.json : ${f.id} sévérité invalide`, `security/findings.json: ${f.id} invalid severity`));
        if (!STATUSES.includes(f.status)) E(t(`security/findings.json : ${f.id} statut invalide`, `security/findings.json: ${f.id} invalid status`));
        if (f.status === 'false_positive' && !f.controle) {
          W(t(`security/findings.json : ${f.id} classé false_positive sans champ « controle » (fichier:ligne du contrôle qui l'écarte) ; sinon le laisser en potential`, `security/findings.json: ${f.id} marked false_positive without a "controle" field (file:line of the check that rules it out); otherwise leave it as potential`));
        }
      }
    } catch (e) { E(e.message); }
  }

  // Fichiers obligatoires et absence de secrets évidents
  const required = ['AGENTS.md', '.claude/settings.json', '.kit/hooks/guard.mjs', ...(isKitRepo() ? ['README.md', 'LICENSE'] : [])];
  for (const f of required) {
    if (!fs.existsSync(path.join(ROOT, f))) E(t(`fichier obligatoire manquant : ${f}`, `required file missing: ${f}`));
  }
  const scanned = walk(ROOT).filter((p) => !/[\\/](node_modules|\.git|kit-v3-original)[\\/]/.test(p) && /\.(md|toml|json|mjs|ps1|sh|ya?ml|txt)$/.test(p));
  for (const p of scanned) {
    const txt = readText(p);
    for (const re of SECRET_PATTERNS) if (re.test(txt)) E(t(`${rel(p)} : motif ressemblant à un secret détecté`, `${rel(p)}: pattern that looks like a secret found`));
  }

  return { errors, warnings, stats: { skills: skills.length, agents: agents.length, commands: cmds.length } };
}

/** Vérifie que .kit/i18n/en est complet et aligné sur la source française (dépôt du kit uniquement). */
function checkTranslations({ E, W, vendored }) {
  const en = path.join(I18N_DIR, 'en');
  const r = (p) => rel(p);
  const load = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')) : []);
  const fm = (file) => parseFrontmatter(readText(file));
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

  // Agents
  const frAgents = path.join(ROOT, '.kit', 'agents');
  const enAgents = path.join(en, 'agents');
  const frA = load(frAgents);
  const enA = new Set(load(enAgents));
  for (const f of frA) {
    if (!enA.has(f)) { E(`traduction manquante : ${r(path.join(enAgents, f))}`); continue; }
    const a = fm(path.join(frAgents, f)); const b = fm(path.join(enAgents, f));
    for (const k of ['name', 'category', 'access', 'delegates', 'color', 'skills']) {
      if (!same(a.data?.[k], b.data?.[k])) E(`${r(path.join(enAgents, f))} : « ${k} » différent de la version française`);
    }
    if (!b.data?.description || b.data.description.length < 30) E(`${r(path.join(enAgents, f))} : description manquante ou trop courte`);
    for (const sec of ['## Mission', '## Deliverable']) if (!b.body.includes(sec)) E(`${r(path.join(enAgents, f))} : section « ${sec} » manquante`);
  }
  for (const f of enA) if (!frA.includes(f)) E(`${r(path.join(enAgents, f))} : aucun agent français correspondant`);

  // Commandes (le fichier garde le nom français, « name » est le nom anglais)
  const frCmds = path.join(ROOT, '.kit', 'commands');
  const enCmds = path.join(en, 'commands');
  const frC = load(frCmds);
  const enC = new Set(load(enCmds));
  const enNames = new Set();
  for (const f of frC) {
    if (!enC.has(f)) { E(`traduction manquante : ${r(path.join(enCmds, f))}`); continue; }
    const a = fm(path.join(frCmds, f)); const b = fm(path.join(enCmds, f));
    if (!same(a.data?.agent, b.data?.agent)) E(`${r(path.join(enCmds, f))} : « agent » différent de la version française`);
    if (/\$ARGUMENTS/.test(a.body) !== /\$ARGUMENTS/.test(b.body)) E(`${r(path.join(enCmds, f))} : $ARGUMENTS présent dans une seule langue`);
    if (!b.data?.name || !NAME_RE.test(b.data.name)) E(`${r(path.join(enCmds, f))} : name invalide`);
    else if (enNames.has(b.data.name)) E(`${r(path.join(enCmds, f))} : nom de commande anglais en double`);
    else enNames.add(b.data.name);
    if (!b.data?.description) E(`${r(path.join(enCmds, f))} : description manquante`);
  }
  for (const f of enC) if (!frC.includes(f)) E(`${r(path.join(enCmds, f))} : aucune commande française correspondante`);

  // Skills du kit (les skills tierces sont déjà en anglais)
  const enSkills = path.join(en, 'skills');
  for (const dir of fs.readdirSync(PATHS.skillsSrc)) {
    if (vendored.has(dir)) continue;
    const frDir = path.join(PATHS.skillsSrc, dir);
    const enDir = path.join(enSkills, dir);
    for (const f of walk(frDir).filter((x) => x.endsWith('.md'))) {
      const target = path.join(enDir, path.relative(frDir, f));
      if (!fs.existsSync(target)) { E(`traduction manquante : ${r(target)}`); continue; }
      if (path.basename(f) === 'SKILL.md') {
        const b = fm(target);
        if (b.data?.name !== dir) E(`${r(target)} : name doit valoir « ${dir} »`);
        const d = String(b.data?.description || '');
        if (d.length < 40 || d.length > 1024) E(`${r(target)} : description de 40 à 1024 caractères attendue`);
        if (!/(use when|use to|use for|use before|use after|use during|use only|use at)/i.test(d)) W(`${r(target)} : la description devrait dire quand l'utiliser (« Use when… »)`);
      }
    }
  }
  if (fs.existsSync(enSkills)) {
    for (const dir of fs.readdirSync(enSkills)) {
      if (!fs.existsSync(path.join(PATHS.skillsSrc, dir)) || vendored.has(dir)) E(`${r(path.join(enSkills, dir))} : aucune skill du kit correspondante`);
    }
  }

  // Évaluations et fichiers de projet
  try {
    const a = readJson(path.join(ROOT, '.kit', 'evals', 'declenchement.json')).cas || [];
    const b = readJson(path.join(en, 'evals', 'declenchement.json')).cas || [];
    if (a.length !== b.length || a.some((c, i) => c.skill !== b[i]?.skill)) E('.kit/i18n/en/evals/declenchement.json : cas différents de la version française (même nombre et mêmes skills attendus)');
  } catch { E('.kit/i18n/en/evals/declenchement.json : fichier absent ou invalide'); }
  for (const f of ['AGENTS.md', 'CLAUDE.md', 'security/SECURITY-LEVELS.md', 'security/TOOLS.md', 'security/findings.example.json', 'workflows/kit-security-gate.yml']) if (!fs.existsSync(path.join(en, f))) E(`traduction manquante : .kit/i18n/en/${f}`);
}
