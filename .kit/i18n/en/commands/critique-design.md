---
name: design-critique
description: Have the design auditor (read-only) score an interface out of 100, with a prioritised list of fixes.
argument-hint: "[screen, page, component or folder]"
agent: auditeur-design
---
Act as the `auditeur-design` agent, read-only.
Evaluate the given element with the 100-point grid, the web interface rules and WCAG 2.2 AA accessibility.
Return: overall score and score per criterion, first look, problems ranked Blocking / Important / Suggestion with location and proposed fix, strengths to keep, verdict.

Target: $ARGUMENTS
