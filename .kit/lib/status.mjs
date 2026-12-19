// « Agent Command Center » : tableau de bord en terminal et diagnostic de l'environnement.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, c, log, which, readJson } from './util.mjs';
import { loadAgents, loadCommands, loadSkills, diffOutputs } from './build.mjs';
import { readProfile, FINDINGS_PATH } from './security.mjs';
import { runGate, SCANNERS, dockerAvailable } from './gate.mjs';

function version(bin, args = ['--version']) {
  const p = which(bin);
  if (!p) return null;
  const r = spawnSync(p, args, { encoding: 'utf8', timeout: 8000, shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(p) });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n')[0];
  return out || 'installé';
}

function line(label, value) {
  console.log(`  ${c.dim(label.padEnd(22))} ${value}`);
}

export function status() {
  const agents = loadAgents();
  const by = (cat) => agents.filter((a) => a.category === cat).length;
  console.log(c.bold(c.cyan('\n  ▌ Agent Command Center — kit-vibe-agentique\n')));

  log.title('Équipe');
  line('Agents', `${agents.length} (coordination ${by('coordination')}, dev ${by('dev')}, design ${by('design')}, sécurité ${by('security')})`);
  line('Lecture seule', `${agents.filter((a) => a.access === 'read-only').length} agents`);
  line('Skills', String(loadSkills().length));
  line('Commandes', loadCommands().map((x) => `/${x.name}`).join('  '));
  const diff = diffOutputs();
  line('Synchronisation', diff.length ? c.yellow(`${diff.length} écart(s) — lancer : node .kit/kit.mjs build`) : c.green('à jour'));

  log.title('Sécurité');
  let profile;
  try { profile = readProfile(); } catch (e) { line('Profil', c.red(e.message)); }
  if (profile) {
    line('Profil', `${c.bold(profile.profile)} — ${profile.label}`);
    line('Tests actifs', profile.authorization?.active_testing ? c.yellow(`autorisés (${(profile.authorization.scope || []).join(', ')})`) : 'interdits');
    const g = profile.release_gates;
    line('Blocages', Object.entries(g).filter(([, v]) => v === 'block').map(([k]) => k).join(', '));
  }
  const f = fs.existsSync(FINDINGS_PATH()) ? readJson(FINDINGS_PATH()).findings || [] : [];
  line('Constats suivis', String(f.length));
  if (profile) {
    const r = runGate();
    line('Porte de livraison', r.blockers.length ? c.red(`BLOQUÉE (${r.blockers.length})`) : c.green(`ouverte (${r.warnings.length} avertissement(s))`));
  }
  const tools = SCANNERS.map((s) => (which(s.bin || s.name) ? c.green(s.name) : c.dim(s.name))).join('  ');
  line('Scanners', tools);

  log.title('Git');
  const git = which('git');
  if (git && fs.existsSync(path.join(ROOT, '.git'))) {
    const br = spawnSync(git, ['branch', '--show-current'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
    const dirty = spawnSync(git, ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean).length;
    line('Branche', `${br || '(détachée)'} — ${dirty ? c.yellow(`${dirty} fichier(s) modifié(s)`) : c.green('propre')}`);
  } else {
    line('Dépôt', c.dim('pas de dépôt Git ici'));
  }
  console.log('');
}

export function doctor() {
  let problems = 0;
  log.title('Environnement');
  const [maj, min] = process.versions.node.split('.').map(Number);
  if (maj >= 18) log.ok(`Node.js ${process.versions.node}`); else { log.err(`Node.js ${process.versions.node} : 18 minimum requis`); problems++; }
  if (maj < 22 || (maj === 22 && min < 20)) log.warn('Node.js 22.20+ requis seulement pour « npx skills » (installation globale des skills).');
  const rows = [
    ['git', 'Git', true], ['claude', 'Claude Code', false], ['codex', 'Codex CLI', false],
    ['copilot', 'GitHub Copilot CLI', false], ['opencode', 'OpenCode', false],
    ['uv', 'uv (Connect Tool, optionnel)', false], ['opencli', 'OpenCLI (Connect Tool, optionnel)', false],
  ];
  for (const [bin, label, required] of rows) {
    const v = version(bin);
    if (v) log.ok(`${label} : ${v}`);
    else if (required) { log.err(`${label} absent`); problems++; } else log.info(`${label} : non installé`);
  }
  log.title('Scanners de sécurité (facultatifs)');
  const docker = dockerAvailable();
  for (const s of SCANNERS) {
    const bin = s.bin || s.name;
    const v = version(bin, bin === 'gitleaks' ? ['version'] : ['--version']);
    if (v) log.ok(`${s.name} : ${v}`);
    else if (docker) log.ok(`${s.name} : non installé, utilisé via Docker (${s.image})`);
    else log.info(`${s.name} : non installé — voir security/TOOLS.md (ou démarre Docker)`);
  }
  log.title('Tests d\'intrusion (facultatifs, jamais lancés automatiquement)');
  for (const [bin, label] of [['strix', 'Strix'], ['docker', 'Docker (requis par Strix)']]) {
    const v = version(bin);
    if (v) log.ok(`${label} : ${v}`); else log.info(`${label} : non installé — voir security/TOOLS.md`);
  }
  log.title('Kit');
  const diff = diffOutputs();
  if (diff.length) { log.warn(`${diff.length} fichier(s) généré(s) à régénérer : node .kit/kit.mjs build`); problems++; } else log.ok('Fichiers générés synchronisés');
  try { const p = readProfile(); log.ok(`Profil sécurité ${p.profile} (${p.label})`); } catch (e) { log.err(e.message); problems++; }
  return problems;
}
