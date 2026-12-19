---
name: security-audit-reporting
description: Write the security audit report and the findings tracking file - finding format, severity scale, statuses, OWASP ASVS 5.0, SAMM 2.0 and NIST SSDF 1.1 mapping, executive summary, coverage, residual risks and retests. Use to consolidate an audit or track a remediation.
---

# Security audit report

## Files produced
- `security/findings.json`: machine-readable tracking of findings, read by the release gate (`node .kit/kit.mjs gate`). Template: `security/findings.example.json`.
- `security/reports/AUDIT-YYYY-MM-DD.md`: readable report. Full template: [references/modele-rapport.md](references/modele-rapport.md).

## Finding format
```json
{
  "id": "SEC-001",
  "title": "Access to other customers' orders (IDOR)",
  "severity": "high",
  "status": "confirmed",
  "category": "authz",
  "location": "src/orders/orders.controller.ts:42",
  "evidence": "findOne(id) without a userId filter; manual test described in the report",
  "impact": "Reading the orders and addresses of every customer",
  "asvs": ["V8.2.2"],
  "cwe": "CWE-639",
  "recommendation": "Filter by userId and centralise the access policy",
  "retest": "Integration test: user B gets 404 on A's order"
}
```

## Severity (impact × exploitability)
| Level | Markers |
|---|---|
| critical | code execution, account takeover, massive data access, exposed production secret |
| high | access to another user's data, authentication or authorisation bypass |
| medium | limited leak, no rate limiting on a sensitive function, XSS requiring interaction |
| low | missing hardening, technical information disclosed |
| info | good practice, observation without direct risk |

## Statuses
`confirmed` (proven) · `potential` (plausible, not demonstrated) · `false_positive` (checked, written reason) · `not_tested` (out of coverage) · `fixed` (fixed and retested) · `accepted` (risk accepted: exception mandatory).

Exception:
```json
"exception": {
  "approved_by": "Name of the person responsible",
  "justification": "Feature disabled in production until the fix",
  "compensating_controls": "Route blocked at the web application firewall",
  "expires": "2027-02-15"
}
```
An exception without an approver, without a justification or expired is rejected by the gate.

## Frameworks — do not mix up the levels
- **ASVS 5.0**: status requirement by requirement (Pass / Fail / justified N-A / Not tested) for the profile's level.
- **SAMM 2.0**: maturity (0 to 3) of each observed practice, presented separately; it is not a security score of the application.
- **SSDF 1.1**: activities covered per group (PO, PS, PW, RV).

## Calibrating and closing findings
Before setting a severity or closing a lead, read `references/calibration-et-cloture.md`: three closure states (confirmed, ruled out with a control named at file:line, missing proof), arguing the other side, severity grid and checklist for the high and critical levels. Strix results imported with `node .kit/kit.mjs strix-import` go through it too.

## Rules
- No "certified", "compliant" or "secure" claim.
- All evidence is redacted (secrets, tokens, personal data).
- A finding is never deleted: its status changes, with the date and the reason.
