---
name: secrets-and-credentials
description: Detect, handle and prevent the exposure of secrets (API keys, tokens, passwords, private keys, connection strings) in code, Git history, CI, front-end bundles and mobile apps, without ever displaying their values. Use during an audit, before a commit or after a leak.
---

# Secrets and credentials

## Absolute rule
Never display, copy, log or test a secret. Cite only: file, line, type, redacted fingerprint (`AKIA****`, `sk_live_****`).

## Detection
| Method | Command |
|---|---|
| Working tree | `node .kit/kit.mjs scan --only gitleaks` (redacted SARIF report) |
| Git history (with agreement) | `gitleaks detect --source . --redact --report-format sarif --report-path security/reports/gitleaks-history.sarif --exit-code 0` |
| Suspicious tracked files | `git ls-files \| grep -Ei '(\.env|\.pem|\.key|\.p12|id_rsa|credentials|secret)'` |
| Alternatives | `trufflehog filesystem .` · `detect-secrets scan` |

Areas to inspect: `.env*`, configuration files, CI (`.github/workflows`), `docker-compose.yml`, Dockerfiles (`ENV`, `ARG`), scripts, notebooks, test fixtures, front-end and mobile code, documentation.

## Public or private keys?
| Public by design (to be restricted) | Private (must never be on the client) |
|---|---|
| Supabase `anon` key (with RLS) | Supabase `service_role` key |
| Stripe publishable key `pk_` | Stripe secret key `sk_` |
| Firebase web configuration (with rules and restrictions) | Firebase/GCP service account |
| Google Maps key restricted by domain/app | GitHub, AWS, OpenAI, SMTP tokens |

## Responding to a leak (mandatory order)
1. **Revoke and regenerate** the secret with the provider (human action).
2. Replace it in the code with an environment variable or a secret manager.
3. Check the provider's access logs over the exposure period.
4. Purge the history (`git filter-repo`) only if needed and coordinated with the team; revocation remains mandatory in every case.
5. Add prevention.

Removing the secret from the code is **never enough**: it remains in the history, forks, caches and bundles already published.

## Prevention
- `.gitignore`: `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`.
- `.env.example` with the variable names and dummy values.
- Pre-commit hook (`gitleaks protect --staged`) and a CI scan (workflow `kit-security-gate.yml`).
- Secrets injected by CI or a manager (GitHub Secrets, Vault, Doppler, the cloud's manager).
- Regular rotation, minimal scope and rights for each token.
- To connect a service with an agent, use a flow that stores the secret in the system keychain (for example the Connect Tool skill), never in the conversation.

## Status in the release gate
Any `secret` finding with status `confirmed` or `potential` blocks the release until it is fixed or classified `false_positive` after human verification.
