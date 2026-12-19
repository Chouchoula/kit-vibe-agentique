---
name: incident-response-secure-operations
description: Respond to a security incident and operate an application safely - detection, containment, eradication, recovery, communication, post-incident analysis, logging and monitoring. Use for a leaked secret, a suspected compromise or to prepare a security runbook.
---

# Incident response and secure operations

## During an incident
1. **Qualify**: what happened, since when, which systems and data, is the incident still ongoing?
2. **Notify** the people responsible (product owner, security lead); open a timestamped log of actions.
3. **Contain** (with human agreement): revoke the secrets and tokens concerned, invalidate sessions, disable the compromised account or feature, block the address or route at the firewall.
4. **Preserve evidence**: logs, screenshots, system state, before any reset.
5. **Eradicate** the cause: fix, update, removal of illegitimate access.
6. **Recover**: redeploy from a healthy source, increased monitoring, data integrity check.
7. **Communicate**: affected users and authorities if regulation requires it (legal deadlines depend on the country and the type of data), a factual message.
8. **Analyse** afterwards, without blame: timeline, root cause, what worked, preventive actions with owners and deadlines.

## Leaked secret: quick response
Revoke → regenerate → replace in the configuration → check the provider's usage logs → scan the repository (`gitleaks`) → add prevention. Purging the Git history never replaces revocation.

## Safe day-to-day operations
- **Logs**: structured, timestamped in UTC, without secrets or unnecessary personal data; security events traced (logins, failures, permission changes, admin access, exports).
- **Monitoring**: alerts on spikes of 401/403/5xx errors, abnormal logins, unusual night-time activity, abnormal cloud costs.
- **Patches**: security updates applied within a deadline defined by severity.
- **Access**: named accounts, mandatory MFA for consoles, periodic access review, departures handled the same day.
- **Backups**: encrypted, offline or immutable, restore tested.

## Typical runbook
| Symptom | Diagnosis | Immediate action | Rollback | Contact |
|---|---|---|---|---|
| Spike of 401 errors | authentication logs | rate-limit, check the origin | — | security lead |

## Rules
AI agents assist (analysis, preparing commands, writing); containment actions on real systems are carried out or approved by a human.
