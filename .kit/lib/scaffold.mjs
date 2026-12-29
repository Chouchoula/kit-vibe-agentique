// « kit new » : crée le squelette d'une skill, d'un agent ou d'une commande, en français et, dans le dépôt
// du kit, en anglais. Les parties à écrire portent le repère À COMPLÉTER : « kit validate » refuse tant
// qu'il en reste, pour qu'aucun squelette vide ne parte dans une pull request.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, t } from './util.mjs';
import { PATHS, I18N_DIR, NAME_RE, CATEGORIES, ACCESS, isKitRepo, getLang } from './build.mjs';

export const MARQUEUR = 'À COMPLÉTER';
export const MARKER_RE = /À COMPLÉTER|TO COMPLETE/;

const skillFr = (n) => `---
name: ${n}
description: ${MARQUEUR} - ce que fait la skill, en une phrase précise (40 à 1024 caractères). À utiliser quand ${MARQUEUR} (les demandes qui doivent la déclencher).
---

# ${MARQUEUR} : titre

## Le principe
${MARQUEUR} : l'idée centrale en deux ou trois phrases. Pourquoi c'est important pour l'utilisateur de l'application.

## Les règles
1. ${MARQUEUR} : règle concrète et vérifiable (« faire X », pas « penser à X »).
2. ${MARQUEUR}
3. ${MARQUEUR}

## Méthode
1. ${MARQUEUR} : première étape.
2. ${MARQUEUR}
3. ${MARQUEUR}

## Exemples
${MARQUEUR} : un exemple court, ou un lien vers references/exemples.md pour le code long.

## Vérifier
- ${MARQUEUR} : comment prouver que c'est fait (test, commande, contrôle du scanner).

## Limites
- ${MARQUEUR} : ce que la skill ne couvre pas, ce qui doit être vérifié dans une documentation à jour.

## Sources
- ${MARQUEUR} : sources consultées, avec la date de vérification.
`;
const skillEn = (n) => `---
name: ${n}
description: TO COMPLETE - what the skill does, in one precise sentence (40 to 1024 characters). Use when TO COMPLETE (the requests that should trigger it).
---

# TO COMPLETE: title

## The principle
TO COMPLETE: the core idea in two or three sentences. Why it matters to the app's users.

## The rules
1. TO COMPLETE: concrete, checkable rule ("do X", not "think about X").
2. TO COMPLETE
3. TO COMPLETE

## Method
1. TO COMPLETE: first step.
2. TO COMPLETE
3. TO COMPLETE

## Examples
TO COMPLETE: a short example, or a link to references/exemples.md for long code.

## Verify
- TO COMPLETE: how to prove it is done (test, command, scanner check).

## Limits
- TO COMPLETE: what the skill does not cover, what must be checked in current documentation.

## Sources
- TO COMPLETE: sources consulted, with the date checked.
`;
const agentFr = (n, cat, acc) => `---
name: ${n}
description: ${MARQUEUR} - rôle de l'agent. À utiliser pour ${MARQUEUR}. En le lançant, précise ${MARQUEUR}.
category: ${cat}
access: ${acc}
skills: []
---

## Mission
${MARQUEUR} : ce que l'agent apporte, en une ou deux phrases.

## Avant d'agir
1. ${MARQUEUR} : ce qu'il lit ou vérifie d'abord.
2. ${MARQUEUR}

## Méthode
1. ${MARQUEUR}
2. ${MARQUEUR}
3. ${MARQUEUR}

## Livrable
${MARQUEUR} : ce qu'il rend, dans quel format, avec quelles preuves.

## Limites
- ${MARQUEUR} : ce qu'il ne fait jamais (pousser, déployer, afficher un secret…).
`;
const agentEn = (n, cat, acc) => `---
name: ${n}
description: TO COMPLETE - the agent's role. Use to TO COMPLETE. When launching it, give TO COMPLETE.
category: ${cat}
access: ${acc}
skills: []
---

## Mission
TO COMPLETE: what the agent brings, in one or two sentences.

## Before acting
1. TO COMPLETE: what it reads or checks first.
2. TO COMPLETE

## Method
1. TO COMPLETE
2. TO COMPLETE
3. TO COMPLETE

## Deliverable
TO COMPLETE: what it returns, in which format, with which evidence.

## Limits
- TO COMPLETE: what it never does (push, deploy, display a secret…).
`;
const cmdFr = (n) => `---
name: ${n}
description: ${MARQUEUR} - ce que fait la commande, en une phrase.
argument-hint: "[${MARQUEUR}]"
---
${MARQUEUR} : les étapes, dans l'ordre, et l'agent à utiliser.

Demande : $ARGUMENTS
`;
const cmdEn = (enName) => `---
name: ${enName}
description: TO COMPLETE - what the command does, in one sentence.
argument-hint: "[TO COMPLETE]"
---
TO COMPLETE: the steps, in order, and the agent to use.

Request: $ARGUMENTS
`;

function ecrire(fichier, contenu, crees) {
  if (fs.existsSync(fichier)) throw new Error(t(`existe déjà : ${path.relative(ROOT, fichier)}`, `already exists: ${path.relative(ROOT, fichier)}`));
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, contenu);
  crees.push(path.relative(ROOT, fichier).split(path.sep).join('/'));
}

/** Crée les fichiers et renvoie la liste des chemins créés. */
export function scaffold(type, nom, opts = {}) {
  if (!nom || !NAME_RE.test(nom) || nom.length > 64) throw new Error(t('nom invalide : minuscules, chiffres et tirets (ex. « cartes-hors-ligne »)', 'invalid name: lowercase letters, digits and hyphens (e.g. "offline-maps")'));
  const kit = isKitRepo();
  const lang = getLang();
  const crees = [];
  if (type === 'skill') {
    ecrire(path.join(PATHS.skillsSrc, nom, 'SKILL.md'), lang === 'en' && !kit ? skillEn(nom) : skillFr(nom), crees);
    if (kit) ecrire(path.join(I18N_DIR, 'en', 'skills', nom, 'SKILL.md'), skillEn(nom), crees);
  } else if (type === 'agent') {
    const cat = opts.categorie || 'dev';
    const acc = opts.acces || 'read-only';
    if (!CATEGORIES.includes(cat)) throw new Error(t(`catégorie : ${CATEGORIES.join(', ')}`, `category: ${CATEGORIES.join(', ')}`));
    if (!ACCESS.includes(acc)) throw new Error(t(`accès : ${ACCESS.join(', ')}`, `access: ${ACCESS.join(', ')}`));
    ecrire(path.join(PATHS.agentsSrc, `${nom}.md`), lang === 'en' && !kit ? agentEn(nom, cat, acc) : agentFr(nom, cat, acc), crees);
    if (kit) ecrire(path.join(I18N_DIR, 'en', 'agents', `${nom}.md`), agentEn(nom, cat, acc), crees);
  } else if (type === 'commande' || type === 'command') {
    const enName = opts.en || nom;
    if (!NAME_RE.test(enName)) throw new Error(t('nom anglais invalide', 'invalid English name'));
    ecrire(path.join(PATHS.commandsSrc, `${nom}.md`), lang === 'en' && !kit ? cmdEn(nom) : cmdFr(nom), crees);
    if (kit) ecrire(path.join(I18N_DIR, 'en', 'commands', `${nom}.md`), cmdEn(enName), crees);
  } else {
    throw new Error(t('type : skill, agent ou commande', 'type: skill, agent or command'));
  }
  return crees;
}

/** Fichiers source qui contiennent encore le repère À COMPLÉTER / TO COMPLETE. */
export function fichiersIncomplets(vendored = new Set()) {
  const dirs = [path.join(ROOT, '.kit', 'agents'), path.join(ROOT, '.kit', 'commands'), path.join(I18N_DIR, 'en')];
  if (fs.existsSync(PATHS.skillsSrc)) for (const d of fs.readdirSync(PATHS.skillsSrc)) if (!vendored.has(d)) dirs.push(path.join(PATHS.skillsSrc, d));
  const out = [];
  const visiter = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) visiter(f);
      else if (e.name.endsWith('.md') && MARKER_RE.test(fs.readFileSync(f, 'utf8'))) out.push(path.relative(ROOT, f).split(path.sep).join('/'));
    }
  };
  dirs.forEach(visiter);
  return [...new Set(out)];
}
