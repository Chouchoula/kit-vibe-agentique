---
name: comportement-utilisateurs
description: Understand what app users like, what brings them back and what makes them leave (fast value, effort, trust, habits, notifications, visible price), and turn it into measurable requirements to design or test an app, with no deceptive patterns. Use to frame a journey, review onboarding or a checkout, prepare user tests or read retention numbers.
---

# User behaviour

## The principle
People don't use an app for its own sake: they **hire it to get a job done** in their life (get a delivery, pay a contribution, learn). They stay when the job is quick, effortless and free of bad surprises; they leave, often silently, as soon as the app costs more than it gives (time, data, storage, attention, money, trust). Every rule below is written to be **checkable** by an automated test or a review; see `tests-experience-automatiques`.

Orders of magnitude to keep in mind (checked on 19 December 2026, see [references/sources.md](references/sources.md)):
- Median mobile-app retention is around 25% the day after install, 8% at day 7 and 4% at day 30, with large differences by category. Day one decides almost everything.
- More than one installed app in two is uninstalled within 30 days. Most cited reasons: no longer used, lack of storage, too many ads, too many notifications, crashes and slowness.
- In online shopping, about 7 carts in 10 are abandoned. Apart from just browsing, the most cited avoidable causes are: not trusting the site with payment, forced account creation, a long checkout, errors, total cost found too late, not enough payment methods.

## What users like (and how to check it)

| What they like | Checkable requirement |
|---|---|
| **Getting value right away** (the "aha moment") | The main task can be done in the first session, without an account if possible; measure screens and time to the first useful result. |
| **Little effort** | Fewer choices per screen (Hick's law), only essential fields (a checkout can fit in 7 to 8 fields), assisted input (`autocomplete`, right keyboard, honest defaults). |
| **What they already know** (Jakob's law) | Platform conventions respected: back, navigation, gestures, standard icons. |
| **Speed** | Visible response to every action within 400 ms (Doherty threshold); a loading state beyond that; a light app (storage is an uninstall reason). |
| **Knowing where they are and staying in control** | Visible progress, undo and back available, nothing irreversible without confirmation (Nielsen's heuristics). |
| **Trust, especially for money and data** | Total cost, fees and delays shown **before** paying; local payment methods; clear refund policy; permissions asked when they are needed, with the reason. |
| **Errors that help** | A message that says what happened, whether money was taken or not, and what to do; input kept. |
| **A good ending** (peak-end rule) | A clear success screen, a shareable receipt, a next step; the strongest moment and the end of a journey shape the memory. |
| **Useful, rare, chosen messages** | No notification prompt on first launch; each notification carries expected information; fine settings and one-step opt-out. |
| **Being treated as adults** | No deceptive pattern (see below): cancel as easily as subscribe, no fake urgency, no pre-ticked box. |

Details, psychological mechanisms and thresholds: [references/principes-et-mesures.md](references/principes-et-mesures.md).

## Habits: yes, but in the user's interest
A habit forms when a trigger (external, then internal: boredom, need, a useful reminder) leads to an **easy** action, followed by a reward and a small investment by the user (preferences, content, history) that makes the next time better. BJ Fogg's behaviour model sums it up: a behaviour happens when **motivation, ability and a prompt** meet at the same moment; when it doesn't work, first make the action easier before pushing harder.

Ethical check, before any habit mechanic: would the team use this product itself, and does it really improve the user's life? If the answer is no, it is manipulation, not design.

## Deceptive patterns: forbidden
"Dark patterns" (deceptive patterns) make users do what they would not have chosen: subscriptions that can't be cancelled, costs added at the last step, fake scarcity, pre-ticked marketing boxes, confirmshaming ("No thanks, I prefer paying more"), disguised ads, nagging, contact sharing under a pretext. They drive people away, damage trust and are **penalised by law** in several places (European Union, United States, among others). Checklist: [references/motifs-trompeurs.md](references/motifs-trompeurs.md). The `node .kit/kit.mjs ux` scanner flags some of them in the code.

## Listen to real users
Nothing replaces real people. Interview rules (after *The Mom Test* and Y Combinator's talk on the subject): talk about their life, not your idea; ask for specific past facts ("the last time you…"), never "would you use…?"; listen more than you talk; ask what is most painful today and what they already tried. To measure product-market fit, Sean Ellis's question: "How would you feel if you could no longer use this product?"; aim for at least 40% "very disappointed".

Simulated users (agent panels) are useful to find objections, blockers and confusing wording, but they are too agreeable: their rates are **upper bounds**, never proof or testimonials.

## Measure
- **Activation**: share of new users who reach the aha moment in the first session.
- **Retention** at D1, D7, D30, compared with **your category** and your own cohorts, not a universal figure.
- **Funnel**: pass-through rate at each step, and where people drop.
- **Qualitative signals**: store reviews, support tickets, session recordings (with consent).

## With the other skills and agents
- `tests-experience-automatiques` and the `testeur-experience` agent: turn these requirements into tests run automatically when the app is created or changed.
- `founder-consumer` and `founder-pricing` (third-party skills by Jake Schincariol, MIT): a panel of 100 simulated buyers and a price range, to test **the offer** before building; our tests assess **the use** of the built app.
- `design-ux-utilisabilite`, `design-mobile-app`, `ux-writing-microcopy`, `accessibilite-ux`, `paiements-agregateurs` for detailed design.

## Limits
Benchmarks vary by category, country and source: check current figures before quoting them. Psychological principles describe tendencies, not laws: confirm them with tests on real users.
