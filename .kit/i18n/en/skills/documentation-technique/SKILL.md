---
name: documentation-technique
description: Write or update useful technical documentation (README, installation guide, API, ADR, CHANGELOG, runbook) from the real code, with verified commands. Use after a visible change or to make a project usable by others.
---

# Technical documentation

## Goal
Let someone discovering the project install it, use it and change it without asking you.

## Types of documents
| Document | Minimum content |
|---|---|
| README | what the project is for, screenshots, quick start in fewer than 5 commands, configuration, scripts, structure, contributing, licence |
| Installation guide | prerequisites with versions, steps per system, environment variables (names and role, never the values), verification |
| API documentation | endpoints, authentication, schemas, error codes, request and response examples; OpenAPI preferably |
| ADR | context, options, decision, consequences |
| CHANGELOG | "Keep a Changelog" format, SemVer versions, Added / Changed / Fixed / Removed / Security sections |
| Runbook | symptom, diagnosis, action, rollback, contact |

## Procedure
1. Read the code, the scripts (`package.json`, `Makefile`) and the configuration: documentation describes what exists, not what should exist.
2. Check every documented command by running it, or mark it clearly as "not verified".
3. Write for the intended reader: beginner (detailed steps) or contributor (architecture, conventions).
4. Use copyable examples, tables for options, Mermaid diagrams for flows.
5. Update the documentation in the same change as the code.

## Rules
- No secret value, internal URL or personal data in the documentation.
- Absolute dates ("18 December 2026") rather than relative ones ("recently").
- Delete obsolete documentation rather than letting it contradict the code.
