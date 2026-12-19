---
name: improve-agent
description: Critically review an agent or skill of the kit "from the agent's point of view" and propose concrete improvements - description, output format, tools, verification.
argument-hint: "<agent or skill name>"
---
Apply the skills `evaluation-agents-skills` (section 2) and `prompt-context-engineering`.
1. Find the source: `.kit/i18n/en/agents/<name>.md` for an agent, `.agents/skills/<name>/SKILL.md` for a skill (third-party skills listed in `.kit/vendor.json` are not modified: propose a note in one of the kit's agents or skills instead).
2. Read it as if you were the agent, with only what it will receive. Evaluate: clarity of the mission, contradictory instructions, stopping criterion (output format), means of verification, tools suited to the role, a description that says when to use it and what to pass to it, real added value.
3. Return a ✅ / ⚠️ / ❌ table with the proposed fix for each point, then the full proposed diff.
4. Apply only after my agreement, then `node .kit/kit.mjs build && node .kit/kit.mjs validate`.

Target: $ARGUMENTS
