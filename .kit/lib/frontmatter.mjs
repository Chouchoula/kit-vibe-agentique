// Analyse et écriture d'un en-tête YAML simple (sous-ensemble suffisant pour le kit).
// Valeurs prises en charge : chaînes, booléens, nombres, listes [a, b] ou listes "- item".
import { t } from './util.mjs';


function scalar(raw) {
  const v = raw.trim();
  if (v === '') return '';
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1).replace(/\\"/g, '"');
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner ? inner.split(',').map((s) => scalar(s)) : [];
  }
  return v;
}

export function parseFrontmatter(text) {
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) return { data: null, body: src };
  const end = src.indexOf('\n---', 4);
  if (end === -1) return { data: null, body: src };
  const block = src.slice(4, end);
  const after = src.slice(end + 4).replace(/^[^\n]*\n/, '');
  const data = {};
  let lastKey = null;
  let blockScalar = null; // clé d'un texte multiligne (| ou >)
  for (const line of block.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indented = /^\s/.test(line);
    if (indented && blockScalar) {
      data[blockScalar] = `${data[blockScalar]}${data[blockScalar] ? ' ' : ''}${line.trim()}`;
      continue;
    }
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && lastKey) {
      if (!Array.isArray(data[lastKey])) data[lastKey] = [];
      data[lastKey].push(scalar(item[1]));
      continue;
    }
    const sub = line.match(/^\s+([A-Za-z0-9_-]+):\s?(.*)$/);
    if (sub && lastKey) {
      // Objet imbriqué d'un niveau (ex. metadata: { version: … }).
      if (typeof data[lastKey] !== 'object' || Array.isArray(data[lastKey]) && data[lastKey].length) data[lastKey] = {};
      if (Array.isArray(data[lastKey])) data[lastKey] = {};
      data[lastKey][sub[1]] = scalar(sub[2]);
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_-]+):\s?(.*)$/);
    if (!m) throw new Error(t(`Ligne d'en-tête illisible : "${line}"`, `Unreadable header line: "${line}"`));
    lastKey = m[1];
    blockScalar = null;
    const raw = m[2].trim();
    if (/^[|>][+-]?$/.test(raw)) { data[lastKey] = ''; blockScalar = lastKey; continue; }
    data[lastKey] = raw === '' ? [] : scalar(m[2]);
  }
  for (const k of Object.keys(data)) {
    if (Array.isArray(data[k]) && data[k].length === 0 && !block.includes(`${k}: []`)) data[k] = '';
  }
  return { data, body: after };
}

function yamlValue(v) {
  if (Array.isArray(v)) return `[${v.map((x) => yamlValue(x)).join(', ')}]`;
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  const s = String(v);
  return /[:#\[\]{}&*!|>'"%@`,]|^\s|\s$|^-/.test(s) ? JSON.stringify(s) : s;
}

export function stringifyFrontmatter(data) {
  const lines = Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}: ${yamlValue(v)}`);
  return `---\n${lines.join('\n')}\n---\n`;
}
