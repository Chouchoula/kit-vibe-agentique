---
description: "Préparer une livraison - tests, revue, porte de sécurité, changelog et message de commit - sans pousser ni déployer."
argument-hint: "[version ou description de la livraison]"
---
<!-- Fichier généré depuis .kit/commands/livrer.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Applique les skills `git-livraison` et `documentation-technique`.
1. Vérifie `git status` et liste les changements.
2. Lance lint, vérification de types, tests et build ; rapporte les résultats exacts.
3. Lance `node .kit/kit.mjs ux` et, si l'interface a changé depuis le dernier test, fais tester l'expérience par l'agent `testeur-experience` ; signale tout problème de gravité 4.
4. Exécute `node .kit/kit.mjs gate`. Si la porte bloque, arrête-toi et explique pourquoi.
5. Mets à jour `CHANGELOG.md` et la documentation touchée.
6. Propose un message de commit conventionnel et, si demandé, la description de la pull request.

Ne fais **ni** `git push`, **ni** merge, **ni** déploiement sans mon accord explicite.

Livraison : $ARGUMENTS
