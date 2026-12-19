# Security audit of the mini shop — `/harden` (26 points)

Date: December 19, 2026. Scope: `examples/mini-boutique` (dependency-free Node server, aggregator simulator).
Method: `node .kit/kit.mjs scan` (built-in `paiements`, `emails`, `durcissement` scanners, Git history included), then read-only manual review of each point, fixes, tests that prove the protections, scanners run again.
Not run here: gitleaks, semgrep, osv-scanner and trivy (not installed, no Docker); no active testing (no authorisation in the profile, and pointless for a local example).
This report says what was checked; it does not certify the app as secure.

## Flaws found and fixed

| Id | Severity | Point | Finding (evidence) | Fix | Test that proves it |
|---|---|---|---|---|---|
| MB-01 | **High** | 19, 20, 11 | Without an `AGREGATEUR` variable, the server started **in production with the simulator** (`server/paiements/index.mjs`, fallback `|| 'simulateur'`). Its `POST /simulateur/<id>/approuver` route then let anyone approve a payment without paying. Found by review; no scanner could see it. | With `NODE_ENV=production`, `AGREGATEUR` is required and the simulator is refused at start-up. | `production : le simulateur de paiement est refusé, AGREGATEUR est obligatoire` |
| MB-02 | Medium | 12 | No rate limiting: a script could create orders endlessly (memory exhaustion, fake reserved stock). Lead **DUR012**. | Per-IP limiter: 10 orders per minute, 120 notifications per minute; 429 response with `Retry-After`. | `limite de requêtes : 429 au-delà du seuil…` |
| MB-03 | Medium | 8 | A payment notification with an invalid signature was refused **without a trace**: a fraud attempt went unnoticed. Review. | `alerte_signature_invalide` (with the IP) and `alerte_limite_depassee` events logged. | `signature de notification invalide : alerte journalisée` |
| MB-04 | Medium | 16 | `POST /api/commandes` accepted any content type: a hidden form on another site could create orders on the visitor's behalf. Review. | JSON required (415 otherwise): another site can no longer send this request without a CORS preflight, which the server does not allow. | `commande refusée si le corps n'est pas du JSON` |
| MB-05 | Low | 4, 14 | No HSTS; security headers sent only on static files, not on the API; no protection against framing (clickjacking). Lead **DUR011**. | `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy` on every response; CSP with `frame-ancestors 'none'`. | `en-têtes de sécurité sur l'API et sur les pages` |
| MB-06 | Low | 11, 2 | `AGREGATEUR` and `SECRET_NOTIFICATION` undocumented; no `.gitignore` for `.env`. Lead **DUR015**. | `.env.example` and `.gitignore` added. | `durcissement` scanner: 0 leads |

Before: 3 scanner leads + 3 flaws found by review. After: **0 leads**, 12 of 12 tests pass (`npm test`).

The point-by-point table (26 points with status and evidence) is in the French report, [AUDIT-SECURITE.md](AUDIT-SECURITE.md); statuses: 6 fixed, 9 compliant, 8 not applicable (no accounts, database, files or admin in the example), 1 not verified (#21, osv-scanner not installed), #25 and #26 done.

## Still to do before a real launch
- Replace the simulator with a real aggregator adapter, keys in environment variables (skill `paiements-agregateurs`).
- Store orders and processed events in a database (in memory today: lost on restart) and move the limiter to Redis if several instances run.
- Turn on the HTTPS redirect at the host and connect the log alerts to a monitoring tool.
- Run gitleaks, semgrep and osv-scanner (or Docker) to complement the built-in scanners.
