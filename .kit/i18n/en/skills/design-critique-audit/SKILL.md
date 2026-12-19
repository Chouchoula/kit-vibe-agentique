---
name: design-critique-audit
description: Critique and score an interface in a structured way - 100-point grid (hierarchy, layout, typography, colour, consistency, usability, accessibility, content, finishing, perceived performance), detection of the typical flaws of AI-generated interfaces, prioritisation of fixes. Use to review a screen, a page or an interface PR.
---

# Design critique and audit

## Method
1. **Context**: who the screen is for, what the main task is, what tone (`DESIGN.md` if it exists).
2. **See the real render**: screenshots at real sizes (mobile 375 px, tablet 768 px, desktop 1,440 px), not only the code.
3. **First look (5 seconds)**: what do you notice first? Is it the most important element?
4. **Detailed grid** below.
5. **Prioritisation**: what hinders the task first, aesthetics afterwards.

## Scoring grid (/100)
| Criterion | Points | Questions |
|---|---|---|
| Hierarchy | 15 | one obvious main action? clear reading order? |
| Layout and spacing | 12 | scale respected? readable groups? enough breathing room? alignment? |
| Typography | 10 | 1–2 typefaces, consistent scale, readability, line length |
| Colour | 10 | controlled palette, contrast, meaning of state colours |
| Consistency | 10 | components and tokens reused, same patterns everywhere |
| Usability | 15 | heuristics respected, feedback, error prevention |
| Accessibility | 12 | keyboard, focus, labels, contrast, touch targets |
| Content and microcopy | 8 | clear copy, explicit buttons, useful empty states |
| Finishing | 5 | complete states, consistent radii and shadows, uniform icons |
| Perceived performance | 3 | skeletons, no layout shift, responsiveness |

Scale: 90+ ready to ship · 75–89 good, targeted fixes · 60–74 decent but generic or inconsistent · < 60 rework needed.

## Typical flaws of AI-generated interfaces
- Default purple-blue gradients, glows, frosted glass everywhere for no reason.
- Default typeface picked out of habit, with no intention; everything centred.
- Identical cards in a grid of three with icon + title + vague sentence.
- Emojis used as icons; icons from different families.
- Generic filler copy ("Revolutionise your workflow"), invented figures.
- Excessive shadows and radii, borders everywhere, weak grey-on-grey contrast.
- Empty, error and loading states missing; generic "Submit" or "Send" buttons.
- Decorative animations with no function, ignoring `prefers-reduced-motion`.

## Concrete flaws to look for (seen in real interface redesigns)
- Text placed on a busy photo without an overlay or gradient.
- Grey or reduced-opacity text on a coloured background (dull rendering).
- Labels repeated everywhere ("Price:", "Site:") and borders around everything.
- Shadows you notice before the content; a single shadow size for every level.
- Fields that are too short (< 40 px) or the same width whatever the input; field icons louder than the text.
- Unstyled native browser components (checkboxes, radios, selects) next to polished components.
- Rainbow tabs where the active tab does not stand out; tabs that scroll instead of switching the view; hijacked scrolling.
- Mobile: nested cards, sections that scroll in two directions, a bottom bar with more than 5 tabs, an active state shown by a single change, a bar that overlaps the home indicator.
- Empty states missing or reduced to "No data".

## Measure instead of estimating
- Contrast: `node .agents/skills/design-ui-fondamentaux/scripts/contraste.mjs "<text>" "<background>"` for every doubtful pair; report the exact ratio.
- Sizes: read the real values (font size, touch-target height) from the code or the inspector.

## Report format
```
Score: 68/100 (decent but generic)
First look: the eye goes to the decorative visual, not to the "Pay" button.
[Blocking] Secondary text contrast 2.8:1 (min. 4.5:1) — Payment screen.
[Important] Three buttons of equal weight on the home screen: keep "Send money" as primary.
[Suggestion] Replace the emojis in the menu with the project's icon family.
Keep: clear sign-up form, polished loading states.
```

## Complementary tools in the kit
- `impeccable`: `/impeccable critique`, `/impeccable audit`, `/impeccable polish` and anti-pattern detection.
- `web-design-guidelines`: line-by-line check against Vercel's web interface rules.
- `ui-ux-pro-max`: rules by priority and search across 141 UX recommendations.
- `accessibilite-ux`: WCAG 2.2 AA audit.
