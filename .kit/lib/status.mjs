// « Agent Command Center » : tableau de bord en terminal et diagnostic de l'environnement.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, c, log, which, readJson, t } from './util.mjs';
import { loadAgents, loadCommands, loadSkills, diffOutputs } from './build.mjs';
import { readProfile, levelLabel, FINDINGS_PATH } from './security.mjs';
import { runGate, SCANNERS, dockerAvailable, scannerLabel } from './gate.mjs';

function version(bin, args = ['--version']) {
  const p = which(bin);
  if (!p) return null;
  const r = spawnSync(p, args, { encoding: 'utf8', timeout: 8000, shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(p) });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n')[0];
  return out || t('installé', 'installed');
}

function line(label, value) {
  console.log(`  ${c.dim(label.padEnd(22))} ${value}`);
}

export function status() {
  const agents = loadAgents();
  const by = (cat) => agents.filter((a) => a.category === cat).length;
  console.log(c.bold(c.cyan('\n  ▌ Agent Command Center — kit-vibe-agentique\n')));

  log.title(t('Équipe', 'Team'));
  line('Agents', t(`${agents.length} (coordination ${by('coordination')}, dev ${by('dev')}, design ${by('design')}, sécurité ${by('security')})`, `${agents.length} (coordination ${by('coordination')}, dev ${by('dev')}, design ${by('design')}, security ${by('security')})`));
  line(t('Lecture seule', 'Read-only'), `${agents.filter((a) => a.access === 'read-only').length} agents`);
  line('Skills', String(loadSkills().length));
  line(t('Commandes', 'Commands'), loadCommands().map((x) => `/${x.name}`).join('  '));
  const diff = diffOutputs();
  line(t('Synchronisation', 'Generated files'), diff.length ? c.yellow(t(`${diff.length} écart(s) — lancer : node .kit/kit.mjs build`, `${diff.length} difference(s) — run: node .kit/kit.mjs build`)) : c.green(t('à jour', 'up to date')));

  log.title(t('Sécurité', 'Security'));
  let profile;
  try { profile = readProfile(); } catch (e) { line(t('Profil', 'Profile'), c.red(e.message)); }
  if (profile) {
    line(t('Profil', 'Profile'), `${c.bold(profile.profile)} — ${levelLabel(profile.profile)}`);
    line(t('Tests actifs', 'Active tests'), profile.authorization?.active_testing ? c.yellow(t(`autorisés (${(profile.authorization.scope || []).join(', ')})`, `authorised (${(profile.authorization.scope || []).join(', ')})`)) : t('interdits', 'forbidden'));
    const g = profile.release_gates;
    line(t('Blocages', 'Blocks on'), Object.entries(g).filter(([, v]) => v === 'block').map(([k]) => k).join(', '));
  }
  const f = fs.existsSync(FINDINGS_PATH()) ? readJson(FINDINGS_PATH()).findings || [] : [];
  line(t('Constats suivis', 'Tracked findings'), String(f.length));
  if (profile) {
    const r = runGate();
    line(t('Porte de livraison', 'Release gate'), r.blockers.length ? c.red(t(`BLOQUÉE (${r.blockers.length})`, `BLOCKED (${r.blockers.length})`)) : c.green(t(`ouverte (${r.warnings.length} avertissement(s))`, `open (${r.warnings.length} warning(s))`)));
  }
  const tools = SCANNERS.map((s) => (which(s.bin || s.name) ? c.green(scannerLabel(s.name)) : c.dim(scannerLabel(s.name)))).join('  ');
  line('Scanners', tools);

  log.title('Git');
  const git = which('git');
  if (git && fs.existsSync(path.join(ROOT, '.git'))) {
    const br = spawnSync(git, ['branch', '--show-current'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
    const dirty = spawnSync(git, ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean).length;
    line(t('Branche', 'Branch'), `${br || t('(détachée)', '(detached)')} — ${dirty ? c.yellow(t(`${dirty} fichier(s) modifié(s)`, `${dirty} modified file(s)`)) : c.green(t('propre', 'clean'))}`);
  } else {
    line(t('Dépôt', 'Repository'), c.dim(t('pas de dépôt Git ici', 'no Git repository here')));
  }
  console.log('');
}

export function doctor() {
  let problems = 0;
  log.title(t('Environnement', 'Environment'));
  const [maj, min] = process.versions.node.split('.').map(Number);
  if (maj >= 18) log.ok(`Node.js ${process.versions.node}`); else { log.err(t(`Node.js ${process.versions.node} : 18 minimum requis`, `Node.js ${process.versions.node}: 18 or later required`)); problems++; }
  if (maj < 22 || (maj === 22 && min < 20)) log.warn(t('Node.js 22.20+ requis seulement pour « npx skills » (installation globale des skills).', 'Node.js 22.20+ is only needed for "npx skills" (global installation of skills).'));
  const rows = [
    ['git', 'Git', true], ['claude', 'Claude Code', false], ['codex', 'Codex CLI', false],
    ['copilot', 'GitHub Copilot CLI', false], ['opencode', 'OpenCode', false],
    ['uv', t('uv (Connect Tool, optionnel)', 'uv (Connect Tool, optional)'), false], ['opencli', t('OpenCLI (Connect Tool, optionnel)', 'OpenCLI (Connect Tool, optional)'), false],
  ];
  for (const [bin, label, required] of rows) {
    const v = version(bin);
    if (v) log.ok(`${label}${t(' :', ':')} ${v}`);
    else if (required) { log.err(t(`${label} absent`, `${label} missing`)); problems++; } else log.info(t(`${label} : non installé`, `${label}: not installed`));
  }
  log.title(t('Scanners de sécurité (facultatifs)', 'Security scanners (optional)'));
  const docker = dockerAvailable();
  for (const s of SCANNERS) {
    const bin = s.bin || s.name;
    const v = version(bin, bin === 'gitleaks' ? ['version'] : ['--version']);
    if (v) log.ok(`${scannerLabel(s.name)}${t(' :', ':')} ${v}`);
    else if (docker) log.ok(t(`${s.name} : non installé, utilisé via Docker (${s.image})`, `${scannerLabel(s.name)}: not installed, used through Docker (${s.image})`));
    else log.info(t(`${s.name} : non installé — voir security/TOOLS.md (ou démarre Docker)`, `${scannerLabel(s.name)}: not installed — see security/TOOLS.md (or start Docker)`));
  }
  log.title(t('Tests d\'intrusion (facultatifs, jamais lancés automatiquement)', 'Penetration tests (optional, never run automatically)'));
  for (const [bin, label] of [['strix', 'Strix'], ['docker', t('Docker (requis par Strix)', 'Docker (required by Strix)')]]) {
    const v = version(bin);
    if (v) log.ok(`${label}${t(' :', ':')} ${v}`); else log.info(t(`${label} : non installé — voir security/TOOLS.md`, `${label}: not installed — see security/TOOLS.md`));
  }
  log.title('Kit');
  const diff = diffOutputs();
  if (diff.length) { log.warn(t(`${diff.length} fichier(s) généré(s) à régénérer : node .kit/kit.mjs build`, `${diff.length} generated file(s) out of date: node .kit/kit.mjs build`)); problems++; } else log.ok(t('Fichiers générés synchronisés', 'Generated files up to date'));
  try { const p = readProfile(); log.ok(t(`Profil sécurité ${p.profile} (${levelLabel(p.profile)})`, `Security profile ${p.profile} (${levelLabel(p.profile)})`)); } catch (e) { log.err(e.message); problems++; }
  return problems;
}
