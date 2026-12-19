---
name: debug
description: Diagnose a bug systematically - reproduce, isolate, prove the cause, fix it with a test.
argument-hint: "<symptom, error message or observed behaviour>"
---
Apply the `debug-systematique` skill.
1. Reproduce the problem and note the exact command or steps.
2. Form ranked hypotheses, then eliminate them one by one with evidence (logs, tests, Git bisection).
3. Write a test that reproduces the bug before fixing it.
4. Fix the root cause, run the tests again, explain the cause in simple terms.

Symptom: $ARGUMENTS
