---
description: "Tester l'expérience de l'application comme le feraient ses utilisateurs - scanner d'expérience, parcours par profil, panel d'utilisateurs simulés et rapport priorisé."
argument-hint: "[adresse de l'app, tâche ou écran à tester]"
---
<!-- Fichier généré depuis .kit/commands/tester-experience.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `testeur-experience`.
1. Lis ou écris `ux/taches.json` (application, public, tâches principales, critères de réussite).
2. Lance `node .kit/kit.mjs ux` et confirme ou écarte chaque indice.
3. Joue les parcours par profil avec Playwright s'il est installé (sinon propose de l'ajouter et attends mon accord), puis le panel d'utilisateurs simulés.
4. Écris `ux/rapport-experience.md` : verdict, résultats par tâche et par profil, problèmes classés par gravité avec correction proposée, points forts, ce qui n'a pas été testé.

Ne modifie pas le code de l'application et n'installe rien sans mon accord.

Cible : $ARGUMENTS
