# Profiles and starting thresholds

Thresholds to adjust to the project; write them in `ux/taches.json` (`etapes_max`) or at the top of the tests.

| Measure | Starting threshold | Why |
|---|---|---|
| Steps to the main task | ≤ the task's `etapes_max` (often 3 to 6) | each step loses users |
| Visual feedback after an action | < 400 ms | Doherty threshold |
| First useful render on a slow network | < 3 s | beyond that, many give up |
| Checkout form fields | ≤ 8 | Baymard Institute research |
| Touch target | ≥ 44 × 44 CSS px | Apple 44 pt, Android 48 dp, WCAG 2.2 (24 px minimum) |
| Horizontal scrolling at 320 px or 200% zoom | none | WCAG 1.4.10 (reflow) |
| Console errors during a journey | 0 | an error often hides a blocker |
| Notification prompt on first launch | none | annoyance and uninstall cause |
| Total and fees visible before payment | yes | cost found late = abandonment |

## Panel profiles (cards)
The script mixes these profiles with the tasks. More can be added in `ux/taches.json` (`profils`). Profile ids and texts are in French in the script.

| id | Profile | Context |
|---|---|---|
| presse | In a hurry | 2 minutes between appointments, skims |
| novice | Digital beginner | mostly uses WhatsApp, afraid of "breaking" something |
| reseau-lent | Slow network | unstable 3G, small data plan |
| entree-de-gamme | Modest phone | 5-inch screen, little storage |
| une-main | One hand | on public transport, phone held in one hand |
| lecteur-ecran | Screen reader | blind, VoiceOver or TalkBack |
| malvoyant | Low vision | enlarged font, 200% zoom |
| mefiant | Wary | was scammed online before, reads everything before paying |
| langue-seconde | Second language | reads French slowly |
| habitue | Regular | comes back every week, wants to go fast |
| interrompu | Interrupted | gets a call in the middle of the journey |
| daltonien | Colour-blind | can't tell red from green |
