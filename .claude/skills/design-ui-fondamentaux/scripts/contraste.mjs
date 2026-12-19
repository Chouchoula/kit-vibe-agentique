#!/usr/bin/env node
// Vérificateur de contraste WCAG 2.2 — sans dépendance (Node.js >= 18).
// Usage :
//   node contraste.mjs "#64748B" "#FFFFFF"          contraste d'une paire texte/fond
//   node contraste.mjs "#94A3B8" "#1E3A8A" --corriger  propose une couleur de texte conforme, de la même teinte
//   node contraste.mjs --json "#000" "#fff"          sortie JSON (pour un agent)
// Seuils AA : 4,5:1 texte normal · 3:1 grand texte (≥ 24 px, ou ≥ 18,66 px gras) et éléments d'interface.

export function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (m) return [1, 2, 3].map((i) => Math.min(255, Number(m[i])));
  throw new Error(`Couleur illisible : ${input} (formats acceptés : #rgb, #rrggbb, rgb(r, g, b))`);
}

const channel = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function luminance(rgb) {
  const [r, g, b] = rgb.map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(a, b) {
  const [l1, l2] = [luminance(parseColor(a)), luminance(parseColor(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function verdict(r) {
  return {
    ratio: Math.round(r * 100) / 100,
    texte_normal_AA: r >= 4.5,
    grand_texte_AA: r >= 3,
    interface_AA: r >= 3,
    texte_normal_AAA: r >= 7,
  };
}

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s, l];
}

function hslToHex(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

/** Ajuste la luminosité du texte (même teinte et saturation) jusqu'au seuil voulu. */
export function corriger(texte, fond, cible = 4.5) {
  // Part de la couleur d'origine et l'assombrit (fond clair) ou l'éclaircit (fond foncé)
  // par petits pas : la suggestion reste la plus proche possible de l'intention.
  const [h, s, l0] = rgbToHsl(parseColor(texte));
  const fondClair = luminance(parseColor(fond)) > 0.18;
  for (let i = 0; i <= 200; i++) {
    const l = fondClair ? l0 - i * 0.005 : l0 + i * 0.005;
    if (l < 0 || l > 1) break;
    const hex = hslToHex(h, s, l);
    if (ratio(hex, fond) >= cible) return hex;
  }
  return fondClair ? '#000000' : '#FFFFFF';
}

function main(argv) {
  const json = argv.includes('--json');
  const fix = argv.includes('--corriger');
  const [texte, fond] = argv.filter((a) => !a.startsWith('--'));
  if (!texte || !fond) {
    console.log('Usage : node contraste.mjs <couleur-texte> <couleur-fond> [--corriger] [--json]');
    return 2;
  }
  const v = verdict(ratio(texte, fond));
  const out = { texte, fond, ...v };
  if (fix && !v.texte_normal_AA) out.suggestion_texte_normal = corriger(texte, fond, 4.5);
  if (fix && !v.grand_texte_AA) out.suggestion_grand_texte = corriger(texte, fond, 3);
  if (json) { console.log(JSON.stringify(out)); return v.texte_normal_AA ? 0 : 1; }
  const ok = (b) => (b ? 'conforme' : 'NON conforme');
  console.log(`Contraste ${texte} sur ${fond} : ${v.ratio}:1`);
  console.log(`  Texte normal (4,5:1) : ${ok(v.texte_normal_AA)}`);
  console.log(`  Grand texte et éléments d'interface (3:1) : ${ok(v.grand_texte_AA)}`);
  console.log(`  Niveau renforcé AAA (7:1) : ${ok(v.texte_normal_AAA)}`);
  if (out.suggestion_texte_normal) console.log(`  Suggestion (même teinte) pour du texte normal : ${out.suggestion_texte_normal}`);
  if (out.suggestion_grand_texte) console.log(`  Suggestion pour du grand texte : ${out.suggestion_grand_texte}`);
  return v.texte_normal_AA ? 0 : 1;
}

import { fileURLToPath } from 'node:url';
import { realpathSync } from 'node:fs';
import path from 'node:path';
// Chemins réels des deux côtés : sous macOS, /tmp et /var passent par des liens symboliques.
const estLance = (() => { try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (estLance) {
  process.exitCode = main(process.argv.slice(2));
}
