---
name: design-system
description: Create or update the project's design system - tokens, light and dark themes, base components and the DESIGN.md file read by every agent.
argument-hint: "[product name, sector, desired mood]"
agent: directeur-artistique
---
Apply the `design-system-tokens` skill.
1. If an interface exists, extract the values actually used (colours, sizes, spacing, radii, shadows) and spot the inconsistencies; `/impeccable document` can generate a first `DESIGN.md` from the code.
2. Otherwise, propose a starting system suited to the product; `ui-ux-pro-max` can suggest one (`python scripts/search.py "<product> <sector>" --design-system -p "<name>"`), to be adapted.
3. Have the direction approved, then write the tokens (CSS variables / Tailwind configuration / React Native or Flutter theme) and `DESIGN.md`.
4. List the components to align with the system, by priority.

Context: $ARGUMENTS
