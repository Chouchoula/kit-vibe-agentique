---
name: design-system-tokens
description: Create or document a design system - tokens (colours, typography, spacing, radii, shadows, motion), light and dark themes, reusable components and a DESIGN.md file shared by the agents; integration with Tailwind CSS, shadcn/ui, CSS variables, React Native and Flutter. Use at the start of a project or when the interface becomes inconsistent.
---

# Design system and tokens

## Why
Without a system, every screen reinvents its colours and spacing, and AI agents produce inconsistent interfaces. A design system gives **a single source of truth** that humans and agents respect.

## 1. Design tokens in three levels
| Level | Example | Role |
|---|---|---|
| Primitives | `blue-600 = #2563EB`, `space-4 = 16px` | raw values |
| Semantic | `color-primary = blue-600`, `color-danger`, `surface`, `text-muted` | meaning, independent of the value |
| Component | `button-primary-bg = color-primary` | precise use |

Components use **only** semantic or component tokens, never raw values (a hard-coded `#2563EB` is a defect).

## 2. Minimum tokens to define
- **Colours**: primary, secondary/accent, neutrals (10-step scale), states (success, warning, error, info), surfaces (background, card, overlay), text (primary, secondary, disabled, on primary), borders, focus.
- **Typography**: families, size scale, weights, line heights, letter spacing for large headings.
- **Spacing**: a 4 or 8 scale.
- **Radii**: 3 to 4 values (small, medium, large, full).
- **Shadows / elevation**: 3 to 5 levels.
- **Motion**: durations (100, 200, 300 ms) and easing curves.
- **Breakpoints**: for example 640, 768, 1,024, 1,280 px.

### Building the colour range
Start from the brand's main colour and derive 9–10 shades (50 → 900): light shades serve as backgrounds, dark ones as text. Greys slightly tinted towards the main colour. State colours derived the same way (light background, border, dark text). Check every text/background pair with `design-ui-fondamentaux/scripts/contraste.mjs`.

### Shadows
Define 4–5 elevation levels, each made of two shadows (a short, sharp one and a long, soft one), for example:
`--shadow-1: 0 1px 2px rgb(15 23 42 / .08), 0 1px 3px rgb(15 23 42 / .06);`
`--shadow-3: 0 4px 6px rgb(15 23 42 / .07), 0 10px 20px -5px rgb(15 23 42 / .10);`

## 3. Light and dark themes
- The dark theme is not an inversion: very dark backgrounds (not pure black, possibly tinted), surfaces **lighter** as they rise (shadows no longer show), less contrasted borders, desaturated bright colours and badges, contrast checked again.
- Only the semantic tokens change between themes; components stay identical.

## 4. Implementation
- **Web**: CSS variables (`--color-primary`) + a Tailwind configuration that references them; with shadcn/ui, adapt its variables rather than overriding each component.
- **React Native**: typed theme object + context provider; respect the system dark mode.
- **Flutter**: Material 3 `ThemeData` and `ColorScheme`, theme extensions for custom tokens.
- **Figma**: variables and modes aligned with the same names as the code.

## 5. Components
For each component: role, variants (primary, secondary, ghost, destructive), sizes, states (default, hover, focus, active, disabled, loading), accessibility rules, examples of good and bad use.
Start with: button, field, select, checkbox/switch, card, modal/sheet, notification, tabs, table or list, empty state.

## 6. The `DESIGN.md` file (at the root of the project)
A short document that every agent reads before touching the interface:
```markdown
# DESIGN.md — <Project>
## Intent: 3 adjectives (e.g. restrained, warm, reliable) and the target audience
## Tokens: link to the source file (tokens.css / theme.ts) + summary table
## Typography: families, scale, uses
## Components: list and location in the code
## Rules: what we do / what we never do (e.g. no emoji as an icon, no purple gradient)
## References: approved screenshots or mock-ups
```
The third-party skill `impeccable` can generate this file from existing code (`/impeccable document`); `ui-ux-pro-max` can propose a complete starting system (`--design-system`).

## Rules
- Every new value goes through a token, otherwise it is debt.
- Document a decision once in `DESIGN.md` rather than repeating it in every request.
