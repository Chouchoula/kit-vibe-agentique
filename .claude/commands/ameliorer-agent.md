---
description: "Faire une revue critique d'un agent ou d'une skill du kit « du point de vue de l'agent » et proposer des améliorations concrètes - description, format de sortie, outils, vérification."
argument-hint: "<nom de l'agent ou de la skill>"
---
<!-- Fichier généré depuis .kit/commands/ameliorer-agent.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Applique les skills `evaluation-agents-skills` (section 2) et `prompt-context-engineering`.
1. Trouve la source : `.kit/agents/<nom>.md` pour un agent, `.agents/skills/<nom>/SKILL.md` pour une skill (les skills tierces listées dans `.kit/vendor.json` ne se modifient pas : propose plutôt une note dans un agent ou une skill du kit).
2. Lis-la comme si tu étais l'agent, avec uniquement ce qu'il recevra. Évalue : clarté de la mission, consignes contradictoires, critère d'arrêt (format de sortie), moyens de vérification, outils adaptés au rôle, description qui dit quand l'utiliser et quoi lui transmettre, valeur ajoutée réelle.
3. Rends un tableau ✅ / ⚠️ / ❌ avec la correction proposée pour chaque point, puis le diff complet proposé.
4. Applique seulement après mon accord, puis `node .kit/kit.mjs build && node .kit/kit.mjs validate`.

Cible : $ARGUMENTS
