# Sources d'apprentissage utilisées pour améliorer les agents et les skills

Ces contenus ont été lus (transcriptions de vidéos YouTube, leçons écrites de Claude Academy) le 18 décembre 2026. Leurs conseils ont été **reformulés** dans les skills et agents du kit ; aucun texte n'est reproduit. Les transcriptions YouTube marquées « automatique » proviennent de sous-titres générés, qui peuvent contenir des erreurs de noms.

## Conception d'agents et de skills
| Source | Type | Ce qui a été intégré | Où |
|---|---|---|---|
| [Designing effective subagents](https://academy.claude.com/courses/introduction-to-subagents/designing-effective-subagents) — Claude Academy | leçon | format de sortie qui fixe le point d'arrêt, section « Obstacles rencontrés », descriptions qui guident le message de lancement, outils limités au rôle | pied de chaque agent (`build`), descriptions des agents, `prompt-context-engineering` |
| [Using subagents effectively](https://academy.claude.com/courses/introduction-to-subagents/using-subagents-effectively) — Claude Academy | leçon | règle « le travail intermédiaire compte-t-il ? », anti-modèles (chaînes dépendantes, agent qui lance seulement les tests, persona « expert ») | `orchestrateur`, `qa-test`, `prompt-context-engineering` |
| [Creating your first skill](https://academy.claude.com/courses/introduction-to-agent-skills/creating-your-first-skill) et [Troubleshooting skills](https://academy.claude.com/courses/introduction-to-agent-skills/troubleshooting-skills) — Claude Academy | leçons | déclenchement par la description, phrases réelles des utilisateurs, descriptions distinctes, dépendances, scripts exécutables, chemins avec `/` | `prompt-context-engineering`, `evaluation-agents-skills`, validateur |
| [Don't Build Agents, Build Skills Instead](https://www.youtube.com/watch?v=CEvIs9y1uog) — Barry Zhang & Mahesh Murag, Anthropic (AI Engineer) | vidéo, sous-titres automatiques | skills = dossiers avec scripts comme outils, chargement progressif, tester et versionner les skills comme du logiciel, amélioration continue | script `contraste.mjs`, `references/`, `.kit/evals/`, `evaluation-agents-skills` |
| [How We Build Effective Agents](https://www.youtube.com/watch?v=D7_ipDqhtwk) — Barry Zhang, Anthropic (AI Engineer) | vidéo, sous-titres automatiques | ne pas faire un agent pour tout (complexité, valeur, capacités critiques, coût de l'erreur), rester simple, se mettre à la place de l'agent | `orchestrateur`, `prompt-context-engineering`, `/ameliorer-agent` |
| [Tips for building AI agents](https://www.youtube.com/watch?v=LP5OCa20Zpg) — Anthropic | vidéo, sous-titres manuels | descriptions d'outils soignées comme un prompt, boucle de vérification (tests), mesurer les résultats | `prompt-context-engineering`, `evaluation-agents-skills` |

## Design d'interface
| Source | Type | Ce qui a été intégré | Où |
|---|---|---|---|
| [Refactoring UI — CSS Day 2019](https://www.youtube.com/watch?v=7Z9rrryIOC4) — Steve Schoger | vidéo, sous-titres manuels | texte sur photo, palette contrainte, pas de gris sur fond coloré, rotation de teinte, champs, icônes atténuées, ombres en deux couches et échelle d'élévation, tableaux, libellés superflus, gris teintés, choix de police | `design-ui-fondamentaux/references/recettes-visuelles.md` |
| [Refactoring UI: WSS](https://www.youtube.com/watch?v=ZJj7uNdzPpM) — Steve Schoger | vidéo, sous-titres automatiques | défilement détourné, onglets, colonne de libellés dans les comparatifs, icônes dans un cercle, tableaux sur mobile | `recettes-visuelles.md`, `design-critique-audit` |
| [Mobile App UI's in 8 minutes](https://www.youtube.com/watch?v=Gfsd8NNuD9g) — Kole Jain | vidéo, sous-titres automatiques | une tâche par écran, une direction par section, cartes non imbriquées, feuilles du bas, gestes, deux types d'états vides | `design-mobile-app` |
| [Every UI/UX Concept Explained in Under 10 Minutes](https://www.youtube.com/watch?v=EcbgbKtOELY) — Kole Jain | vidéo, sous-titres automatiques | signifiants, grands titres resserrés, nombre de tailles, couleurs sémantiques, mode sombre, ombres, taille d'icône, états des boutons, micro-interactions, dégradés sur image | `recettes-visuelles.md`, `design-ux-utilisabilite` |
| [The Laws of UX — 19 principles](https://www.youtube.com/watch?v=fYs2Mdyasuc) — Joseph Todaro, d'après Jon Yablonski | vidéo, sous-titres automatiques | lois complémentaires (esthétique-utilisabilité, isolement, Zeigarnik, Tesler, Postel, Pareto, Gestalt…) | `design-ux-utilisabilite` |
| [How to Design a Great Bottom Mobile Navigation Bar](https://www.youtube.com/watch?v=wLJ40GV2XEc) — uxpeak | vidéo, sous-titres automatiques | 3–5 onglets, contenu à exclure, libellés selon le public, état actif à deux changements, indicateur d'accueil, icônes familières | `design-mobile-app` |

## Strix (usestrix/strix, Apache-2.0, commit 352d8da, lu le 2026-12-18)
| Source | Ce qui a été lu | Ce qui en a été tiré | Où dans le kit |
|---|---|---|---|
| `skills/*/SKILL.md` (9 skills publiques) | intégralement | intégrées sans modification ; commandes vérifiées (`-n`, `--max-budget`, artefacts `strix_runs/`, codes de sortie, `run.json`) | `.agents/skills/*strix*`, `web-app-penetration-testing`, `api-security-testing`, `owasp-top-10-testing`, `application-security-testing`, `find-security-vulnerabilities-in-code` |
| `strix/skills/analysis/counterevidence.md`, `severity_calibration.md` | intégralement | trois états de clôture, ce qui écarte ou n'écarte pas un candidat, grille de gravité, liste de contrôle élevé/critique — reformulés | `security-audit-reporting/references/calibration-et-cloture.md` |
| `strix/skills/analysis/fix_verification.md` | structure et principes | ordre de jugement, inventaire de couverture, cinq portes, section exploitant — reformulés | `security-findings-remediation/references/verification-des-correctifs.md` |
| `technologies/supabase.md`, `firebase.md`, `frameworks/nestjs.md`, `nextjs.md` | surfaces et défauts de configuration | transformés en listes de contrôle défensives, sans technique d'attaque | `securite-par-technologie` |
| `strix/report/sarif.py` | format SARIF produit | gravité 0–10, résultats de couverture (`kind` ≠ `fail`) ignorés par la porte | `.kit/lib/gate.mjs` (`strix-import`) |

Non intégré volontairement : les modules d'attaque internes (`strix/skills/vulnerabilities`, charges utiles et techniques d'exploitation).

## Livres et chaînes recommandés pour aller plus loin
Voir [DESIGN-RESSOURCES.md](DESIGN-RESSOURCES.md).
