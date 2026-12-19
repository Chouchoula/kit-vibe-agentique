---
name: tests-qualite
description: Design and write useful tests (unit, integration, end-to-end), pick the right level, make tests deterministic and report exact results. Use for any behaviour check or bug fix.
---

# Tests and quality

## Goal
Prove the behaviour and prevent regressions. A test that cannot fail proves nothing.

## Pragmatic pyramid
| Level | For what | Example tools |
|---|---|---|
| Unit | pure logic, calculations, validation | Vitest, Jest, pytest, JUnit, PHPUnit |
| Integration | database, API, message queue | Supertest, Testcontainers, pytest + test database |
| End-to-end | 3 to 10 critical journeys | Playwright, Cypress, Detox, Maestro |
| Static | types, lint, formatting | TypeScript, ESLint, Ruff, mypy |

## Case matrix
For each behaviour: nominal case, limits (0, 1, maximum, empty, Unicode, time zones, rounding), errors (invalid input, service unavailable, timeout), **authorisation** (anonymous, another user, insufficient role), concurrency and replay (double click, webhook received twice).

## Writing rules
- One test = one behaviour, an explicit name: `refuses to cancel another customer's order`.
- Arrange / Act / Assert structure.
- Test the observable behaviour, not the internal implementation.
- Determinism: simulated clock, fixed random seeds, no real external network calls, data isolated per test.
- Mocks only at the boundaries (external providers), not on the code under test.
- For a bug: write the test that reproduces the failure **before** the fix.

## Check that the tests protect
Break the logic on purpose (invert a condition) and check that at least one test fails, then undo the change.

## Report
- Exact command run.
- Real result: number of tests, passes, failures, skipped, duration.
- Flaky tests observed.
- What was not tested and why.

## Forbidden
Disabling, deleting or weakening a failing test without agreement; announcing "all tests pass" without running them.
