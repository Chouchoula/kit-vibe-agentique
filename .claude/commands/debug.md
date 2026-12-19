---
description: "Diagnostiquer un bug de façon systématique - reproduire, isoler, prouver la cause, corriger avec un test."
argument-hint: "<symptôme, message d'erreur ou comportement observé>"
---
<!-- Fichier généré depuis .kit/commands/debug.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Applique la skill `debug-systematique`.
1. Reproduis le problème et note la commande ou le parcours exact.
2. Formule des hypothèses classées, puis élimine-les une par une avec des preuves (journaux, tests, bissection Git).
3. Écris un test qui reproduit le bug avant de corriger.
4. Corrige la cause racine, relance les tests, explique la cause en termes simples.

Symptôme : $ARGUMENTS
