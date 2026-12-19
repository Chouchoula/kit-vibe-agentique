---
name: design-ui-fondamentaux
description: Concrete rules and recipes to make an interface beautiful and readable without being a designer - hierarchy, spacing, typography, colour, contrast (WCAG check script), shadows, text on photos, forms, buttons, tables, dark mode. Use when asked "make this look better", "it looks amateurish", "it's unreadable", "which colour or typeface should I pick", or to create or fix a web or mobile screen.
---

# Interface fundamentals (UI)

## Core idea
An interface looks professional when every visual decision follows a **system**: few sizes, few colours, regular spacing, an obvious hierarchy. Amateurishness almost always comes from case-by-case choices.

## 1. Start with the function, not the decoration
- Design the feature first (the form, the list, the action), not the shell (menu, footer).
- Work in greyscale at first: if the screen works without colour, colour will reinforce it rather than repair it.
- Design with real content (real names, real amounts, long text) rather than "Lorem ipsum".

## 2. Visual hierarchy
- Every screen has **one** main action. It is the most visible; secondary actions are quieter (outline or link); destructive actions are not bright red unless they are the main action.
- Hierarchy comes from three combined levers: **size, weight, colour**. To de-emphasise text, lighten its colour or reduce its weight rather than making it tiny.
- Labels are often secondary: `Phone: 06 …` can become the value alone, emphasised, with a discreet label.
- De-emphasise what surrounds the important element instead of overloading the element itself.

## 3. Spacing
- Use a **fixed scale** (multiples of 4 or 8): 4, 8, 12, 16, 24, 32, 48, 64, 96. Never invent a 13 px.
- Start with **too much** space, then reduce it. Lack of breathing room is the most common flaw.
- Space expresses relationships: more space **between** groups than **within** a group (a label is closer to its field than to the previous field).
- Do not fill the whole width: text reads well between 45 and 75 characters per line; a form does not need 1,400 px.

## 4. Typography
- **One** typeface family is enough (two at most: headings and text). Prefer a system font or a proven, readable typeface.
- A limited size scale, for example: 12, 14, 16, 18, 20, 24, 30, 36, 48. Body text: 16 px minimum on the web, 15–17 pt on mobile.
- Line height: about 1.5 for body text, tighter (1.1–1.25) for large headings.
- Two or three weights (regular, medium or semi-bold, bold). Avoid very thin weights for body text.
- Align text to the start (left for left-to-right languages); centred text is for short headings only.

## 5. Colour
- Build a palette **before** coding: one main colour, one or two accents, greys (8 to 10 shades), and the state colours (success, warning, error, info), each in several shades (light background, border, text, dark).
- Greys slightly tinted (towards blue or the main colour) rather than pure greys.
- Minimum contrast: 4.5:1 for text, 3:1 for large text and meaningful icons (check with a tool).
- Never convey information **only** through colour: add an icon, text or a shape.
- On a coloured background, use a light shade of the same colour rather than grey for secondary text.

## 6. Depth and separation
- Shadows express elevation: a small shadow for a card, a larger one for a window in the foreground. Keep 3 to 5 shadow levels at most.
- To separate elements, prefer in this order: space, a different background colour, then only a border. Too many borders weigh things down.
- Slightly different background colours are often enough to group without lines.

## 7. Images and icons
- Icons from a **single** family, same stroke width, consistent sizes (16, 20, 24). Never an emoji as an interface icon.
- Text on an image: add a dark overlay or a gradient to guarantee contrast.
- Images at the right dimensions and in modern formats; reserve their space to avoid layout shifts.

## 8. The forgotten states
For every component, plan: default, hover, focus (visible with the keyboard), active, disabled, loading, empty, error, success. A screen without an empty state and an error state is not finished.

## 9. Finishing touches that change everything
- Consistent radii (a single scale: 4, 8, 12, full).
- Strict alignment on a grid; no element "almost" aligned.
- A discreet colour accent (a coloured top border, a badge) rather than large flat areas.
- Aligned figures in tables (tabular numerals), amounts aligned right.

## Skill tools
- **Detailed recipes** (colour, typography, forms, buttons, shadows, images, tables, dark mode): read [references/recettes-visuelles.md](references/recettes-visuelles.md) when one of these topics comes up.
- **Check a contrast** instead of estimating it: `node scripts/contraste.mjs "#64748B" "#FFFFFF" --corriger` (Node.js 18+). The script reports AA/AAA compliance and suggests the closest compliant colour of the same hue. `--json` gives a result an agent can use.

## The 10 highest-return fixes
1. A single main action, more visible than everything else.
2. More space, especially between groups.
3. One typeface, one size scale; tighter large headings (letters −2%, line height 110–120%).
4. A constrained colour range; slightly tinted greys.
5. No grey on a coloured background: a shade of the background.
6. Remove obvious labels and unnecessary borders.
7. Softer, two-layer shadows following an elevation scale.
8. Taller fields, width suited to the input, muted icons.
9. Every state (hover, focus, pressed, disabled, loading, empty, error).
10. Contrast checked with the script.

## Quick checklist
- [ ] A single main action per screen, clearly dominant.
- [ ] Spacing taken from a scale, wider between groups than within them.
- [ ] One or two typefaces, a size scale, body text ≥ 16 px.
- [ ] Palette defined, contrast checked, no information carried by colour alone.
- [ ] Every state planned, including empty, loading and error.
- [ ] Render checked at real size on mobile and desktop.
