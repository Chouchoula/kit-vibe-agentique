---
name: security-findings-remediation
description: Fix confirmed vulnerabilities safely - prioritisation, root-cause fix, non-regression test, secret rotation, dependency upgrades, status tracking and exceptions approved by a human. Use after an audit, with the user's agreement.
---

# Remediating security findings

## Prerequisites
- The user's explicit agreement on the list of findings to fix.
- Findings read from `security/findings.json` with their evidence and retest.
- Existing tests run: starting state known.

## Order of work
1. Exposed secrets (human revocation in parallel).
2. Confirmed criticals.
3. Confirmed highs.
4. Mediums, then lows.
One finding at a time, one commit per finding: `security(orders): filter orders by owner (SEC-001)`.

## Typical fixes (root cause)
| Problem | Durable fix | Avoid |
|---|---|---|
| IDOR / BOLA | filter by owner or tenant + centralised policy | checking only in the interface |
| SQL injection | parameterised query, ORM without "unsafe" methods | manual escaping, character deny-list |
| XSS | contextual escaping, sanitising (DOMPurify), CSP | stripping angle brackets |
| Mass assignment | DTO with an allow-list of fields | removing one field ad hoc |
| Secret in the code | environment variable + manager + **revocation** | simply deleting the line |
| Vulnerable dependency | minimal fixed version, lockfile regenerated | ignoring the alert |
| No rate limiting | limiter on the route + failure tracking | artificial delay on the client |
| Weak JWT | enforced algorithm, short expiry, rotation | extending the lifetime |

## Procedure per finding
1. Write the test that demonstrates the vulnerability (it fails on the current code).
2. Apply the minimal fix to the cause.
3. Run the test, then the full suite, lint and types.
4. Run the relevant analysis tool again if available (`node .kit/kit.mjs scan`).
5. Update `security/findings.json`: `status: "fixed"`, commit reference, date, retest method.
6. Look for the same patterns elsewhere in the code (a root cause often affects several places).

## When it cannot be fixed right away
Propose an exception that **only a human** validates: approver, justification, compensating measures, expiry date. Set the status to `accepted` only after that validation.

## Verifying the fix
Before setting a finding to `fixed`, apply `references/verification-des-correctifs.md`: the invariant in one sentence, an inventory of every path concerned, five verification gates (applicability, closure, coverage, preserved behaviour, repository checks) and a "what the operator must do" section. For a Strix finding, the retest consists of running Strix again on the same target (valid authorisation required).

## Rules
Do not widen the scope (no opportunistic refactoring). Do not mark a finding `false_positive` or `accepted` on your own initiative. Do not push or deploy.
