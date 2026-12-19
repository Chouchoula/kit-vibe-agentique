// Profil de sécurité (L1/L2/L3) : lecture, écriture et valeurs par défaut.
import path from 'node:path';
import { ROOT, readJson, writeJson } from './util.mjs';

export const PROFILE_PATH = (root = ROOT) => path.join(root, 'security', 'security-profile.json');
export const FINDINGS_PATH = (root = ROOT) => path.join(root, 'security', 'findings.json');
export const REPORTS_DIR = (root = ROOT) => path.join(root, 'security', 'reports');

export const LEVELS = {
  L1: {
    label: 'Essentiel',
    labelEn: 'Essential',
    usage: 'Prototype ou outil interne sans données réelles',
    gates: { secret_exposure: 'block', critical_confirmed: 'block', high_confirmed: 'warn', potential_critical: 'warn' },
    required_checks: ['secrets', 'dependances', 'sast-de-base', 'authz-elementaire', 'revue-des-risques'],
  },
  L2: {
    label: 'Renforcé',
    labelEn: 'Hardened',
    usage: 'Application publique avec comptes, données personnelles ou transactions',
    gates: { secret_exposure: 'block', critical_confirmed: 'block', high_confirmed: 'block', potential_critical: 'warn' },
    required_checks: ['modele-de-menaces', 'secrets', 'dependances', 'sast', 'api-authentification-autorisation',
      'base-de-donnees', 'dast-passif-autorise', 'rapport-et-retests'],
  },
  L3: {
    label: 'Critique',
    labelEn: 'Critical',
    usage: 'Actifs critiques, données très sensibles, transactions à forte valeur',
    gates: { secret_exposure: 'block', critical_confirmed: 'block', high_confirmed: 'block', potential_critical: 'block' },
    required_checks: ['modele-de-menaces', 'revue-architecture-formelle', 'secrets', 'dependances',
      'chaine-approvisionnement-renforcee', 'sast', 'api-authentification-autorisation', 'base-de-donnees',
      'dast-autorise', 'revue-independante', 'rapport-et-retests'],
  },
};

export const GATE_VALUES = ['block', 'warn'];

function normalizeAuthorization(prev = {}) {
  const base = {
    active_testing: false,
    environment: '',
    scope: [],
    approved_by: '',
    expires: '',
    note: 'Tests actifs (DAST, fuzzing, intrusion) interdits tant que active_testing=false. Renseigner environnement (préproduction, jamais production), scope (hôtes exacts, et "code" pour autoriser l\'analyse Strix du code source), approved_by et expires.',
  };
  const merged = { ...base, ...(prev && typeof prev === 'object' ? prev : {}) };
  if (!Array.isArray(merged.scope)) merged.scope = []; // ancien format v3 (chaîne de caractères)
  merged.active_testing = merged.active_testing === true && merged.scope.length > 0;
  merged.note = base.note;
  return merged;
}

export function defaultProfile(level = 'L2', previous = {}) {
  const L = LEVELS[level];
  if (!L) throw new Error(`Niveau inconnu : ${level} (attendu L1, L2 ou L3)`);
  return {
    profile: level,
    label: L.label,
    usage: L.usage,
    frameworks: { asvs: '5.0.0', asvs_level: level, samm: '2.0', ssdf: '1.1' },
    authorization: normalizeAuthorization(previous.authorization),
    release_gates: { ...L.gates, exceptions_require_human_approval: true },
    required_checks: L.required_checks,
    updated_at: new Date().toISOString().slice(0, 10),
  };
}

export function readProfile(root = ROOT) {
  return readJson(PROFILE_PATH(root));
}

export function setLevel(level, root = ROOT) {
  const prev = readJson(PROFILE_PATH(root), {});
  const profile = defaultProfile(level, prev);
  writeJson(PROFILE_PATH(root), profile);
  return profile;
}

/** Retourne la liste des erreurs de structure d'un profil. */
export function checkProfile(p) {
  const errors = [];
  if (!p || typeof p !== 'object') return ['profil absent ou illisible'];
  if (!LEVELS[p.profile]) errors.push(`profile doit valoir L1, L2 ou L3 (trouvé : ${p.profile})`);
  const g = p.release_gates || {};
  for (const k of ['secret_exposure', 'critical_confirmed', 'high_confirmed', 'potential_critical']) {
    if (!GATE_VALUES.includes(g[k])) errors.push(`release_gates.${k} doit valoir block ou warn`);
  }
  if (g.secret_exposure !== 'block') errors.push('release_gates.secret_exposure doit rester à block');
  if (g.critical_confirmed !== 'block') errors.push('release_gates.critical_confirmed doit rester à block');
  if (g.exceptions_require_human_approval !== true) errors.push('release_gates.exceptions_require_human_approval doit rester à true');
  const a = p.authorization || {};
  if (typeof a.active_testing !== 'boolean') errors.push('authorization.active_testing doit être un booléen');
  if (a.active_testing === true) {
    if (!Array.isArray(a.scope) || a.scope.length === 0) errors.push('authorization.scope est obligatoire quand active_testing=true');
    if (!a.approved_by) errors.push('authorization.approved_by est obligatoire quand active_testing=true');
    if (!a.expires || Number.isNaN(Date.parse(a.expires))) errors.push('authorization.expires (date) est obligatoire quand active_testing=true');
    else if (Date.parse(a.expires) < Date.now()) errors.push('authorization.expires est dépassée : l\'autorisation de tests actifs a expiré');
  }
  return errors;
}
