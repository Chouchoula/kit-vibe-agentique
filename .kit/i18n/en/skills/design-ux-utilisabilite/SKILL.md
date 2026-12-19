---
name: design-ux-utilisabilite
description: Design and evaluate the usability of an app or website - "don't make me think" principles, affordances and feedback, the 10 usability heuristics, UX laws (Fitts, Hick, Jakob, Miller, proximity), journeys, forms and quick user tests. Use to design a journey, critique an interface or prepare a test.
---

# Usability and user experience (UX)

## Core idea
People do not read: they **scan** the screen, click the first plausible option and carry on as long as it works. A good interface is obvious at first glance; every question the user has to ask ("is this clickable?", "where am I?") is a cost.

## 1. Basic principles
- **Obviousness**: a button looks like a button, a link like a link, a field like a field. What is clickable must look it (affordance).
- **Immediate feedback**: every action produces a visible reaction in under 100 ms (pressed state, loading indicator, message).
- **Match with the real world**: the user's vocabulary, not the database's ("My orders", not "Order entities").
- **Constraints**: prevent the error rather than explain it (disable what is impossible, offer a list rather than a free field).
- **Consistency**: same words, same places, same behaviours everywhere.
- **Cut**: half the words on a page can often go, then half of what remains in the help text.

## 2. The 10 evaluation heuristics (critique grid)
1. Visibility of system status (where are we, what is happening?).
2. Match with the user's language and habits.
3. User control and freedom (undo, go back, leave easily).
4. Consistency and platform standards.
5. Error prevention.
6. Recognition rather than recall (visible options, history, suggestions).
7. Flexibility and efficiency (shortcuts for regular users).
8. Aesthetic and minimalist design (no useless information).
9. Help users recognise, diagnose and recover from errors (clear, constructive messages).
10. Help and documentation available at the right moment.

For each problem: heuristic violated, screen, severity (0 cosmetic → 4 blocking), recommendation.

## 3. UX laws useful every day
| Law | What it says | Application |
|---|---|---|
| Fitts | a target is faster to reach if it is large and close | wide main buttons, in the thumb zone on mobile |
| Hick | the more choices, the slower the decision | limit the options, highlight a recommendation |
| Jakob | users spend their time on other sites | reuse known conventions (cart at the top right, tabs at the bottom on mobile) |
| Miller | working memory is limited | group into chunks (number as 06 12 34 56 78), short steps |
| Proximity (Gestalt) | elements close together seem related | group with space before borders |
| Serial position | we remember the start and end of a list better | put the essentials first and last |
| Doherty | a response under ~400 ms keeps the user engaged | optimistic feedback, loading skeletons |
| Peak-end | we judge an experience by its best moment and its end | polish the final confirmation (payment, sending) |
| Aesthetic-usability | a beautiful interface is perceived as easier | visual care is not cosmetic, but it does not hide a real usability problem |
| Isolation (von Restorff) | the element that differs from the others is remembered | make the key action visually distinct, sparingly |
| Zeigarnik | we remember unfinished tasks | progress bar, "Profile 60% complete", saved drafts |
| Tesler (irreducible complexity) | some complexity never disappears, it moves | have the system carry it (defaults, automatic calculations) rather than the user |
| Postel (robustness) | be liberal in what you accept, strict in what you send | accept "06 12 34 56 78", "0612345678", "+242…" and normalise |
| Pareto (80/20) | 20% of features serve 80% of uses | optimise the most frequent journeys first |
| Occam's razor | the simplest solution that works is best | remove steps and options that add nothing |
| Common region, connectedness, similarity (Gestalt) | a frame, a line or a shared style make a group perceptible | group by container or style; clearly distinguish links from text |
| Prägnanz | the eye interprets complex shapes as simply as possible | simple shapes and icons, layouts readable at a glance |
| Parkinson | a task expands to fill the time available | short forms, autofill, displayed deadlines |

## Signifiers
A good interface **shows** how it works, without a manual: a container around elements says they are related; a highlighted element shows the selection; greyed-out text shows it is inactive; hover, pressed and focus states and tooltips complete the picture. If written explanation is needed to understand a control, the signifier is missing.

## 4. Navigation
- The user must always know: where they are, what they can do, how to go back.
- Explicit page title, active menu item visible, breadcrumbs on deep sites.
- The back button (browser or system) must work as expected.
- Search visible if there is a lot of content.

## 5. Forms (where most abandonment happens)
- Ask for the minimum; every field must be justified.
- A visible label above the field (never only a placeholder that disappears).
- Validation at the right moment: when leaving the field, not on every keystroke; a message next to the field that says how to fix it.
- Suitable keyboard (numeric for phone numbers), autofill, free format accepted ("06 12 34 56 78" as well as "0612345678").
- An explicit submit button ("Create my account", not "Submit"), disabled only if the user understands why.

## 6. Testing without a budget
- 5 users are enough to find most of the important problems in a journey.
- Give a realistic task ("Send 5,000 FCFA to your sister"), observe without helping, note where they hesitate.
- Fix the 3 most serious problems, then test again.
- 5-second test: show the screen for 5 seconds, ask what they remember and what they would do next.

## Deliverable of a UX review
Journey tested, problems ranked by severity with the heuristic, screenshot or description, precise recommendation, and what already works well (to keep).
