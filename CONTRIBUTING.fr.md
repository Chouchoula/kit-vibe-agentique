# Contribuer

Merci de ton aide ! **Aucune expérience n'est nécessaire** : beaucoup de personnes ici ne sont pas développeurs de métier, et une faute corrigée ou un cas de test ajouté est une vraie contribution. Le français et l'anglais sont bienvenus (English version: [CONTRIBUTING.md](CONTRIBUTING.md)).

## Ta première contribution en 15 minutes
1. Choisis un ticket marqué [`good first issue`](https://github.com/Chouchoula/kit-vibe-agentique/labels/good%20first%20issue), ou une tâche de [docs/PREMIERES-CONTRIBUTIONS.md](docs/PREMIERES-CONTRIBUTIONS.md). Écris « je m'en occupe » en commentaire pour que personne d'autre ne commence la même chose.
2. Crée ta copie du dépôt (« Fork ») sur GitHub, puis :
   ```bash
   git clone https://github.com/<toi>/kit-vibe-agentique.git
   cd kit-vibe-agentique
   git switch -c ma-modification
   npm run check      # génération + validation + tests — Node.js 18 ou plus, rien à installer
   ```
3. Fais ta modification, relance `npm run check`, crée le commit, pousse et ouvre une pull request. Le modèle rappelle ce qu'il faut vérifier.

Bloqué ? Ouvre la pull request en **brouillon** (« draft ») et pose ta question dedans : c'est le moyen le plus rapide d'avoir de l'aide.

## Créer une skill, un agent ou une commande
Ne pars pas d'une page blanche :
```bash
node .kit/kit.mjs new skill cartes-hors-ligne       # squelette français + anglais
node .kit/kit.mjs new agent testeur-hors-ligne --categorie dev --acces read-only
node .kit/kit.mjs new commande hors-ligne --en offline
```
Chaque partie à écrire est marquée `À COMPLÉTER` / `TO COMPLETE`. `node .kit/kit.mjs validate` refuse la modification tant qu'il en reste une : aucun squelette vide ne peut être fusionné. Ensuite :
1. **Skill** : ajoute au moins deux cas de déclenchement dans `.kit/evals/declenchement.json` et autant dans `.kit/i18n/en/evals/declenchement.json` (des demandes réalistes qui doivent la charger).
2. **Rattache** la skill aux agents qui en ont besoin : même liste `skills:` dans `.kit/agents/<agent>.md` et `.kit/i18n/en/agents/<agent>.md`.
3. `node .kit/kit.mjs build`, puis `npm run check`.

## Où se trouvent les choses
| Tu veux… | Modifier | Puis |
|---|---|---|
| Changer ou ajouter un agent | `.kit/agents/<nom>.md` + `.kit/i18n/en/agents/<nom>.md` | `node .kit/kit.mjs build` |
| Changer ou ajouter une commande | `.kit/commands/<nom>.md` + `.kit/i18n/en/commands/<nom>.md` | `node .kit/kit.mjs build` |
| Changer ou ajouter une skill | `.agents/skills/<nom>/` + `.kit/i18n/en/skills/<nom>/` | `node .kit/kit.mjs build` |
| Ajouter ou corriger une règle de scanner | `.kit/lib/*-scan.mjs` | un exemple « mauvais » et un « bon » dans `tests/kit.test.mjs` |
| Changer la CLI, la porte ou le garde-fou | `.kit/lib/*.mjs`, `.kit/hooks/guard.mjs` | un test dans `tests/` |

Ne modifie jamais les fichiers générés (`.claude/agents`, `.claude/commands`, `.claude/skills`, `.codex/agents`, `.github/agents`, `.github/prompts`, `docs/INVENTORY.md`, `.claude-plugin/`) : l'intégration continue échoue s'ils ne sont pas synchronisés. Ne modifie jamais les skills tierces listées dans `.kit/vendor.json` (Impeccable, UI UX Pro Max, Strix, founder-skill…) : on les met à jour depuis leur source.

## Règles de qualité
- **Source française, traduction anglaise** : les instructions des agents et des skills sont écrites en français ; chaque agent, commande, fichier de skill et cas de déclenchement du kit a sa version anglaise dans `.kit/i18n/en/`, avec les mêmes réglages. Tu n'écris pas l'une des deux langues ? Dis-le dans la pull request : un mainteneur ou un autre contributeur traduira.
- **Skills** : `name` identique au dossier (minuscules, tirets) ; `description` de 40 à 1024 caractères qui dit *quoi* et *quand* (« À utiliser pour… ») ; moins de 500 lignes, le contenu long dans `references/` ; des règles concrètes et vérifiables ; les faits qui changent (prix, API, lois) portent leur date de vérification et leur source.
- **Agents** : `## Mission` et `## Livrable` (`## Deliverable` en anglais) obligatoires ; des instructions propres à l'agent ; dire ce qu'il ne fait jamais.
- **Règles de scanner** : chaque règle a un test qui la déclenche et un test qui prouve qu'elle se tait sur du code correct ; elle ne doit se déclencher ni sur le kit ni sur `examples/mini-boutique`. Un faux positif est un bug : signale-le avec le formulaire « Scanner ».
- **Sécurité** : ne jamais affaiblir un réglage par défaut (les portes secrets et critiques restent `block`, une exception exige un approbateur humain). Pas d'outil offensif ni de charge d'exploitation, pas de vrai secret, pas même un faux qui ressemble à une clé connue (le construire en morceaux dans les tests).
- **Code** : aucune dépendance d'exécution, compatible Node.js 18, fonctionne sous Windows, macOS et Linux (l'intégration continue teste les trois).

## Pull requests
1. Un seul sujet par pull request, une description claire et la façon dont tu as testé.
2. `npm run check` passe.
3. `CHANGELOG.md` mis à jour dans `[Non publié]` (en français ou en anglais).
4. Conventional Commits : `feat:`, `fix:`, `docs:`, `test:`, `security:`…

Un mainteneur répond sous une semaine. On relit la modification, pas la personne : les suggestions sont des propositions, tu peux ne pas être d'accord.

## Signaler une faille
Pas dans un ticket public : utilise le [signalement privé](https://github.com/Chouchoula/kit-vibe-agentique/security/advisories/new) (voir [SECURITY.md](SECURITY.md)).

## Code de conduite
En participant, tu acceptes le [code de conduite](CODE_OF_CONDUCT.md).
