---
name: security-governance-risk
description: Steer a project's security - choosing level L1/L2/L3, risk analysis, blocking thresholds, exceptions, roles and responsibilities, OWASP SAMM 2.0 maturity and NIST SSDF 1.1 practices (PO, PS, PW, RV). Use to frame an audit, choose a profile or decide to accept a risk.
---

# Governance and risk management

## Choosing the profile level
| Question | If yes |
|---|---|
| Real user data or a publicly accessible application? | at least **L2** |
| Accounts, payments, geolocation, health data or minors' data? | **L2**, consider L3 |
| High-value transactions, critical assets, strong regulatory obligations? | **L3** (with a specialised human review) |
| Local prototype without real data? | **L1** temporarily, re-evaluate before opening up |

Changing level: `node .kit/kit.mjs security L2`. The change keeps the existing active-testing authorisation.

## Simple risk analysis
Risk = likelihood × impact, each on 3 levels. Document: asset, threat, scenario, existing controls, residual risk, decision (reduce, transfer, avoid, accept), owner, deadline.

## The kit's blocking thresholds
| Rule | L1 | L2 | L3 |
|---|---|---|---|
| Exposed secret (confirmed or potential) | blocks | blocks | blocks |
| Confirmed critical | blocks | blocks | blocks |
| Confirmed high | warns | blocks | blocks |
| Potential critical | warns | warns | blocks |

## Exceptions
An exception is a human decision, never an agent's decision: named approver, justification, compensating measures, short expiry date (30 to 90 days), review at expiry.

## OWASP SAMM 2.0 (practice maturity)
5 business functions × 3 practices, levels 0 to 3:
- **Governance**: strategy and metrics, policy and compliance, education and guidance.
- **Design**: threat assessment, security requirements, secure architecture.
- **Implementation**: secure build, secure deployment, defect management.
- **Verification**: architecture assessment, requirements-driven testing, security testing.
- **Operations**: incident, environment and operational management.

## NIST SSDF 1.1
- **PO** — prepare the organisation: roles, requirements, tooling, secure environments.
- **PS** — protect the software: code integrity, provenance, release archiving.
- **PW** — produce well-secured software: design, review, testing, secure default configuration.
- **RV** — respond to vulnerabilities: identification, analysis, remediation, root-cause analysis.

## Roles
Product owner (accepts risks), security lead or champion (validates exceptions), developers (fix), AI agents (detect, propose, document — do not decide).
