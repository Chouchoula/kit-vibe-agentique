---
description: "Créer ou mettre à jour le système de design du projet - jetons, thèmes clair et sombre, composants de base et fichier DESIGN.md lu par tous les agents."
argument-hint: "[nom du produit, secteur, ambiance souhaitée]"
---
<!-- Fichier généré depuis .kit/commands/design-system.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Applique la skill `design-system-tokens`.
1. Si une interface existe, extrais les valeurs réellement utilisées (couleurs, tailles, espacements, rayons, ombres) et repère les incohérences ; `/impeccable document` peut générer un premier `DESIGN.md` depuis le code.
2. Sinon, propose un système de départ adapté au produit ; `ui-ux-pro-max` peut en suggérer un (`python scripts/search.py "<produit> <secteur>" --design-system -p "<nom>"`), à adapter.
3. Fais valider la direction, puis écris les jetons (variables CSS / configuration Tailwind / thème React Native ou Flutter) et `DESIGN.md`.
4. Liste les composants à aligner sur le système, par priorité.

Contexte : $ARGUMENTS
