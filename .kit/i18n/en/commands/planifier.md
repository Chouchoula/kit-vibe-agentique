---
name: plan
description: Turn an idea into a testable specification, then into a broken-down implementation plan, without writing code.
argument-hint: "<feature or need>"
---
Apply the `cadrage-produit` skill, then `planification-implementation` (and `architecture-logicielle` if the change is structural).

Deliver, without changing any file:
1. The restated need, the scope included and excluded.
2. The user stories and acceptance criteria (Given/When/Then).
3. The blocking questions (only one at a time if a business rule is missing).
4. The plan as deliverable steps, each with the files concerned, tests to write, risk and responsible agent.
5. The security points to check according to `security/security-profile.json`.

Need: $ARGUMENTS
