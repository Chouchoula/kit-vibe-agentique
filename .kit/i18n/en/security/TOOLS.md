# Security scanners

**Built-in payment scanner:** always run by `node .kit/kit.mjs scan` (rules PAY001 to PAY005, see the `paiements-agregateurs` skill). PAY001 (payment secret key in client code) and PAY002 (secret in a public variable) block the release; PAY003 to PAY005 are leads to confirm.

**Built-in email scanner:** also run by `node .kit/kit.mjs scan` (rules MAIL001 to MAIL005, see the `emails-transactionnels` skill). MAIL001 (sending key in client code) and MAIL002 (key in a public variable) block the release; MAIL003 to MAIL005 are leads to confirm.

**Built-in hardening scanner:** run by `node .kit/kit.mjs scan` (rules DUR001 to DUR021, see [docs/SECURITY-CHECKLIST.md](../docs/SECURITY-CHECKLIST.md) and the `/harden` command). Secret files exposed in a public folder (DUR008), a `.env` tracked by Git (DUR017) and secrets or `.env` files found in the Git history (DUR020, DUR021) count as secrets and block the release; the other rules are leads to confirm in review. Secret values are never copied into the report.

**Choosing scanners:** `node .kit/kit.mjs scan --only payments,emails,hardening,gitleaks,gitleaks-history,semgrep,osv-scanner,trivy` (the French names also work).

**Git history:** besides scanning the files (`--no-git`), the `gitleaks-history` scanner reads every commit of every branch (`--log-opts=--all`, secrets hidden). A secret found in the history must be **revoked and replaced**: removing it from the history is not enough, it may have been copied.

**Without installing anything:** if a scanner is missing but Docker is running, `node .kit/kit.mjs scan` starts its official image (project mounted read-only, gitleaks without network). `--docker` forces Docker, `--no-docker` forbids it. To pin a version: `KIT_IMAGE_GITLEAKS=zricethezav/gitleaks:<version>` (same for `KIT_IMAGE_SEMGREP`, `KIT_IMAGE_OSV_SCANNER`, `KIT_IMAGE_TRIVY`).

All of them are optional. The kit detects the installed ones (`node .kit/kit.mjs doctor`) and runs them with `node .kit/kit.mjs scan`. SARIF reports are written to `security/reports/` and read by the release gate.

| Tool | Role | Installation | Command run by the kit |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | secrets | `brew install gitleaks` · `winget install Gitleaks.Gitleaks` · GitHub binary | `gitleaks detect --no-git --source . --redact --report-format sarif …` |
| [Semgrep](https://semgrep.dev/) | multi-language SAST | `pipx install semgrep` · `brew install semgrep` | `semgrep scan --config auto --sarif …` |
| [OSV-Scanner](https://google.github.io/osv-scanner/) | dependency vulnerabilities | `brew install osv-scanner` · `go install github.com/google/osv-scanner/v2/cmd/osv-scanner@latest` · GitHub binary | `osv-scanner scan source -r . --format sarif …` |
| [Trivy](https://trivy.dev/) | dependencies, misconfigurations | `brew install trivy` · `winget install AquaSecurity.Trivy` | `trivy fs . --scanners vuln,misconfig --format sarif …` |
| [OWASP ZAP](https://www.zaproxy.org/) | DAST (deployed app) | Docker `zaproxy/zap-stable` | never automatic: only with an authorisation (see `SECURITY-LEVELS.md`) |
| [Strix](https://github.com/usestrix/strix) (Apache-2.0) | Penetration testing by AI agents (web, API, code) | `pipx install strix-agent` + Docker + a model API key (`STRIX_LLM`, `LLM_API_KEY`) | never automatic; locked by the hook: valid authorisation, targets in `scope`, `-n` and `--max-budget` required. Run it with `node .kit/kit.mjs strix -- <arguments>` (same checks in Claude Code, Codex and Copilot); import the results with `node .kit/kit.mjs strix-import`. `strix_runs/` and `.strix/` are ignored by Git |

On Windows without a package manager, download the binaries from the official GitHub pages and add their folder to the `PATH`.

## Precautions
- Semgrep `--config auto` downloads rules and sends anonymous metrics; use `--config p/default` or `--metrics off` depending on your policy.
- OSV-Scanner and Trivy download vulnerability databases on first run.
- Scanners produce false positives: a finding must be confirmed by analysis before it is fixed or marked `false_positive` in `security/findings.json`.
- No automatic-fix option (`--autofix`, `--fix`) during an audit: the kit's hook refuses them for read-only agents.
