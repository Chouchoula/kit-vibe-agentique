# Security profiles L1 / L2 / L3

The profile sets how deep the checks asked of the agents go, and the rules of the release gate. It is stored in `security/security-profile.json`. It does not certify the app.

```bash
node .kit/kit.mjs security        # show or choose the level (interactive)
node .kit/kit.mjs security L2     # choose directly
node .kit/kit.mjs gate            # apply the release gate
```

| Profile | Target | For whom | Required checks (`required_checks`) |
|---|---|---|---|
| **L1** Essential | ASVS 5.0 level 1 | prototype, internal tool without real data | secrets, dependencies, basic SAST, basic authorisation, risk review |
| **L2** Hardened (recommended) | ASVS 5.0 level 2 | public app, accounts, personal data, transactions, geolocation | threat model, secrets, dependencies, SAST, API/authentication/authorisation, database, authorised passive DAST, report and retests |
| **L3** Critical | ASVS 5.0 level 3 | critical assets, very sensitive data, high-value transactions | all of L2 + formal architecture review, hardened supply chain (SBOM), authorised DAST, independent human review |

## Blocking rules

| Rule | L1 | L2 | L3 |
|---|---|---|---|
| Exposed secret (confirmed or potential) | blocks | blocks | blocks |
| Confirmed critical vulnerability | blocks | blocks | blocks |
| Confirmed high vulnerability | warns | blocks | blocks |
| Potential critical vulnerability (not confirmed) | warns | warns | blocks |
| Exception without approver or justification, or expired | blocks | blocks | blocks |

Findings come from `security/findings.json` (consolidated by the `security-report-auditor` agent) and from the SARIF reports in `security/reports/` (scanners). Scanner results are "potential" until confirmed, except secrets, which always block until checked.

## Where the gate applies
1. **Locally**: `node .kit/kit.mjs gate` (exit code 1 if blocked).
2. **In Claude Code**: the `.kit/hooks/guard.mjs` hook runs the gate before any `git push`, publication or deployment, and refuses the command if it is blocked.
3. **In CI**: the `.github/workflows/kit-security-gate.yml` workflow runs gitleaks, Semgrep and OSV-Scanner, then the gate, and fails the pull request.

## Active tests
Forbidden while `authorization.active_testing` is `false`. To allow them, fill in `environment`, `scope` (exact URLs), `approved_by` and `expires`. `node .kit/kit.mjs validate` refuses an incomplete or expired authorisation.

Example authorisation (staging, 30 days):

```json
"authorization": {
  "active_testing": true,
  "environment": "staging",
  "scope": ["https://staging.myapp.com", "code"],
  "approved_by": "Name of the person in charge",
  "expires": "2027-01-31"
}
```

- Every targeted host must be listed in `scope` (compared on the exact host name).
- `"code"` allows Strix to analyse the source code (`-t ./`, GitHub repository, OpenAPI specification or Postman collection).
- The hook refuses an environment whose name contains "prod": attack agents send real payloads and can change data.

## Three frameworks, three different scales
- **OWASP ASVS 5.0.0**: application verification requirements; levels 1 to 3 are verification levels, not certificates. A requirement that was not tested cannot be marked compliant.
- **OWASP SAMM 2.0**: maturity of the organisation's practices (5 functions, 15 practices, levels 0 to 3). Unrelated to the ASVS levels.
- **NIST SP 800-218 SSDF 1.1**: secure development practices (PO, PS, PW, RV). No certification level.

## Choosing
L2 by default for any public app. L3 must be justified by a risk analysis and come with a specialised human review. L1 suits a local prototype without real data for a while, to be reassessed before any opening.

> No automatic tool and no AI agent guarantees the absence of vulnerabilities.
