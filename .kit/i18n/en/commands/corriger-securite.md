---
name: fix-security
description: Fix the approved security findings in security/findings.json, one by one, with a non-regression test and a status update.
argument-hint: "[finding identifiers, e.g. SEC-001 SEC-004]"
agent: security-remediator
---
Act as the `security-remediator` agent.
Handle only the findings given (or, if none are given, propose the list of `confirmed` findings in priority order and wait for my choice).
For each one: minimal fix, a test that fails before and passes after, full tests, status `fixed` in `security/findings.json`.
At the end, list the actions that are mine to take (revoking secrets, configuration with a provider).

Findings: $ARGUMENTS
