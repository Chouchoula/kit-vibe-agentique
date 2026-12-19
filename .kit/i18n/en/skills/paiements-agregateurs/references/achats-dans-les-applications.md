# Purchases in mobile apps (App Store, Google Play)

Rules that change fast and differ by country: checked on 19 December 2026, **to be reconfirmed** in Apple's official rules (App Review Guidelines, "payment options" pages) and Google Play's (Payments policy) before any decision.

## What goes through an aggregator, what goes through the store
| What the app sells | Usual method |
|---|---|
| Physical goods, real-world services (delivery, rides, bookings, ticketing, donations to a registered charity…) | aggregator (Stripe, Flutterwave, pawaPay…) |
| Digital content or features used in the app (subscription, credits, game levels, online courses…) | the store's in-app purchase, except for the exceptions below |
| Person-to-person payments, contributions, transfers | aggregator, with the necessary regulatory authorisations (often carried by the aggregator) |

## Known exceptions (to check)
- **United States**: since the 2025 court decision (Epic v. Apple), apps on the US App Store can offer a link to a web payment, with wording that informs the user.
- **European Union**: Apple offers EU-specific terms (alternative payment inside the app, links to external offers), with new unified terms in force since 1 October 2026 and specific commissions.
- **Google Play**: alternative billing and external link programmes depending on the country; in March 2026 Google announced a global programme allowing apps to use their own billing, with service fees.
- Other countries (South Korea, Japan, Brazil…): specific local rules.

## Recommendations
- Validate the model (physical or digital goods) before coding.
- For cross-platform digital subscriptions, a tool such as RevenueCat unifies Apple, Google and the web.
- On the server, validate every in-app purchase with Apple or Google (server notifications and verification API): a receipt sent by the app is not enough, just as with webhooks.
- Never bypass the store's rules: the app risks being removed.
