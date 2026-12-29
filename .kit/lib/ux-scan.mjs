// Scanner d'expérience intégré (`node .kit/kit.mjs ux`) : indices statiques sur l'expérience et les motifs
// trompeurs, dans le HTML et les composants (JSX, TSX, Vue, Svelte, Astro). Aucune dépendance.
// Ce sont des indices à confirmer en ouvrant le fichier : le scanner ne remplace ni un test de parcours
// ni de vrais utilisateurs (skills comportement-utilisateurs et tests-experience-automatiques).
import fs from 'node:fs';
import path from 'node:path';
import { t } from './util.mjs';

const EXT = /\.(html?|jsx|tsx|vue|svelte|astro|js|mjs|ts)$/i;
const MARKUP = /\.(html?|jsx|tsx|vue|svelte|astro)$/i;
const SKIP = /(^|[\\/])(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.expo|vendor|coverage|\.kit|\.agents|\.claude|\.codex|\.github|security|docs|strix_runs|ux|Pods|\.dart_tool|playwright-report|test-results)([\\/]|$)/;
const TEST = /(^|[\\/])(tests?|__tests__|spec|e2e|fixtures?|mocks?)([\\/]|$)|\.(test|spec)\.[a-z]+$/i;

export const RULES = [
  { id: 'UX001', gravite: 3, titre: 'Page sans balise viewport', aide: 'Sans <meta name="viewport" content="width=device-width, initial-scale=1">, la page s\'affiche en miniature sur téléphone.', titreEn: "Page without a viewport tag", aideEn: "Without <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">, the page shows as a miniature on phones." },
  { id: 'UX002', gravite: 4, titre: 'Zoom bloqué', aide: 'user-scalable=no ou maximum-scale=1 empêche les personnes malvoyantes d\'agrandir (WCAG 1.4.4). Retirer ces valeurs.', titreEn: "Zoom blocked", aideEn: "user-scalable=no or maximum-scale=1 stops people with low vision from zooming in (WCAG 1.4.4). Remove these values." },
  { id: 'UX003', gravite: 2, titre: 'Langue de la page non déclarée', aide: 'Ajouter lang="fr" (ou la langue réelle) sur <html> : les lecteurs d\'écran prononcent mal sinon.', titreEn: "Page language not declared", aideEn: "Add lang=\"en\" (or the real language) on <html>: otherwise screen readers mispronounce the text." },
  { id: 'UX004', gravite: 3, titre: 'Image sans texte alternatif', aide: 'Ajouter alt="description" (ou alt="" si l\'image est décorative).', titreEn: "Image without alternative text", aideEn: "Add alt=\"description\" (or alt=\"\" if the image is decorative)." },
  { id: 'UX005', gravite: 3, titre: 'Champ sans libellé', aide: 'Associer un <label for="…">, ou aria-label / aria-labelledby. Un placeholder ne suffit pas.', titreEn: "Field without a label", aideEn: "Link a <label for=\"…\">, or use aria-label / aria-labelledby. A placeholder is not enough." },
  { id: 'UX006', gravite: 2, titre: 'Formulaire long', aide: 'Plus de 8 champs dans un formulaire : supprimer ce qui n\'est pas indispensable, préremplir, ou découper (recherche de Baymard Institute).', titreEn: "Long form", aideEn: "More than 8 fields in one form: remove what is not essential, prefill, or split it (Baymard Institute research)." },
  { id: 'UX007', gravite: 2, titre: 'Demande de notification à l\'ouverture', aide: 'Demander la permission après une action de l\'utilisateur qui en montre l\'intérêt, pas au chargement.', titreEn: "Notification request on page load", aideEn: "Ask for permission after a user action that shows interest, not on load." },
  { id: 'UX008', gravite: 3, titre: 'Case marketing ou partage précochée', aide: 'Motif trompeur et consentement non valable (RGPD) : laisser la case décochée.', titreEn: "Marketing or sharing box pre-ticked", aideEn: "Dark pattern and invalid consent (GDPR): leave the box unticked." },
  { id: 'UX009', gravite: 2, titre: 'Urgence ou rareté écrite en dur', aide: 'Un « Plus que 3 ! » ou un compte à rebours doit venir de données réelles, sinon c\'est un motif trompeur.', titreEn: "Hard-coded urgency or scarcity", aideEn: "\"Only 3 left!\" or a countdown must come from real data, otherwise it is a dark pattern." },
  { id: 'UX010', gravite: 2, titre: 'Culpabilisation dans un refus', aide: 'Remplacer « Non merci, je n\'aime pas économiser » par un bouton neutre « Non merci ».', titreEn: "Guilt-tripping refusal", aideEn: "Replace \"No thanks, I don't like saving money\" with a neutral \"No thanks\" button." },
];
const BY_ID = Object.fromEntries(RULES.map((r) => [r.id, r]));

function walk(dir, root, out = []) {
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    const relp = path.relative(root, p);
    if (SKIP.test(relp)) continue;
    if (e.isDirectory()) walk(p, root, out);
    else if (EXT.test(e.name) && !TEST.test(relp)) out.push(p);
  }
  return out;
}
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

export function scanUx(root) {
  const constats = [];
  const add = (id, file, line, extrait) => constats.push({ regle: id, gravite: BY_ID[id].gravite, titre: t(BY_ID[id].titre, BY_ID[id].titreEn), fichier: file, ligne: line, extrait: (extrait || '').trim().slice(0, 120), aide: t(BY_ID[id].aide, BY_ID[id].aideEn) });
  for (const file of walk(root, root)) {
    let text;
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    if (text.length > 1_000_000) continue;
    const relp = path.relative(root, file).split(path.sep).join('/');
    const isHtml = /\.html?$/i.test(relp);
    const isMarkup = MARKUP.test(relp);

    if (isHtml && /<html[\s>]/i.test(text)) {
      if (!/<meta[^>]+name=["']viewport["']/i.test(text)) add('UX001', relp, 1, '<head>');
      const html = /<html\b[^>]*>/i.exec(text);
      if (html && !/\blang\s*=/i.test(html[0])) add('UX003', relp, lineOf(text, html.index), html[0]);
    }
    for (const m of text.matchAll(/<meta[^>]+name=["']viewport["'][^>]*>|viewport["']?\s*[:,]\s*["'][^"']*["']/gi)) {
      if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0+)?(?![\d.])/i.test(m[0])) add('UX002', relp, lineOf(text, m.index), m[0]);
    }
    if (isMarkup) {
      for (const m of text.matchAll(/<img\b[^>]*>/gi)) if (!/\balt\s*=/.test(m[0])) add('UX004', relp, lineOf(text, m.index), m[0]);
      const ids = new Set([...text.matchAll(/\b(?:for|htmlFor)\s*=\s*["'{]\s*["']?([\w:-]+)/g)].map((m) => m[1]));
      for (const m of text.matchAll(/<(input|select|textarea)\b[^>]*>/gi)) {
        const tag = m[0];
        if (/type\s*=\s*["'](hidden|submit|button|reset|image)["']/i.test(tag)) continue;
        if (/\baria-label(ledby)?\s*=|\btitle\s*=/.test(tag)) continue;
        const id = /\bid\s*=\s*["']([\w:-]+)["']/.exec(tag)?.[1];
        if (id && ids.has(id)) continue;
        const avant = text.slice(Math.max(0, m.index - 300), m.index);
        if (/<label\b(?![\s\S]*<\/label>)/i.test(avant)) continue; // champ à l'intérieur d'un <label>
        add('UX005', relp, lineOf(text, m.index), tag);
      }
      for (const f of text.matchAll(/<form\b[\s\S]*?<\/form>/gi)) {
        const champs = [...f[0].matchAll(/<(input|select|textarea)\b[^>]*>/gi)].filter((x) => !/type\s*=\s*["'](hidden|submit|button|reset|image)["']/i.test(x[0])).length;
        if (champs > 8) add('UX006', relp, lineOf(text, f.index), t(`${champs} champs`, `${champs} fields`));
      }
      for (const m of text.matchAll(/<input\b[^>]*type\s*=\s*["']checkbox["'][^>]*>/gi)) {
        if (!/\b(checked|defaultChecked)\b(?!\s*=\s*\{?\s*false)/.test(m[0])) continue;
        const autour = text.slice(Math.max(0, m.index - 200), m.index + m[0].length + 200);
        if (/newsletter|marketing|partenaire|partner|offres|promo|publicit|third.?part|tiers|partage/i.test(autour)) add('UX008', relp, lineOf(text, m.index), m[0]);
      }
    }
    // Demande de notification au chargement
    const lines = text.split('\n');
    lines.forEach((l, i) => {
      if (!/Notification\.requestPermission\s*\(|requestPermissionsAsync\s*\(|PushNotifications\.requestPermissions\s*\(|messaging\(\)\.requestPermission\s*\(|requestPermission\(\s*\{\s*alert/.test(l)) return;
      const avant = lines.slice(Math.max(0, i - 8), i + 1).join('\n');
      const auChargement = /useEffect\s*\(|componentDidMount|DOMContentLoaded|window\.onload|addEventListener\(\s*["']load|onMounted\s*\(|ngOnInit|^\s*(await\s+)?(Notification|messaging|PushNotifications)/m.test(avant);
      const surAction = /onClick|onPress|addEventListener\(\s*["']click|@click|on:click|handle[A-Z]\w*\s*=|function\s+(on|handle)[A-Z]/.test(avant);
      if (auChargement && !surAction) add('UX007', relp, i + 1, l);
    });
    for (const m of text.matchAll(/\b(plus que|il ne reste (plus )?que|seulement|only)\s+\d+\s+(article|place|exemplaire|en stock|left|in stock|restant)|\b\d+\s+(personnes?|people)\s+(regardent|consultent|are (viewing|looking))/gi)) {
      add('UX009', relp, lineOf(text, m.index), m[0]);
    }
    for (const m of text.matchAll(/non merci,?\s+je\s+(ne\s+veux\s+pas|n['’]aime\s+pas|préfère\s+(payer|rester|perdre|rater))|no thanks,?\s+i\s+(don['’]?t\s+(want|like)|prefer\s+(paying|to\s+pay|missing))/gi)) {
      add('UX010', relp, lineOf(text, m.index), m[0]);
    }
  }
  const vus = new Set();
  return constats.filter((c) => { const k = `${c.regle}:${c.fichier}:${c.ligne}`; if (vus.has(k)) return false; vus.add(k); return true; })
    .sort((a, b) => b.gravite - a.gravite || a.fichier.localeCompare(b.fichier) || a.ligne - b.ligne);
}

const NOMS_GRAVITE = { fr: { 4: 'bloquant', 3: 'majeur', 2: 'mineur', 1: 'cosmétique' }, en: { 4: 'blocking', 3: 'major', 2: 'minor', 1: 'cosmetic' } };

export function rapportUx(constats, { lang = 'fr' } = {}) {
  const en = lang === 'en';
  const G = NOMS_GRAVITE[en ? 'en' : 'fr'];
  const L = [en ? '# Experience scan' : '# Scanner d\'expérience', '',
    en ? `${constats.length} lead(s). Static leads to confirm by opening the file; they do not replace journey tests or real users.`
      : `${constats.length} indice(s). Indices statiques à confirmer en ouvrant le fichier ; ils ne remplacent ni les tests de parcours ni de vrais utilisateurs.`, ''];
  if (constats.length) {
    L.push(en ? '| severity | rule | where | finding | fix |' : '| gravité | règle | où | constat | correction |', '|---|---|---|---|---|');
    for (const c of constats) L.push(`| ${c.gravite} ${G[c.gravite]} | ${c.regle} | \`${c.fichier}:${c.ligne}\` | ${c.titre}${en ? ':' : ' :'} \`${c.extrait.replace(/\|/g, '\\|').replace(/`/g, "'")}\` | ${c.aide} |`);
  }
  return L.join('\n') + '\n';
}

export function ecrireRapportUx(root, { lang = 'fr' } = {}) {
  const constats = scanUx(root);
  const dir = path.join(root, 'ux');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'rapport-ux.md'), rapportUx(constats, { lang }));
  fs.writeFileSync(path.join(dir, 'ux-scan.json'), JSON.stringify({ outil: 'kit-ux', regles: RULES.map((r) => r.id), constats }, null, 2) + '\n');
  return constats;
}
