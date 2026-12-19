---
name: test-experience
description: Test the app's experience the way its users would - experience scanner, journeys per profile, panel of simulated users and a prioritised report.
argument-hint: "[app address, task or screen to test]"
agent: testeur-experience
---
Act as the `testeur-experience` agent.
1. Read or write `ux/taches.json` (app, audience, main tasks, success criteria).
2. Run `node .kit/kit.mjs ux` and confirm or rule out each lead.
3. Play the journeys per profile with Playwright if it is installed (otherwise offer to add it and wait for my approval), then the panel of simulated users.
4. Write `ux/rapport-experience.md`: verdict, results per task and per profile, problems ranked by severity with a proposed fix, strengths, what was not tested.

Don't change the app's code and install nothing without my approval.

Target: $ARGUMENTS
