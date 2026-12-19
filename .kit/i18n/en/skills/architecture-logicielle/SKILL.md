---
name: architecture-logicielle
description: Design or evolve an application's architecture (modules, layers, splitting, data flows, technical choices) by comparing options and documenting the decision in an ADR. Use for any structural or hard-to-undo change.
---

# Software architecture

## Goal
Choose the simplest structure that meets the real constraints, and make the decision traceable.

## Procedure
1. **Current state**: tree, modules and dependencies, entry points, data flows, integrations, visible debt. Draw it in Mermaid.
2. **Forces at play**: functional requirements, expected volume and load, latency, availability, security (profile level), hosting costs, team skills, deadlines.
3. **Options**: 2 to 3, including the minimal option. Example questions: modular monolith or services? REST or GraphQL? SQL or document store? Server or client rendering? Message queue or direct call?
4. **Comparison** on explicit criteria: complexity, cost, performance, security, testability, reversibility, impact on what exists.
5. **Decision** and consequences: what becomes easier, what becomes harder, the risks and how they are monitored.
6. **Migration**: incremental path (strangler pattern, double write, feature flags).

## Useful principles
- Separate the business domain, the application (use cases) and the infrastructure (database, HTTP, providers).
- Dependencies point towards the domain; the domain does not depend on the framework.
- One module = one responsibility, one clear public interface.
- Design trust boundaries from the start: everything coming from the client is untrusted.
- Avoid premature abstraction: three concrete cases before generalising.

## ADR template (`docs/adr/NNNN-title.md`)
```markdown
# NNNN — Title of the decision
Date: YYYY-MM-DD · Status: proposed | accepted | superseded by NNNN
## Context
## Options considered
## Decision
## Consequences (positive, negative, risks)
## Follow-up (indicators, re-evaluation date)
```

## Rules
- No full rewrite without showing that incremental evolution is impossible.
- Any unverified assumption (load, cost) is flagged as such.
