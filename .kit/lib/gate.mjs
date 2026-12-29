// Porte de livraison sécurité : lit le profil, les constats consolidés et les rapports SARIF,
// puis décide si la livraison est bloquée. Utilisée par le CLI, le hook Claude Code et la CI.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, readJson, listFiles, rel, which, log, t, messageLang } from './util.mjs';
import { readProfile, checkProfile, levelLabel, FINDINGS_PATH, REPORTS_DIR } from './security.mjs';
import { writePaymentsSarif } from './paiements-scan.mjs';
import { writeEmailsSarif } from './emails-scan.mjs';
import { writeHardeningSarif } from './durcissement-scan.mjs';

export const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'];
export const STATUSES = ['confirmed', 'potential', 'false_positive', 'not_tested', 'fixed', 'accepted'];

const SECRET_TOOLS = /gitleaks|trufflehog|detect-secrets|secret/i;

function sarifSeverity(result, rule) {
  const score = Number(result?.properties?.['security-severity'] ?? rule?.properties?.['security-severity']);
  if (!Number.isNaN(score) && score > 0) {
    if (score >= 9) return 'critical';
    if (score >= 7) return 'high';
    if (score >= 4) return 'medium';
    return 'low';
  }
  const level = result.level || rule?.defaultConfiguration?.level || 'warning';
  return { error: 'high', warning: 'medium', note: 'low', none: 'info' }[level] || 'medium';
}

const VALIDATED_TOOLS = /^strix$/i;

/** Convertit un fichier SARIF en constats normalisés (statut « potential » : non confirmés). */
export function parseSarif(file) {
  const sarif = readJson(file);
  const out = [];
  for (const run of sarif.runs || []) {
    const tool = run.tool?.driver?.name || path.basename(file, '.sarif');
    const rules = new Map((run.tool?.driver?.rules || []).map((r) => [r.id, r]));
    const validated = VALIDATED_TOOLS.test(tool);
    for (const r of run.results || []) {
      // SARIF : seuls les résultats « fail » sont des constats (pass, open, review… = couverture).
      if (r.kind && r.kind !== 'fail') continue;
      const loc = r.locations?.[0]?.physicalLocation;
      const uri = loc?.artifactLocation?.uri || '?';
      const line = loc?.region?.startLine || 0;
      const rule = rules.get(r.ruleId);
      // Un outil peut déclarer qu'une règle porte sur un secret (properties.category = "secret").
      const isSecret = SECRET_TOOLS.test(tool) || r.properties?.category === 'secret' || rule?.properties?.category === 'secret';
      out.push({
        id: `sarif:${tool}:${r.ruleId}:${uri}:${line}`.toLowerCase(),
        title: (r.message?.text || r.ruleId || t('Constat', 'Finding')).slice(0, 160),
        severity: isSecret ? 'critical' : sarifSeverity(r, rules.get(r.ruleId)),
        // Strix ne publie que des failles prouvées par une preuve d'exploitation : « confirmed ».
        status: validated ? 'confirmed' : 'potential',
        category: isSecret ? 'secret' : validated ? 'pentest' : 'scanner',
        location: `${uri}:${line}`,
        source: `${tool} (${rel(file)})`,
      });
    }
  }
  return out;
}

export function loadFindings(root = ROOT) {
  const fpath = FINDINGS_PATH(root);
  const manual = fs.existsSync(fpath) ? (readJson(fpath).findings || []) : [];
  const overrides = new Map(manual.map((f) => [String(f.id).toLowerCase(), f]));
  const reportsDir = REPORTS_DIR(root);
  const scanned = [];
  for (const f of listFiles(reportsDir, '.sarif')) {
    try {
      scanned.push(...parseSarif(path.join(reportsDir, f)));
    } catch (e) {
      log.warn(t(`Rapport SARIF ignoré (${f}) : ${e.message}`, `SARIF report skipped (${f}): ${e.message}`));
    }
  }
  const merged = [...manual.map((f) => ({ ...f, source: f.source || 'security/findings.json' }))];
  for (const s of scanned) {
    const o = overrides.get(s.id);
    if (!o) merged.push(s);
  }
  return merged;
}

export function validException(ex, now = Date.now()) {
  if (!ex || typeof ex !== 'object') return t('exception absente', 'exception missing');
  if (!ex.approved_by) return t('approbateur humain absent', 'no human approver');
  if (!ex.justification) return t('justification absente', 'no justification');
  if (!ex.expires || Number.isNaN(Date.parse(ex.expires))) return t('date d\'expiration absente', 'no expiry date');
  if (Date.parse(ex.expires) < now) return t(`exception expirée le ${ex.expires}`, `exception expired on ${ex.expires}`);
  return null;
}

function ruleFor(f) {
  const sev = String(f.severity || '').toLowerCase();
  const isSecret = f.category === 'secret';
  const status = f.status;
  if (isSecret && (status === 'confirmed' || status === 'potential')) return 'secret_exposure';
  if (status === 'confirmed' && sev === 'critical') return 'critical_confirmed';
  if (status === 'confirmed' && sev === 'high') return 'high_confirmed';
  if (status === 'potential' && sev === 'critical') return 'potential_critical';
  return null;
}

/** Évalue les constats contre le profil. Retourne { blockers, warnings, notes, counts, profile }. */
export function evaluate({ profile, findings, now = Date.now() }) {
  const blockers = [];
  const warnings = [];
  const notes = [];
  const counts = {};
  const others = [];
  const gates = profile.release_gates || {};
  for (const f of findings) {
    const key = `${f.status}/${f.severity}`;
    counts[key] = (counts[key] || 0) + 1;
    if (f.status === 'fixed' || f.status === 'false_positive') continue;
    let status = f.status;
    if (status === 'accepted') {
      const problem = validException(f.exception, now);
      if (!problem) { notes.push(t(`${f.id} : exception active jusqu'au ${f.exception.expires} (approuvée par ${f.exception.approved_by})`, `${f.id}: exception active until ${f.exception.expires} (approved by ${f.exception.approved_by})`)); continue; }
      status = 'confirmed';
      blockers.push({ finding: f, rule: 'exception_invalide', reason: t(`exception refusée : ${problem}`, `exception refused: ${problem}`) });
      continue;
    }
    const rule = ruleFor({ ...f, status });
    if (!rule) { if (status === 'potential' || status === 'confirmed') others.push(f); continue; }
    const decision = gates[rule] || 'block';
    const entry = { finding: f, rule, reason: `${rule} → ${decision}` };
    if (decision === 'block') blockers.push(entry); else warnings.push(entry);
  }
  // Constats ouverts qui ne déclenchent aucune règle de la porte : signalés pour ne pas passer inaperçus.
  if (others.length) {
    const ids = others.slice(0, 3).map((f) => f.location || f.id).join(', ');
    notes.push({ fr: `${others.length} autre(s) constat(s) ouvert(s), non bloquant(s) à ce niveau, à examiner : ${ids}${others.length > 3 ? '…' : ''}`,
      en: `${others.length} other open finding(s), not blocking at this level, to examine: ${ids}${others.length > 3 ? '…' : ''}` });
  }
  return { blockers, warnings, notes, counts, profile, others };
}

export function runGate({ root = ROOT } = {}) {
  const profile = readProfile(root);
  const errors = checkProfile(profile);
  const findings = loadFindings(root);
  const result = evaluate({ profile, findings });
  if (errors.length) {
    for (const e of errors) result.blockers.push({ finding: { id: 'profil', title: e }, rule: 'profil_invalide', reason: e });
  }
  return result;
}

export function printGate(result, { lang } = {}) {
  const { blockers, warnings, notes, profile } = result;
  const L = lang || messageLang();
  const en = L === 'en';
  log.title(en ? `Security gate — profile ${profile.profile} (${levelLabel(profile.profile, 'en')})` : `Porte de sécurité — profil ${profile.profile} (${levelLabel(profile.profile, 'fr')})`);
  for (const n of notes) log.info(typeof n === 'string' ? n : n[en ? 'en' : 'fr']);
  for (const w of warnings) log.warn(`${w.finding.id} — ${w.finding.title} [${w.reason}] (${w.finding.source || ''})`);
  for (const b of blockers) log.err(`${b.finding.id} — ${b.finding.title} [${b.reason}] (${b.finding.source || ''})`);
  if (blockers.length) {
    log.err(en
      ? `Release BLOCKED: ${blockers.length} blocking finding(s). Fix them, mark them "false_positive" after checking, or document an approved exception in security/findings.json.`
      : `Livraison BLOQUÉE : ${blockers.length} constat(s) bloquant(s). Corriger, marquer « false_positive » après vérification, ou documenter une exception approuvée dans security/findings.json.`);
  } else {
    log.ok(en
      ? `No blocking finding (${warnings.length} warning(s)). The gate does not guarantee the absence of vulnerabilities.`
      : `Aucun constat bloquant (${warnings.length} avertissement(s)). La porte ne garantit pas l'absence de vulnérabilité.`);
  }
}

// Chaque scanner peut tourner sans installation, dans son image Docker officielle :
// le projet est monté en lecture seule, seul security/reports est accessible en écriture.
// Image remplaçable par une variable (ex. KIT_IMAGE_GITLEAKS=zricethezav/gitleaks:v8.24.0) pour épingler une version.
export const SCANNERS = [
  { name: 'gitleaks', out: 'gitleaks.sarif', image: 'zricethezav/gitleaks:latest', network: false,
    args: (o) => ['detect', '--no-git', '--source', '.', '--redact', '--report-format', 'sarif', '--report-path', o, '--exit-code', '0'] },
  // Historique Git (point 24) : gitleaks lit tous les commits, branches comprises ; secrets masqués dans le rapport.
  { name: 'gitleaks-historique', bin: 'gitleaks', out: 'gitleaks-historique.sarif', image: 'zricethezav/gitleaks:latest', network: false,
    when: (root) => fs.existsSync(path.join(root, '.git')),
    // Dans le conteneur, le dépôt monté appartient à un autre utilisateur : Git refuserait de le lire.
    env: { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'safe.directory', GIT_CONFIG_VALUE_0: '*' },
    args: (o) => ['detect', '--source', '.', '--log-opts=--all', '--redact', '--report-format', 'sarif', '--report-path', o, '--exit-code', '0'] },
  { name: 'semgrep', out: 'semgrep.sarif', image: 'semgrep/semgrep:latest', network: true, dockerCmd: ['semgrep'],
    args: (o) => ['scan', '--config', 'auto', '--sarif', '--output', o, '--quiet', '--exclude', 'security/reports'] },
  { name: 'osv-scanner', out: 'osv-scanner.sarif', image: 'ghcr.io/google/osv-scanner:latest', network: true,
    args: (o) => ['scan', 'source', '-r', '.', '--format', 'sarif', '--output', o] },
  { name: 'trivy', out: 'trivy.sarif', image: 'aquasec/trivy:latest', network: true,
    args: (o) => ['fs', '.', '--scanners', 'vuln,misconfig', '--format', 'sarif', '--output', o, '--quiet', '--skip-dirs', 'security/reports'] },
];

// Les identifiants internes des scanners sont en français ; en anglais, on affiche et on accepte aussi un nom anglais.
const SCANNER_EN = { paiements: 'payments', emails: 'emails', durcissement: 'hardening', 'gitleaks-historique': 'gitleaks-history' };
export const scannerLabel = (name) => (messageLang() === 'en' ? SCANNER_EN[name] || name : name);
export function scannerId(name) {
  const n = String(name).trim();
  return Object.keys(SCANNER_EN).find((k) => SCANNER_EN[k] === n) || n;
}

/** Docker est-il installé et son service démarré ? */
export function dockerAvailable() {
  const bin = which('docker');
  if (!bin) return null;
  const r = spawnSync(bin, ['info', '--format', '{{.ServerVersion}}'], { encoding: 'utf8', timeout: 15000 });
  return r.status === 0 ? bin : null;
}

/** Arguments « docker run » d'un scanner (exportés pour les tests). */
export function dockerRunArgs(s, root, reportsDir) {
  const image = process.env[`KIT_IMAGE_${s.name.toUpperCase().replace(/-/g, '_')}`] || s.image;
  const user = typeof process.getuid === 'function' ? ['--user', `${process.getuid()}:${process.getgid()}`] : [];
  const env = Object.entries(s.env || {}).flatMap(([k, v]) => ['-e', `${k}=${v}`]);
  return ['run', '--rm', ...user, ...env, ...(s.network ? [] : ['--network', 'none']),
    '-v', `${root}:/src:ro`, '-v', `${reportsDir}:/src/security/reports`, '-w', '/src',
    ...(s.dockerCmd ? ['--entrypoint', s.dockerCmd[0]] : []), image,
    ...s.args(`security/reports/${s.out}`)];
}

/** Lance les scanners installés et écrit leurs rapports SARIF dans security/reports. */
export function runScanners({ root = ROOT, only, docker = 'auto' } = {}) {
  const dir = REPORTS_DIR(root);
  fs.mkdirSync(dir, { recursive: true });
  const results = [];
  let dockerBin;
  only = only?.map(scannerId);
  // Scanner intégré, toujours disponible : contrôles des intégrations de paiement.
  if (!only || only.includes('paiements')) {
    const out = path.join(dir, 'kit-paiements.sarif');
    const n = writePaymentsSarif(root, out);
    results.push({ name: 'paiements', status: 'ok', via: 'kit', count: n });
  }
  if (!only || only.includes('emails')) {
    const out = path.join(dir, 'kit-emails.sarif');
    const n = writeEmailsSarif(root, out);
    results.push({ name: 'emails', status: 'ok', via: 'kit', count: n });
  }
  if (!only || only.includes('durcissement')) {
    const out = path.join(dir, 'kit-durcissement.sarif');
    const n = writeHardeningSarif(root, out);
    results.push({ name: 'durcissement', status: 'ok', via: 'kit', count: n });
  }
  for (const s of SCANNERS) {
    if (only && !only.includes(s.name)) continue;
    if (s.when && !s.when(root)) { results.push({ name: s.name, status: 'ignoré' }); continue; }
    const bin = docker === 'force' ? null : which(s.bin || s.name);
    const out = path.join(dir, s.out);
    let r;
    let via = 'local';
    if (bin) {
      log.info(t(`${s.name} : analyse en cours…`, `${scannerLabel(s.name)}: scanning…`));
      r = spawnSync(bin, s.args(out), { cwd: root, stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8', shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(bin) });
    } else {
      if (dockerBin === undefined) dockerBin = docker === 'never' ? null : dockerAvailable();
      if (!dockerBin) { results.push({ name: s.name, status: 'absent' }); continue; }
      via = 'docker';
      log.info(t(`${s.name} : analyse en cours (image Docker ${s.image})…`, `${scannerLabel(s.name)}: scanning (Docker image ${s.image})…`));
      r = spawnSync(dockerBin, dockerRunArgs(s, root, dir), { cwd: root, stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
    }
    const produced = fs.existsSync(out);
    results.push({ name: s.name, status: produced ? 'ok' : 'erreur', via, code: r.status, stderr: produced ? '' : (r.stderr || '').slice(-400) });
  }
  return results;
}


/**
 * Importe le dernier run Strix (strix_runs/<run>/) dans security/reports/strix.sarif
 * pour que la porte le lise. Refuse un run qui n'est pas « completed » sauf --partiel.
 */
export function importStrix({ root = ROOT, run, partial = false } = {}) {
  const base = path.join(root, 'strix_runs');
  if (!fs.existsSync(base)) return { ok: false, reason: t('aucun dossier strix_runs/ : lance Strix d\'abord', 'no strix_runs/ folder: run Strix first') };
  let dir = run ? path.resolve(root, run) : null;
  if (!dir) {
    const runs = fs.readdirSync(base).map((n) => path.join(base, n))
      .filter((d) => fs.existsSync(path.join(d, 'run.json')))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    dir = runs[0];
  }
  if (!dir || !fs.existsSync(path.join(dir, 'run.json'))) return { ok: false, reason: t('run Strix introuvable (run.json absent)', 'Strix run not found (no run.json)') };
  const info = readJson(path.join(dir, 'run.json'), {});
  const status = info.status || t('inconnu', 'unknown');
  const sarif = path.join(dir, 'findings.sarif');
  if (!fs.existsSync(sarif)) return { ok: false, reason: t(`findings.sarif absent dans ${rel(dir)}`, `findings.sarif missing in ${rel(dir)}`), status };
  if (status !== 'completed' && !partial) {
    return { ok: false, status, reason: t(`run « ${status} » et non « completed » (budget épuisé ou arrêt) : la couverture est incomplète. Relance avec un --max-budget plus élevé, ou importe avec --partiel en le signalant dans le rapport.`, `run is "${status}", not "completed" (budget used up or stopped): coverage is incomplete. Run again with a higher --max-budget, or import with --partial and say so in the report.`) };
  }
  const dest = path.join(root, 'security', 'reports', 'strix.sarif');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(sarif, dest);
  return { ok: true, status, dest: rel(dest), findings: parseSarif(dest).length, run: rel(dir) };
}
