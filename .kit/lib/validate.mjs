// Validation du kit : skills, sources d'agents, commandes, synchronisation, profil sécurité.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readText, readJson, rel, walk } from './util.mjs';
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
    if (!fs.existsSync(dir)) E(`.kit/vendor.json : skill tierce « ${v} » introuvable`);
    else if (!['LICENSE', 'LICENSE.txt', 'LICENSE.md'].some((f) => fs.existsSync(path.join(dir, f)))) E(`.agents/skills/${v} : fichier de licence manquant (skill tierce)`);
  }
  if (skills.length === 0) E('aucune skill trouvée dans .agents/skills');
  for (const s of skills) {
    const where = `.agents/skills/${s.dir}/SKILL.md`;
    if (s.missing) { E(`${where} manquant`); continue; }
    if (!s.raw.startsWith('---\n')) { E(`${where} : l'en-tête YAML doit commencer à la ligne 1`); continue; }
    if (!s.data) { E(`${where} : en-tête YAML illisible`); continue; }
    if (s.data.name !== s.dir) E(`${where} : name (« ${s.data.name} ») doit être identique au dossier`);
    if (!NAME_RE.test(s.dir) || s.dir.length > 64) E(`${where} : nom invalide (minuscules, chiffres, tirets, 64 car. max)`);
    const d = String(s.data.description || '');
    if (d.length < 40) E(`${where} : description trop courte (${d.length} car., minimum 40)`);
    if (d.length > 1024) E(`${where} : description trop longue (${d.length} car., maximum 1024)`);
    if (s.lines < 25 && !vendored.has(s.dir)) W(`${where} : contenu court (${s.lines} lignes)`);
    if (s.lines > 500) W(`${where} : plus de 500 lignes, découper en fichiers de référence`);
    skillNames.add(s.dir);
  }

  // Qualité des descriptions de skills : « quand l'utiliser » et pas de quasi-doublons
  const words = (t) => new Set(String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  const own = skills.filter((s) => s.data && !vendored.has(s.dir));
  for (const s of own) {
    if (!/(à utiliser|a utiliser|use when|use to|to use|use for|use before|use after|use during|use only|use at|use it)/i.test(String(s.data.description))) {
      W(`.agents/skills/${s.dir}/SKILL.md : la description ne dit pas quand l'utiliser (« À utiliser quand … »)`);
    }
  }
  for (let i = 0; i < own.length; i++) {
    for (let j = i + 1; j < own.length; j++) {
      const a = words(own[i].data.description), b = words(own[j].data.description);
      const inter = [...a].filter((w) => b.has(w)).length;
      const jac = inter / (a.size + b.size - inter || 1);
      if (jac > 0.45) W(`descriptions très proches (${Math.round(jac * 100)} %) : ${own[i].dir} et ${own[j].dir} — risque de confusion au déclenchement`);
    }
  }
  // Scripts des skills : exécutables (hors Windows)
  if (process.platform !== 'win32') {
    for (const s of skills) {
      for (const f of walk(path.join(ROOT, '.agents', 'skills', s.dir, 'scripts'))) {
        if (/\.(mjs|js|sh|py)$/.test(f) && !(fs.statSync(f).mode & 0o111) && !vendored.has(s.dir)) W(`${rel(f)} : script non exécutable (chmod +x)`);
      }
    }
  }
  // Tests de déclenchement
  const evalPath = path.join(ROOT, '.kit', 'evals', 'declenchement.json');
  if (fs.existsSync(evalPath)) {
    try {
      const cas = readJson(evalPath).cas || [];
      for (const c of cas) {
        if (!c.demande || !c.skill) E('.kit/evals/declenchement.json : chaque cas doit avoir « demande » et « skill »');
        else if (!skillNames.has(c.skill)) E(`.kit/evals/declenchement.json : skill inconnue « ${c.skill} »`);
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
  if (agents.length === 0) E(`aucun agent trouvé dans ${agentsDir}`);
  for (const a of agents) {
    const where = `${agentsDir}/${a.file}`;
    if (!a.name) { E(`${where} : name manquant`); continue; }
    if (`${a.name}.md` !== a.file) E(`${where} : le fichier doit s'appeler ${a.name}.md`);
    if (!NAME_RE.test(a.name)) E(`${where} : nom invalide`);
    if (seen.has(a.name)) E(`${where} : nom en double`);
    seen.add(a.name);
    if (!a.description || a.description.length < 30) E(`${where} : description manquante ou trop courte`);
    if (!CATEGORIES.includes(a.category)) E(`${where} : category doit valoir ${CATEGORIES.join(', ')}`);
    if (!ACCESS.includes(a.access)) E(`${where} : access doit valoir ${ACCESS.join(', ')}`);
    for (const sk of a.skills) if (!skillNames.has(sk)) E(`${where} : skill inconnue « ${sk} »`);
    if (a.body.split('\n').length < 15) W(`${where} : instructions courtes`);
    for (const section of SECTIONS) {
      if (!a.body.includes(section)) E(`${where} : section « ${section} » manquante`);
    }
  }
  const bodies = new Map();
  for (const a of agents) {
    const key = a.body.trim();
    if (bodies.has(key)) E(`${agentsDir}/${a.file} : instructions identiques à ${bodies.get(key)}`);
    bodies.set(key, a.file);
  }

  // Commandes
  const cmds = loadCommands();
  for (const cm of cmds) {
    const where = `${commandsDir}/${cm.file}`;
    // En français, le nom de la commande est celui du fichier ; en anglais, le fichier garde le nom français (appariement).
    if (!cm.name || (lang === 'fr' && `${cm.name}.md` !== cm.file) || !NAME_RE.test(cm.name)) E(`${where} : name invalide ou différent du nom du fichier`);
    if (!cm.description) E(`${where} : description manquante`);
    if (cm.agent && cm.agent !== 'agent' && !seen.has(cm.agent)) E(`${where} : agent inconnu « ${cm.agent} »`);
  }

  // Squelettes créés par « kit new » et pas encore remplis
  for (const f of fichiersIncomplets(vendored)) E(`${f} : il reste des parties « À COMPLÉTER » / « TO COMPLETE » à écrire`);

  // Traductions : chaque agent, commande et skill du kit existe en anglais, avec les mêmes réglages.
  if (isKitRepo()) checkTranslations({ E, W, vendored });

  // Synchronisation source -> fichiers générés
  if (checkSync) {
    const diff = diffOutputs();
    if (diff.length) E(`fichiers générés désynchronisés (lancer « node .kit/kit.mjs build ») :\n    - ${diff.slice(0, 15).join('\n    - ')}${diff.length > 15 ? `\n    … et ${diff.length - 15} autres` : ''}`);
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
        if (!f.id) E('security/findings.json : constat sans id');
        if (ids.has(f.id)) E(`security/findings.json : id en double ${f.id}`);
        ids.add(f.id);
        if (!SEVERITIES.includes(f.severity)) E(`security/findings.json : ${f.id} sévérité invalide`);
        if (!STATUSES.includes(f.status)) E(`security/findings.json : ${f.id} statut invalide`);
        if (f.status === 'false_positive' && !f.controle) {
          W(`security/findings.json : ${f.id} classé false_positive sans champ « controle » (fichier:ligne du contrôle qui l'écarte) ; sinon le laisser en potential`);
        }
      }
    } catch (e) { E(e.message); }
  }

  // Fichiers obligatoires et absence de secrets évidents
  const required = ['AGENTS.md', '.claude/settings.json', '.kit/hooks/guard.mjs', ...(isKitRepo() ? ['README.md', 'LICENSE'] : [])];
  for (const f of required) {
    if (!fs.existsSync(path.join(ROOT, f))) E(`fichier obligatoire manquant : ${f}`);
  }
  const scanned = walk(ROOT).filter((p) => !/[\\/](node_modules|\.git|kit-v3-original)[\\/]/.test(p) && /\.(md|toml|json|mjs|ps1|sh|ya?ml|txt)$/.test(p));
  for (const p of scanned) {
    const t = readText(p);
    for (const re of SECRET_PATTERNS) if (re.test(t)) E(`${rel(p)} : motif ressemblant à un secret détecté`);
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
  for (const f of ['AGENTS.md', 'CLAUDE.md']) if (!fs.existsSync(path.join(en, f))) E(`traduction manquante : .kit/i18n/en/${f}`);
}
