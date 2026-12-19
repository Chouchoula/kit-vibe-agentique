---
name: orchestration-multi-agents
description: Split complex work between specialised agents (independent batches, file ownership, self-contained context, single integrator, global validation). Use only when the work has truly separable areas or needs an independent review.
---

# Multi-agent orchestration

## When to use it
- Several separable areas (API, interface, database, CI).
- Parallel read-only research or reviews.
- Need for an independent view (review, audit).

For a simple task, one agent is enough: every delegation costs context and time.

## Procedure
1. **Break down** the goal into batches with clear boundaries.
2. **Brief each agent** with self-contained context (it does not see your conversation):
   - goal and done criterion;
   - paths and files it may write;
   - constraints (conventions, security, profile level);
   - verification commands;
   - expected deliverable format.
3. **Ownership**: only one agent writes to a given file during a phase. Read-only agents can work in parallel.
4. **Parallelise** only batches with no dependency; sequence the others (schema → API → interface).
5. **Integrate**: a single integrator reviews, settles conflicts, merges.
6. **Validate** globally: full tests, lint, build, independent review, security gate.

## Brief template
```
Role: developpeur-backend-api
Goal: endpoint POST /orders/:id/cancel (criteria attached)
Allowed files: src/orders/**, test/orders/**
Forbidden: prisma/**, .github/**
Verification: npm test -- orders && npm run lint
Deliverable: diff, tests added, command output, points not verified
```

## Rules
- Agents are not sources of truth: check every deliverable.
- The coordinator remains responsible for the final consistency.
- Every risky action follows the approval rules in `AGENTS.md`.

## Security gate
Before a release, read `security/security-profile.json` and run `node .kit/kit.mjs gate`. For a dedicated audit, launch the security team read-only, then a separate remediation after agreement.
