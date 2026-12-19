---
description: Tester le déclenchement des skills du kit sur des demandes réalistes et proposer des descriptions plus précises pour celles qui ne se déclenchent pas ou se confondent.
argument-hint: "[nom de skill pour ne tester qu'elle]"
---
<!-- Fichier généré depuis .kit/commands/tester-skills.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Applique la skill `evaluation-agents-skills` (section 1).
1. Lis `.kit/evals/declenchement.json` et la liste des skills disponibles (noms et descriptions uniquement).
2. Pour chaque demande (ou seulement celles de la skill indiquée), dis quelle skill tu choisirais en te fondant **uniquement** sur les descriptions, sans lire le contenu des skills.
3. Présente un tableau : demande, skill attendue, skill choisie, statut.
4. Pour chaque échec, propose une nouvelle description (diff) qui corrige le problème sans créer de confusion avec une autre skill.
5. Ne modifie les fichiers qu'après mon accord, puis lance `node .kit/kit.mjs build && node .kit/kit.mjs validate`.

Filtre : $ARGUMENTS
