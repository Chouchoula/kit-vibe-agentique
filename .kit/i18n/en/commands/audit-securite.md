---
name: security-audit
description: Run a full read-only security audit with the security team, at the profile's L1/L2/L3 level, and produce an evidence-based report.
argument-hint: "[scope: folder, feature, or empty for the whole repository]"
agent: auditeur-securite
---
Act as the `auditeur-securite` agent.
1. Read `security/security-profile.json` and state the level, the required checks and the status of the active-testing authorisation.
2. Check the available tools with `node .kit/kit.mjs doctor`, then run `node .kit/kit.mjs scan`.
3. Bring in the specialised auditors according to the profile's plan, read-only.
4. Have `security-report-auditor` consolidate into `security/findings.json` and `security/reports/AUDIT-<date>.md`.
5. Run `node .kit/kit.mjs gate` and state clearly whether delivery is blocked.

Change no application file. No active testing without a valid authorisation in the profile.

Scope: $ARGUMENTS
