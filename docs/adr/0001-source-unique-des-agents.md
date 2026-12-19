# 0001 — Source unique des agents et génération des formats

Date : 2026-12-18 · Statut : accepté

## Contexte
La v3 maintenait chaque agent à la main en trois formats (Claude Code, Codex, Copilot), soit 57 fichiers. Les 10 agents sécurité avaient fini par partager le même texte et aucun format ne restreignait les outils.

## Options envisagées
1. Continuer à maintenir trois copies à la main.
2. Choisir un seul outil et abandonner les autres.
3. Une source unique en Markdown + un générateur sans dépendance.

## Décision
Option 3 : `.kit/agents/*.md` est la seule source ; `node .kit/kit.mjs build` génère les trois formats, ajoute les règles communes et traduit `access: read-only` en restrictions natives de chaque outil. La CI refuse tout écart entre source et fichiers générés.

## Conséquences
- Positif : cohérence garantie, restrictions réelles, ajout d'un nouvel outil = un nouveau moteur de rendu.
- Négatif : les contributeurs doivent lancer `build` ; un fichier généré modifié à la main est écrasé.
- Suivi : réévaluer si un format commun aux outils est standardisé.
