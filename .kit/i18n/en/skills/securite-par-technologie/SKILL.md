---
name: securite-par-technologie
description: Defensive checkpoints specific to Supabase, Firebase, NestJS and Next.js (access rules, keys, guards, Server Actions, caching). Use during an audit or a code review when the project uses one of these technologies, to check the configuration and code without active testing.
---

# Security by technology

These lists are for **reading** the code and configuration (read-only audit). They contain no attack technique. Dynamic testing of these points remains subject to the profile's authorisation (`dast-pentest-auditor`).

## When to use it
Identify the stack from `package.json`, `supabase/`, `firebase.json`, `nest-cli.json`, `next.config.*`, then open only the useful reference:

| Technology | Reference | Agents concerned |
|---|---|---|
| Supabase (Postgres, RLS, Storage, Edge Functions) | `references/supabase.md` | database-security-auditor, api-security-auditor, secrets-auditor |
| Firebase (Firestore, Realtime Database, Storage, Functions) | `references/firebase.md` | database-security-auditor, api-security-auditor |
| NestJS | `references/nestjs.md` | api-security-auditor, sast-auditor |
| Next.js (App Router, Pages Router, Server Actions) | `references/nextjs.md` | sast-auditor, api-security-auditor |

## Common baseline rule
The client is hostile: everything that goes to the browser or the mobile app (keys, object identifiers, roles, hidden fields) can be read and changed. Authorisation is decided on the server or in the database rules, from the verified identity (JWT, session), never from a field sent by the client.

## Method
1. List the technology's exposed surfaces (table at the top of each reference).
2. Tick each point: `OK` (with the file:line of the control), `KO` (finding), `To check` (missing proof), `N/A`.
3. For each `KO` or `To check`, apply the closure method of `security-audit-reporting` (`references/calibration-et-cloture.md`).
4. Check the installed version before citing a security advisory: many points depend on the version (read the official documentation or the advisory itself).

## Deliverable
Table of ticked points per technology, findings in the `security/findings.json` format, and a list of points that cannot be verified without active testing.
