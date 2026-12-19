---
description: "Implémenter une fonctionnalité de bout en bout avec l'orchestrateur, par petites étapes testées, revue indépendante et porte de sécurité."
argument-hint: "<fonctionnalité à implémenter>"
---
<!-- Fichier généré depuis .kit/commands/implementer.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `orchestrateur`.
1. Découvre le dépôt et l'état des tests avant toute modification.
2. Présente un plan court ; attends mon accord s'il touche à l'authentification, aux paiements, aux migrations ou à la suppression de données.
3. Implémente par étapes (`implementation-incrementale`), un test à chaque étape, en déléguant les lots indépendants aux agents spécialisés.
4. Fais relire par `reviewer-code`. Si un écran, un parcours ou l'app elle-même a été créé ou modifié, fais tester l'expérience par `testeur-experience`. Puis exécute `node .kit/kit.mjs gate`.
5. Rends un compte rendu factuel : fichiers modifiés, commandes et résultats exacts, ce qui n'a pas été vérifié.

Ne pousse, ne fusionne et ne déploie rien sans mon accord explicite.

Fonctionnalité : $ARGUMENTS
