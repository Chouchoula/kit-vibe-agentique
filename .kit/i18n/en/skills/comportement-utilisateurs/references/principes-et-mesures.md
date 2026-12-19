# Psychological principles and measures

Original wording, inspired by the sources listed in [sources.md](sources.md). Each principle is followed by what a test or a review can check.

## Attention and effort
| Principle | What it means | Check |
|---|---|---|
| Hick's law | The more options, the longer people take to choose, and the more they give up. | One main action per screen; at most 5 to 7 visible options in a menu; advanced choices collapsed. |
| Cognitive load | Working memory is small. | Recognition over recall: visible options, filled values, nothing to remember from one screen to the next. |
| Fitts's law | A small or distant target is slow and missed. | Touch targets of at least 44 × 44 points (iOS) or 48 × 48 dp (Android), main actions in the thumb zone. |
| Tesler's law | Complexity doesn't vanish: either the app carries it or the user does. | What the app can infer (country, currency, operator, date format) is not asked. |
| Doherty threshold | Below about 400 ms, the exchange feels fluid. | Visual feedback for every action within 400 ms; skeleton or indicator beyond; real measurements on a low-end phone and slow network. |

## Perception and memory
| Principle | What it means | Check |
|---|---|---|
| Aesthetic-usability effect | A polished interface seems easier and is forgiven more. | `auditeur-design` review; but good looks don't replace a task test. |
| Peak-end rule | People judge an experience by its strongest moment and its end. | Polished success screen; the most painful moment (payment, waiting) shortened and explained. |
| Serial position effect | People remember the start and end of a list best. | Key actions first and last in navigation. |
| Von Restorff effect | What stands out gets noticed. | One highlighted main button per screen. |
| Zeigarnik effect / goal gradient | A started task and visible progress motivate finishing. | Honest progress bar; "profile 60% complete" only when it helps the user. |

## Decision and trust
| Principle | What it means | Check |
|---|---|---|
| Total cost found late | A fee added at the end feels like a trick and causes abandonment. | Total, fees, taxes and delay visible before the payment step. |
| Loss aversion | Losing weighs more than gaining. | Drafts and carts kept; warn before losing input; never use it to scare. |
| Social proof | People copy what people like them do. | **Real**, dated reviews and figures; never invented. |
| Progressive commitment | A small first step makes the next ones easier. | Ask for effort (account, permissions, payment) **after** showing value. |
| Defaults | Most people keep the proposed setting. | Defaults in the user's interest; nothing paid, public or marketing turned on by default. |

## Habit and retention
| Element | Check |
|---|---|
| Trigger | The reminder comes when the user needs it (end of month for a contribution, commute time for a ride), with a frequency setting. |
| Action | The repeated task takes one or two gestures from opening. |
| Reward | The useful result is visible at once (receipt, status, progress). |
| Investment | What the user adds (favourites, addresses, history) improves the next time and stays exportable. |

## Indicators and starting thresholds
| Indicator | Benchmark | Note |
|---|---|---|
| D1 / D7 / D30 retention | all-category median around 25% / 8% / 4% (2026) | compare with your category and cohorts |
| Checkout fields | 7 to 8 fields are enough in most cases | measured by Baymard Institute's tests |
| Response time to an action | < 400 ms | beyond that, a loading indicator |
| Task satisfaction | single question "Was this task easy?" from 1 to 7 | after each task test |
| Product-market fit | ≥ 40% "very disappointed" on Sean Ellis's question | on real active users |
