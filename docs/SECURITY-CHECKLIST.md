# The 26 security points — who checks what

Command: `/harden` (Claude Code, Copilot, OpenCode) or ask the `auditeur-securite` agent to follow this list.
Automatic check: `node .kit/kit.mjs scan` then `node .kit/kit.mjs gate`. A scanner lead remains **to be confirmed** by review; a "review" point has no reliable automatic check and is verified by hand, with evidence.

| # | Point | Agent | Skill | Automatic check | Review and test that proves the protection |
|---|---|---|---|---|---|
| 1 | Real authentication | api-security-auditor | authentification-comptes, api-authentication-authorization | DUR003, DUR006, DUR013 | Proven solution, session checked on the server on every request; 401 test without a session |
| 2 | Hide API keys | secrets-auditor | secrets-and-credentials | gitleaks, PAY001-002, MAIL001-002, DUR008, DUR017, DUR018 | No secret key in client code or in a public variable (`NEXT_PUBLIC_`, `EXPO_PUBLIC_`, `VITE_`) |
| 3 | Secure the database | database-security-auditor | database-data-protection | DUR004 | Least-privilege roles, RLS or Firebase rules on, database not exposed to the Internet, tested backups |
| 4 | Enforce HTTPS | security-architect | secure-architecture | DUR011 (missing HSTS, http://) | HTTP → HTTPS redirect at the host, HSTS; test of the `Strict-Transport-Security` header |
| 5 | Hash passwords | api-security-auditor | authentification-comptes | DUR006 | Argon2id (or bcrypt cost ≥ 10 on a legacy system); test: the stored hash is not the password |
| 6 | Validate forms server-side | sast-auditor | securite-application | semgrep | Validation schema (zod, joi, pydantic…) on every route that receives data; test: invalid field → 400 |
| 7 | Protect against XSS | sast-auditor | securite-application | DUR005, semgrep | Framework escaping by default, no unsanitised raw HTML, CSP; test with `<script>` in a field |
| 8 | Log and monitor suspicious activity | auditeur-securite | observabilite, incident-response-secure-operations | DUR019 | Log of failed sign-ins, access refusals, invalid signatures, role changes; alert on bursts |
| 9 | Lock admin routes | api-security-auditor | authentification-comptes, api-authentication-authorization | DUR013 | Shared middleware on the whole admin prefix; 401 tests without a session and 403 without the role |
| 10 | Parameterized queries | sast-auditor | database-data-protection | DUR004, semgrep | No query built by concatenation or interpolation |
| 11 | Check environment variables | secrets-auditor | secrets-and-credentials, deploiement-exploitation | DUR015 | Complete `.env.example`, validation at start-up (the app refuses to start when a variable is missing) |
| 12 | Rate limiting | api-security-auditor | api-authentication-authorization | DUR012 | Limit per IP and per account on sign-in, codes, orders, uploads; test: 429 past the threshold |
| 13 | Restrict CORS | api-security-auditor | securite-application | DUR002 | List of allowed origins, never `*` with cookies; test: unknown origin refused |
| 14 | Security headers | sast-auditor | securite-par-technologie | DUR010 | CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors; header test on the API and pages |
| 15 | Secure session cookies | api-security-auditor | authentification-comptes | DUR003 | `HttpOnly; Secure; SameSite=Lax`, id renewed at sign-in; `Set-Cookie` header test |
| 16 | CSRF protection | api-security-auditor | securite-application | DUR014 | CSRF token or SameSite + JSON content-type check; test: third-party form refused |
| 17 | Expiring reset links | api-security-auditor | emails-transactionnels, authentification-comptes | MAIL003, MAIL004, MAIL005 | Random hashed token, single use, 15 to 60 min; tests: refused after use and after expiry |
| 18 | Limit file type and size | api-security-auditor | televersement-fichiers | DUR009, DUR007 | Size limit, type checked on content, private storage; 413 and 415 tests |
| 19 | Check prices and payments | api-security-auditor | paiements-agregateurs | PAY001 to PAY005 | Amount computed by the server, signed notification re-read at the aggregator, idempotency; tests |
| 20 | Turn off debug in production | security-architect | deploiement-exploitation | DUR001, DUR007 (source maps) | Generic error messages in production, no stack trace sent to the client |
| 21 | Update vulnerable dependencies | dependency-auditor | dependency-supply-chain | osv-scanner, trivy | Reachable vulnerabilities fixed, lockfile committed |
| 22 | Remove unused packages | dependency-auditor | dependency-supply-chain | DUR016 | Confirm each flagged package before removing it (dedicated tool: knip, depcheck) |
| 23 | Look for exposed files | secrets-auditor | secrets-and-credentials | DUR007, DUR008, trivy | Nothing sensitive in served folders (backups, `.git`, `.env`, source maps, keys) |
| 24 | Scan Git history | secrets-auditor | secrets-and-credentials | gitleaks-historique, DUR020, DUR021 | Every secret found is **revoked and replaced**; rewriting history is not enough |
| 25 | Full security audit | auditeur-securite | security-governance-risk | `scan` + `gate` | `/security-audit` at the profile's L1/L2/L3 level |
| 26 | Test the protections and report | security-report-auditor, security-remediator | security-audit-reporting, security-findings-remediation | `gate` | Dated report (findings, evidence, fixes, what remains) and tests that prove each protection; active testing only with authorisation (`dast-and-authorized-pentest`) |

## What this list does not guarantee
A run without findings means "nothing found in what was checked", not "secure app". The built-in scanners read patterns: they miss logic flaws (per-object access control, chained steps). For an app that handles money or sensitive data, add human review and, with written authorisation, a penetration test.
