---
description: "Peaufiner une interface existante (espacements, hiérarchie, typographie, états, finitions, mouvement) sans changer ses fonctionnalités."
argument-hint: "<écran, page ou composant à peaufiner>"
---
<!-- Fichier généré depuis .kit/commands/polir.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `designer-ui`.
1. Lis `DESIGN.md` et le code de l'élément ; regarde son rendu aux tailles 375, 768 et 1 440 px si possible.
2. Liste les défauts visibles (hiérarchie, espacement, typographie, couleur, états manquants, finitions) en t'aidant de `design-critique-audit` et, si disponible, de `/impeccable polish`.
3. Corrige-les par petites modifications, en n'utilisant que les jetons du projet, sans toucher à la logique métier.
4. Vérifie le rendu, lance lint et tests, puis résume avant/après.

Élément : $ARGUMENTS
