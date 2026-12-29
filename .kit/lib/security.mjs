// Profil de sécurité (L1/L2/L3) : lecture, écriture et valeurs par défaut.
import path from 'node:path';
import { ROOT, readJson, writeJson, t, messageLang } from './util.mjs';

export const PROFILE_PATH = (root = ROOT) => path.join(root, 'security', 'security-profile.json');
export const FINDINGS_PATH = (root = ROOT) => path.join(root, 'security', 'findings.json');
export const REPORTS_DIR = (root = ROOT) => path.join(root, 'security', 'reports');

export const LEVELS = {
  L1: {
    label: 'Essentiel',
    labelEn: 'Essential',
    usage: 'Prototype ou outil interne sans données réelles',
    usageEn: 'Prototype or internal tool without real data',
    gates: { secret_exposure: 'block', critical_confirmed: 'block', high_confirmed: 'warn', potential_critical: 'warn' },
    required_checks: ['secrets', 'dependances', 'sast-de-base', 'authz-elementaire', 'revue-des-risques'],
  },
  L2: {
    label: 'Renforcé',
    labelEn: 'Hardened',
    usage: 'Application publique avec comptes, données personnelles ou transactions',
    usageEn: 'Public app with accounts, personal data or transactions',
    gates: { secret_exposure: 'block', critical_confirmed: 'block', high_confirmed: 'block', potential_critical: 'warn' },
    required_checks: ['modele-de-menaces', 'secrets', 'dependances', 'sast', 'api-authentification-autorisation',
      'base-de-donnees', 'dast-passif-autorise', 'rapport-et-retests'],
  },
  L3: {
    label: 'Critique',
    labelEn: 'Critical',
    usage: 'Actifs critiques, données très sensibles, transactions à forte valeur',
    usageEn: 'Critical assets, very sensitive data, high-value transactions',
    gates: { secret_exposure: 'block', critical_confirmed: 'block', high_confirmed: 'block', potential_critical: 'block' },
    required_checks: ['modele-de-menaces', 'revue-architecture-formelle', 'secrets', 'dependances',
      'chaine-approvisionnement-renforcee', 'sast', 'api-authentification-autorisation', 'base-de-donnees',
      'dast-autorise', 'revue-independante', 'rapport-et-retests'],
  },
};

export const GATE_VALUES = ['block', 'warn'];

/** Nom et usage d'un niveau dans la langue des messages. */
export const levelLabel = (level, lang = messageLang()) => (lang === 'en' ? LEVELS[level]?.labelEn : LEVELS[level]?.label) || level;
export const levelUsage = (level, lang = messageLang()) => (lang === 'en' ? LEVELS[level]?.usageEn : LEVELS[level]?.usage) || '';

const NOTE_EN = 'Active tests (DAST, fuzzing, intrusion) are forbidden while active_testing=false. Fill in environment (staging, never production), scope (exact hosts, and "code" to allow Strix to analyse the source code), approved_by and expires.';

function normalizeAuthorization(prev = {}, lang = 'fr') {
  const base = {
    active_testing: false,
    environment: '',
    scope: [],
    approved_by: '',
    expires: '',
    note: lang === 'en' ? NOTE_EN : 'Tests actifs (DAST, fuzzing, intrusion) interdits tant que active_testing=false. Renseigner environnement (préproduction, jamais production), scope (hôtes exacts, et "code" pour autoriser l\'analyse Strix du code source), approved_by et expires.',
  };
  const merged = { ...base, ...(prev && typeof prev === 'object' ? prev : {}) };
  if (!Array.isArray(merged.scope)) merged.scope = []; // ancien format v3 (chaîne de caractères)
  merged.active_testing = merged.active_testing === true && merged.scope.length > 0;
  merged.note = base.note;
  return merged;
}

export function defaultProfile(level = 'L2', previous = {}, lang = 'fr') {
  const L = LEVELS[level];
  if (!L) throw new Error(t(`Niveau inconnu : ${level} (attendu L1, L2 ou L3)`, `Unknown level: ${level} (expected L1, L2 or L3)`));
  return {
    profile: level,
    label: levelLabel(level, lang),
    usage: levelUsage(level, lang),
    frameworks: { asvs: '5.0.0', asvs_level: level, samm: '2.0', ssdf: '1.1' },
    authorization: normalizeAuthorization(previous.authorization, lang),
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
  const profile = defaultProfile(level, prev, messageLang(root));
  writeJson(PROFILE_PATH(root), profile);
  return profile;
}

/** Retourne la liste des erreurs de structure d'un profil. */
export function checkProfile(p) {
  const errors = [];
  if (!p || typeof p !== 'object') return [t('profil absent ou illisible', 'profile missing or unreadable')];
  if (!LEVELS[p.profile]) errors.push(t(`profile doit valoir L1, L2 ou L3 (trouvé : ${p.profile})`, `profile must be L1, L2 or L3 (found: ${p.profile})`));
  const g = p.release_gates || {};
  for (const k of ['secret_exposure', 'critical_confirmed', 'high_confirmed', 'potential_critical']) {
    if (!GATE_VALUES.includes(g[k])) errors.push(t(`release_gates.${k} doit valoir block ou warn`, `release_gates.${k} must be block or warn`));
  }
  if (g.secret_exposure !== 'block') errors.push(t('release_gates.secret_exposure doit rester à block', 'release_gates.secret_exposure must stay at block'));
  if (g.critical_confirmed !== 'block') errors.push(t('release_gates.critical_confirmed doit rester à block', 'release_gates.critical_confirmed must stay at block'));
  if (g.exceptions_require_human_approval !== true) errors.push(t('release_gates.exceptions_require_human_approval doit rester à true', 'release_gates.exceptions_require_human_approval must stay at true'));
  const a = p.authorization || {};
  if (typeof a.active_testing !== 'boolean') errors.push(t('authorization.active_testing doit être un booléen', 'authorization.active_testing must be a boolean'));
  if (a.active_testing === true) {
    if (!Array.isArray(a.scope) || a.scope.length === 0) errors.push(t('authorization.scope est obligatoire quand active_testing=true', 'authorization.scope is required when active_testing=true'));
    if (!a.approved_by) errors.push(t('authorization.approved_by est obligatoire quand active_testing=true', 'authorization.approved_by is required when active_testing=true'));
    if (!a.expires || Number.isNaN(Date.parse(a.expires))) errors.push(t('authorization.expires (date) est obligatoire quand active_testing=true', 'authorization.expires (date) is required when active_testing=true'));
    else if (Date.parse(a.expires) < Date.now()) errors.push(t('authorization.expires est dépassée : l\'autorisation de tests actifs a expiré', 'authorization.expires is past: the authorisation for active tests has expired'));
  }
  return errors;
}
