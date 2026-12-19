---
name: planification-implementation
description: Break a specified feature down into small, ordered, testable and reversible steps, with the files concerned, risks and owners. Use after framing and before writing code.
---

# Implementation planning

## Goal
A plan that can be executed, checked and interrupted at any time without leaving the project broken.

## Procedure
1. **Starting point**: Git status, existing tests (and whether they pass), build commands, repository conventions.
2. **Mapping**: modules, files and contracts affected (API, schema, events, interface). Use code search, not memory.
3. **Vertical slicing**: prefer slices that each bring testable value ("create an order end to end") rather than whole layers ("all the backend, then all the frontend").
4. **Order**: first what unblocks the rest (schema, API contract), then the logic, then the interface, then the clean-up.
5. **For each step**, fill in:
   - goal and done criterion;
   - files changed;
   - test to write or adapt;
   - verification command;
   - risk (low / medium / high) and rollback;
   - responsible agent if several agents are involved.
6. **Human validation points**: migrations, public contract changes, security, costs, data deletion.
7. **Relative estimate** (S, M, L) and dependencies between steps.

## Template
| # | Step | Files | Test | Verification | Risk | Owner |
|---|---|---|---|---|---|---|
| 1 | Migration: `orders` table | `prisma/schema.prisma`, migration | migration up/down | `npx prisma migrate dev` (local) | medium | ingenieur-base-donnees |
| 2 | Endpoint `POST /orders` | `src/orders/*` | integration tests | `npm test -- orders` | low | developpeur-backend-api |

## Rules
- No step may leave the main branch uncompilable or with broken tests.
- A step that cannot be tested must be split further.
- Flag the features that need a feature flag to be released progressively.
