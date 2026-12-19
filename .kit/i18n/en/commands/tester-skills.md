---
name: test-skills
description: Test how the kit's skills trigger on realistic requests and propose more precise descriptions for those that do not trigger or get confused with others.
argument-hint: "[skill name to test only that one]"
---
Apply the `evaluation-agents-skills` skill (section 1).
1. Read `.kit/i18n/en/evals/declenchement.json` and the list of available skills (names and descriptions only).
2. For each request (or only those for the given skill), say which skill you would choose based **only** on the descriptions, without reading the skills' content.
3. Present a table: request, expected skill, chosen skill, status.
4. For each failure, propose a new description (diff) that fixes the problem without creating confusion with another skill.
5. Change the files only after my agreement, then run `node .kit/kit.mjs build && node .kit/kit.mjs validate`.

Filter: $ARGUMENTS
