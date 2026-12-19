---
name: polish
description: Polish an existing interface (spacing, hierarchy, typography, states, finishing, motion) without changing its features.
argument-hint: "<screen, page or component to polish>"
agent: designer-ui
---
Act as the `designer-ui` agent.
1. Read `DESIGN.md` and the element's code; look at its render at 375, 768 and 1,440 px if possible.
2. List the visible flaws (hierarchy, spacing, typography, colour, missing states, finishing) with the help of `design-critique-audit` and, if available, `/impeccable polish`.
3. Fix them in small changes, using only the project's tokens, without touching the business logic.
4. Check the render, run lint and tests, then summarise before/after.

Element: $ARGUMENTS
