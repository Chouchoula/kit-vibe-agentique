---
name: implement
description: Implement a feature end to end with the orchestrator, in small tested steps, with an independent review and the security gate.
argument-hint: "<feature to implement>"
agent: orchestrateur
---
Act as the `orchestrateur` agent.
1. Discover the repository and the state of the tests before any change.
2. Present a short plan; wait for my agreement if it touches authentication, payments, migrations or data deletion.
3. Implement in steps (`implementation-incrementale`), one test per step, delegating independent batches to the specialised agents.
4. Have `reviewer-code` review it. If a screen, a journey or the app itself was created or changed, have `testeur-experience` test the experience. Then run `node .kit/kit.mjs gate`.
5. Give a factual report: files changed, exact commands and results, what was not verified.

Do not push, merge or deploy anything without my explicit agreement.

Feature: $ARGUMENTS
