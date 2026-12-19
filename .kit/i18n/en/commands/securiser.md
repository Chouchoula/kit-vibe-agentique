---
name: harden
description: Put the app through the 26 security points (authentication, secrets, database, HTTPS, passwords, forms, XSS, logs, admin, SQL, variables, limits, CORS, headers, cookies, CSRF, reset links, files, payments, debug, dependencies, unused packages, exposed files, Git history), then report the flaws, fix them after approval and add tests that prove the protections.
argument-hint: "[scope: folder, app, or empty for the whole repository]"
agent: auditeur-securite
---
Act as the `auditeur-securite` agent. Follow `docs/SECURITY-CHECKLIST.md` (the 26 points, with the agent and skill for each).

**Phase 1 — Findings (read-only)**
1. Read `security/security-profile.json`: level, active-testing authorisation (scope, environment, approved by, expiry).
2. `node .kit/kit.mjs doctor`, then `node .kit/kit.mjs scan`: built-in scanners `paiements`, `emails`, `durcissement` (rules DUR001 to DUR021, Git history included) and, if installed or if Docker is running, gitleaks (files and history), semgrep, osv-scanner, trivy. State clearly which scanners did not run.
3. For each point, have the listed agent verify read-only: a scanner lead is **to be confirmed** in the code; a point without an automatic check is verified by hand, with evidence (file and line).
4. Have `security-report-auditor` consolidate into `security/findings.json` and `security/reports/SECURISER-<date>.md`: a table of the 26 points with the status **compliant**, **to fix**, **not applicable** or **not verified** (and why), the evidence, the severity and the proposed fix.
5. Show the table and **stop**: ask which fixes to apply.

**Phase 2 — Fixes (after explicit approval)**
6. Have `security-remediator` fix one finding at a time, with a minimal root-cause fix.
7. For each fix, add a **test that proves the protection** (413 for an oversized file, 429 after too many attempts, 403 on an admin route, headers present, `HttpOnly; Secure; SameSite` cookie, amount recomputed by the server…) and run the project's test suite.
8. Run `node .kit/kit.mjs scan` then `node .kit/kit.mjs gate` again; update the report with before and after, and the list of what the user still has to do (revoke a secret, a setting at the host…).

**Forbidden**: no active testing (DAST, intrusion, Strix) without a valid authorisation in the profile; never display, copy or ask for a secret; do not push, deploy or rewrite Git history without approval; never write that the app is "secure", "certified" or "compliant": say what was verified and what was not.

Scope: $ARGUMENTS
