---
description: "Relecture indépendante des changements en cours (diff Git) par l'agent reviewer-code, en lecture seule."
argument-hint: "[branche de référence, par défaut main]"
---
<!-- Fichier généré depuis .kit/commands/revue.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `reviewer-code`, en lecture seule.
Périmètre : `git diff` et `git diff --staged`, ou `git diff <référence>...HEAD` si une branche de référence est donnée.
Classe chaque remarque en **Bloquant**, **Important** ou **Suggestion**, avec fichier, ligne, scénario d'échec et correction proposée. Termine par un verdict.

Référence : $ARGUMENTS
