---
name: paiements-agregateurs
description: Integrate payments into a web or mobile app through aggregators (Stripe, Adyen, PayPal, Flutterwave, Paystack, CinetPay, pawaPay, dLocal, Antom/Alipay+, Razorpay, Xendit, Mercado Pago, Mollie…) to accept cards, wallets and mobile money anywhere in the world, safely - amount set by the server, verified notifications (webhooks), idempotency, secret keys kept off the client, refunds, store in-app purchases. Use to add a payment, choose an aggregator or review a payment integration.
---

# Payments through aggregators

## Principle: an aggregator, never an operator directly
The app talks **only to aggregators** (providers that bundle cards, e-wallets, bank transfers and mobile money behind a single API). You do not integrate a mobile money network or a bank directly: every country has its own payment methods, and a customer in Paris, Shanghai, Lagos or São Paulo does not pay the same way. The aggregator shows each customer their country's methods and handles licences, card compliance (PCI DSS) and currency exchange.

Choose the aggregator by **where the customers are**, not where the company is: see [references/agregateurs-par-region.md](references/agregateurs-par-region.md). A global app often combines an international aggregator (cards, Apple Pay, Google Pay, Alipay, WeChat Pay) with a regional one where local methods dominate (mobile money in Africa, Pix in Brazil, UPI in India…).

## An architecture without holes
```mermaid
sequenceDiagram
  participant C as Client (app or browser)
  participant S as Your server
  participant A as Aggregator
  C->>S: Place order (order id, never an amount)
  S->>S: Computes the amount from the database (price, quantity, taxes, currency)
  S->>A: Creates the payment (secret key, amount, currency, unique reference, idempotency key)
  A-->>C: Hosted payment page / SDK / prompt on the phone
  A->>S: Signed notification (webhook)
  S->>S: Verifies the signature, re-reads the status from the aggregator, compares amount + currency + reference
  S->>S: Marks it paid exactly once (event already processed = ignored)
  S-->>C: Confirmation (the client never decides that it has paid)
```

## The 10 rules (the `node .kit/kit.mjs scan` scanner checks some of them)
1. **Amount computed by the server** from the order in the database. The client sends an order id, never a price. *(scanner: PAY004)*
2. **Secret keys on the server only** (environment variables, secret manager). In the mobile app or the browser, only the public key (`pk_…`, the aggregator's public key). Never a secret in a `NEXT_PUBLIC_`, `EXPO_PUBLIC_` or `VITE_` variable. *(PAY001, PAY002: blocking)*
3. **Verified notification**: signature checked with the aggregator's documented method, on the raw body, in constant time; then **re-read the status** through the aggregator's API before delivering. Compare amount, currency and reference with the order. Details per aggregator: [references/notifications-et-verification.md](references/notifications-et-verification.md). *(PAY003)*
4. **Idempotency**: an idempotency key on creation; on receipt, store the event id and ignore an event already processed (unique constraint in the database). *(PAY005)*
5. **The client's return is not proof**: the "thank you" page or the SDK's return shows a "verifying" state until the verified notification arrives.
6. **Explicit states**: `created → pending → succeeded | failed | expired | cancelled | refunded`. Mobile money and bank transfers are **asynchronous** (the customer approves on their phone, sometimes for several minutes): plan for waiting, expiry and retry.
7. **Amounts as integers** (cents, or the unit itself for zero-decimal currencies such as XOF, XAF, JPY: rely on the aggregator's currency list). Never floating-point numbers for money. Currency always stored with the amount.
8. **Phone numbers in international format (E.164)** for mobile money; let the aggregator detect the operator when it offers to.
9. **Refunds and disputes** handled on the server, with an audit log. Some methods (wallets, mobile money) do not refund automatically: plan a payout or a manual procedure.
10. **Separate environments**: test keys in development, live keys in production only; a separate notification endpoint per environment.

## Digital goods in a mobile app
To sell **digital** content or a subscription used inside the app, the stores often require their own in-app purchase system, with exceptions that change by country and year. Physical goods and services (groceries, rides, delivery) go through the aggregator. Details and points to check: [references/achats-dans-les-applications.md](references/achats-dans-les-applications.md).

## Payment experience
- Amount, currency, fees and total shown **before** confirming; who pays the fees, without ambiguity.
- The customer's country's payment methods first (the aggregator often does this automatically).
- Mobile money: explain "Approve the request on your phone", show a countdown, offer "Resend the request".
- Failure: say whether the account was debited or not; offer another method.
- Receipt with reference, date, status; shareable.
See also `design-mobile-app` (money and trust section) and `ux-writing-microcopy`.

## Choosing and switching aggregators without rewriting everything
Isolate the aggregator behind an internal interface (`createPayment`, `verifyNotification`, `readStatus`, `refund`). The rest of the app knows only these functions and your own statuses. That makes it possible to add a second aggregator for a region or to switch during an outage.

## Verification before release
- [ ] `node .kit/kit.mjs scan` then `node .kit/kit.mjs gate`: no blocking PAY finding; PAY003 to PAY005 leads examined and confirmed or ruled out with the control named (method of `security-audit-reporting`).
- [ ] Automated tests: notification with an invalid signature → refused with no effect; the same notification twice → credited once; amount changed by the client → ignored; expired payment → order not delivered.
- [ ] End-to-end test in the aggregator's test mode, for each payment method offered (card, wallet, mobile money).
- [ ] `api-security-auditor` agent on the payment routes; `reviewer-code` on the diff.

## Limits
- Agents do not create a merchant account, accept terms or trigger any real payment: those actions belong to the user.
- Coverage, fees and store rules change: check the up-to-date official documentation before choosing.
