---
name: prompt-context-engineering
description: Concevoir ou améliorer des agents, sous-agents, skills, prompts système, AGENTS.md, CLAUDE.md et briefs de délégation - descriptions qui déclenchent au bon moment, format de sortie, rapport d'obstacles, outils limités, chargement progressif, scripts comme outils, gestion du contexte. À utiliser quand on demande « crée un agent », « écris une skill », « améliore ce prompt » ou « pourquoi l'agent se trompe ».
---

# Concevoir des agents et des skills efficaces

## Principes de départ
- **Ne pas tout transformer en agent.** Un agent autonome se justifie si la tâche est ambiguë et complexe, si elle vaut son coût (beaucoup de tokens), si ses capacités critiques sont maîtrisées et si ses erreurs sont faciles et peu coûteuses à détecter. Sinon, un enchaînement d'étapes fixe est plus fiable et moins cher.
- **Rester simple.** Un agent = un modèle qui utilise des outils en boucle dans un environnement, guidé par un prompt système. Itérer d'abord sur ces trois éléments (environnement, outils, prompt) ; optimiser ensuite.
- **Se mettre à la place de l'agent.** Il ne sait que ce qui est dans son contexte. Relire le prompt et les descriptions d'outils en se demandant : avec seulement ces informations, saurais-je quoi faire, comment le vérifier et quand m'arrêter ?
- **Prévoir une vérification.** Sans signal de retour (tests, linter, validateur, capture d'écran, porte de sécurité), un agent n'a aucune raison de converger vers la bonne réponse.
- **Mesurer.** Garder quelques cas d'essai réels et vérifier qu'un changement améliore vraiment le résultat.

## Écrire un sous-agent (`.kit/agents/<nom>.md` dans ce kit)
1. **Description** : elle est lue par l'agent principal pour décider *quand* lancer le sous-agent **et** pour rédiger son message de lancement. Elle dit donc quoi, quand, et **ce qu'il faut lui transmettre** (« En le lançant, indique les fichiers à relire »).
2. **Consigne propre** : un sous-agent n'est utile que s'il fait quelque chose que l'agent principal ne ferait pas aussi bien : regard neuf (revue), consignes spécifiques (ton de rédaction, système de design, règles de sécurité), exploration isolée qui encombrerait le contexte. « Tu es un expert Python » n'apporte rien.
3. **Format de sortie** : la meilleure amélioration possible. Sections fixes (résumé, résultats, verdict…) : l'agent sait qu'il a fini quand tout est rempli, et le retour est exploitable.
4. **Rapport d'obstacles** : section obligatoire pour les contournements, options de commande particulières, problèmes d'environnement et de dépendances ; sinon l'agent principal devra les redécouvrir. (Ajoutée automatiquement à tous les agents du kit par `build`.)
5. **Outils limités** : recherche = lecture seule ; relecture = lecture + commandes, sans écriture ; seuls les agents qui doivent modifier le code reçoivent l'écriture (`access` dans ce kit).

### Quand ne pas créer de sous-agent
- Étapes dépendantes les unes des autres (reproduire → déboguer → corriger) : l'information se perd à chaque relais.
- Lancer des tests et résumer « ça échoue » : la sortie complète est nécessaire pour corriger.
- Rôle sans consigne particulière.

## Écrire une skill (`.agents/skills/<nom>/SKILL.md`)
- **En-tête** sur la première ligne : `name` identique au dossier (minuscules, tirets), `description` qui dit **quoi** et **quand**, avec les **phrases que les utilisateurs disent réellement** (« rends ça plus beau », « pourquoi c'est lent »). L'association demande → skill est sémantique : sans recouvrement de sens, pas de déclenchement.
- **Descriptions distinctes** entre skills voisines, sinon la mauvaise skill est choisie.
- **Chargement progressif** : seuls nom et description sont toujours chargés ; le corps est lu au déclenchement ; les fichiers `references/` seulement quand le corps y renvoie. Corps < 500 lignes ; détails dans `references/`.
- **Scripts comme outils** : quand un agent réécrit sans cesse le même code (vérifier un contraste, convertir un format), l'enregistrer dans `scripts/` et l'appeler. Plus fiable, plus rapide, testable. Exemple du kit : `design-ui-fondamentaux/scripts/contraste.mjs`.
- **Dépendances** : signaler dans la description ou le corps ce qu'il faut installer (Python 3, Node…) ; scripts exécutables (`chmod +x`), chemins avec `/` même sous Windows.
- **Traiter une skill comme un logiciel** : version, tests de déclenchement (`.kit/evals/declenchement.json`), revue des changements.
- **Améliorer en continu** : quand une même correction revient dans plusieurs sessions, l'écrire dans la skill concernée plutôt que de la répéter.

## Gestion du contexte
- Charger la skill pertinente plutôt que recopier son contenu ; donner des chemins et extraits ciblés.
- Sur une longue session : résumer l'état (décisions, fichiers modifiés, prochaine étape) avant de continuer.
- Séparer les faits vérifiés des hypothèses.
- Les descriptions d'outils et de skills font partie du prompt : les soigner autant que le prompt principal.

## Diagnostiquer un agent qui se trompe
1. Relire sa trajectoire (messages, appels d'outils) et demander au modèle : « Pourquoi as-tu pris cette décision ici ? Qu'est-ce qui t'aurait aidé à mieux décider ? »
2. Faire relire le prompt par le modèle : « Quelles consignes sont ambiguës ou contradictoires ? »
3. Corriger une chose à la fois et revérifier sur les mêmes cas.

## Valider dans ce kit
`node .kit/kit.mjs build && node .kit/kit.mjs validate`, puis la commande `/tester-skills` pour les déclenchements et `/ameliorer-agent <nom>` pour une revue critique.
