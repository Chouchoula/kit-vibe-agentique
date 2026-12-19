---
name: tests-experience-automatiques
description: Test an app's experience automatically as soon as it is created or changed - the kit's experience scanner, Playwright journeys played by user profiles (in a hurry, beginner, slow network, modest phone, screen reader, zoom, wary of paying…), a panel of simulated users and a prioritised report. Use after creating an app, a screen or a journey, before a release, or when asked whether users will like the app.
---

# Automatic experience tests

## When it runs
The orchestrator launches the `testeur-experience` agent **without waiting to be asked**:
- when an app or a first usable journey has just been created;
- after any change to a screen, journey, form, onboarding or payment;
- in `/ship`, before the security gate.
It can also be run by hand with `/test-experience`.

## The three levels (cheapest first)

### 1. The kit's experience scanner (seconds, no dependency)
```bash
node .kit/kit.mjs ux            # report in ux/rapport-ux.md and ux/ux-scan.json
node .kit/kit.mjs ux --strict   # exit code 1 if there is a blocking finding
```
It flags in the code: blocked zoom, a page with no `viewport` or `lang`, an image with no alternative text, a field with no label, a long form, a notification prompt on load, a pre-ticked marketing box, fake urgency and confirmshaming. These are **leads** to confirm by opening the file.

### 2. Automated journeys per profile (minutes)
For each **main task** of the app (written in `ux/taches.json`), a Playwright test plays the journey with several user profiles. Ready-to-adapt template: [templates/parcours-personas.spec.ts](templates/parcours-personas.spec.ts) (comments in French). Profiles and thresholds: [references/seuils.md](references/seuils.md).

| Profile | What the test simulates | What it checks |
|---|---|---|
| In a hurry, small screen | 320 px wide, thumb | Main task in few steps, main button visible without scrolling |
| Slow network, small data plan | reduced latency and bandwidth (Chromium) | Fast visual feedback, no blank screen, reasonable page weight |
| Keyboard only | Tab navigation | Everything reachable, visible focus, logical order |
| Reduced motion, high contrast | `reducedMotion`, `forcedColors` | Nothing essential depends on an animation or a colour |
| 200% zoom | enlarged page | No clipped text or horizontal scrolling |
| Wary of paying | reads everything before paying | Total, fees and payment methods visible before the payment step; clear message on failure |
| Language and format | different `locale` | Dates, numbers and currencies in the right format |

If the app doesn't have Playwright yet, the agent offers to add it as a dev dependency (`npm init playwright@latest`) and waits for approval; without approval it sticks to levels 1 and 3. If the browser can't be downloaded (filtered network), use an installed Chrome: `launchOptions: { executablePath: '/usr/bin/google-chrome' }` in `playwright.config.ts` (full example: the kit repository's `examples/mini-boutique`).

### 3. Panel of simulated users (sub-agents)
The script [scripts/panel-utilisateurs.mjs](scripts/panel-utilisateurs.mjs) deals "profile × task" cards (same seed, same cards), writes one brief per card, then counts the answers. Each sub-agent plays **one** user: it goes through the app (browser or code), notes where it gets stuck, what it didn't understand, what it liked and whether it would come back. The script's commands and output are in French.

```bash
P=".agents/skills/tests-experience-automatiques/scripts/panel-utilisateurs.mjs"
node "$P" init --taches ux/taches.json --n 12        # 12 cards; --seed to replay
node "$P" consignes                                   # one brief per card, in waves of 6
# launch one sub-agent per brief: "Read <file> and follow it exactly."
node "$P" verifier && node "$P" bilan                 # ux/panel/resultats.md
```
The orchestrator never answers for a simulated user. Simulated users are too agreeable: their success rates are **upper bounds**; they find blockers and confusing wording, they don't prove that the app is liked.

## Writing `ux/taches.json`
```json
{
  "app": "Mini shop",
  "url": "http://localhost:3000",
  "public": "Customers in Brazzaville ordering from their phone",
  "taches": [
    { "id": "order", "but": "Order two products and pay", "succes": "\"Payment confirmed\" screen shown", "etapes_max": 6 }
  ]
}
```
Three to five tasks are enough: the ones people installed the app for.

## Report
`ux/rapport-experience.md`, written by the agent:
1. Verdict: `ready`, `targeted fixes` or `rework`.
2. Per task: passed or not per profile, steps, time, blockers.
3. Problems ranked by severity (Nielsen scale: 4 blocking, 3 major, 2 minor, 1 cosmetic), with location, principle (`comportement-utilisateurs`), evidence (screenshot, test line, panel answer) and proposed fix.
4. What works well, to keep.
5. What could not be tested and why.

## Integration with founder-skill
If the `founder-consumer` and `founder-pricing` skills are present (bundled with the kit, or the full `founder-skill` plugin by Jake Schincariol), the agent can, **before** building or for a new offer, have 100 simulated buyers test **the offer** and derive a price range; our tests then assess **the use** of the built app. The two complement each other; neither replaces real users.

## Limits
- Automated tests find obstacles; they don't say whether the app meets a real need: for that, talk to real users (`comportement-utilisateurs`).
- Never present panel answers as customer reviews.
- The agent installs nothing and starts no external service without approval; it doesn't change the app's code, it only writes in `ux/` and `tests/ux/`.
