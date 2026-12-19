# Aggregators by region

Starting list, checked on 19 December 2026 against the aggregators' websites and documentation. Countries, payment methods and fees change: **confirm in the official documentation and with the aggregator** (coverage does not guarantee that the merchant account will be accepted). Fees are deliberately not listed.

## Global (cards, Apple Pay, Google Pay, many local methods)
| Aggregator | Strengths | To check |
|---|---|---|
| Stripe | very complete API and tooling; cards, wallets, Alipay and WeChat Pay (customers in mainland China) for accounts opened in certain countries of North America, Europe and Asia-Pacific; Africa through Paystack | countries where the business can open an account |
| Adyen | large volumes, a great many local methods, a single contract | entry thresholds |
| PayPal / Braintree | PayPal wallet recognised worldwide, cards | countries where funds can be received |
| Checkout.com | international businesses, Middle East | minimum volume |

## Africa (mobile money, cards)
| Aggregator | Announced coverage | Note |
|---|---|---|
| Flutterwave | many African countries, cards and mobile money | check each local method per country |
| Paystack (Stripe group) | Nigeria, Ghana, Kenya, South Africa, Côte d'Ivoire… | strong on cards and English-speaking markets |
| pawaPay | mobile money in about twenty sub-Saharan African countries (including Congo-Brazzaville, DRC, Cameroon, Côte d'Ivoire, Senegal, Kenya, Ghana, Nigeria…), collections, payouts and refunds | mobile money specialist, not cards |
| CinetPay | about ten French-speaking African countries (WAEMU, CEMAC, DRC, Guinea), mobile money and cards | fraud incidents affecting merchant funds were reported by the press in 2025: check payout times and plan a fallback |
| FedaPay, Kkiapay, PayDunya, Bizao, Hub2 | French-speaking West Africa | more regional coverage |

## Asia
| Aggregator | Coverage | Note |
|---|---|---|
| Antom (Ant International) / Alipay+ | Alipay+ bundles about fifty wallets from Asia and elsewhere (Alipay, Southeast Asian and Korean wallets…) behind a single integration | Alipay ≠ Alipay+: Alipay mainly targets customers in mainland China |
| Stripe, Adyen | Alipay, WeChat Pay, UnionPay for Chinese customers | depending on the account's country |
| Razorpay | India (UPI, cards, wallets) | |
| Xendit | Indonesia, Philippines, Southeast Asia | |
| 2C2P, PayMongo | Southeast Asia, Philippines | |

## Latin America
| Aggregator | Coverage | Note |
|---|---|---|
| Mercado Pago | Brazil, Argentina, Mexico, etc. | widely used wallet |
| dLocal | about sixty emerging markets (Latin America, Africa, Middle East, Asia), more than 1,000 payment methods, settlement in US dollars possible | aimed at businesses |
| EBANX | Brazil and Latin America | |

## Europe
| Aggregator | Strengths |
|---|---|
| Mollie | European methods (iDEAL, Bancontact, SEPA…), simple to integrate |
| Stripe, Adyen | complete European coverage |

## Subscriptions and mobile apps
| Tool | Role |
|---|---|
| RevenueCat | handles Apple and Google in-app purchases (and the web) behind a single API; it is not a card aggregator |
| Paddle, Lemon Squeezy | "merchant of record" for software and SaaS: they also handle worldwide VAT |

## How to choose
1. List the customers' countries and each one's share.
2. For each country, note the 2 or 3 most used payment methods.
3. Choose the aggregator that covers the most sales; add a second only if an important region is not covered.
4. Check: countries where **your business** can open the account, settlement currencies, payout time, refunds, payouts, status API, signed notifications, test mode, reliability track record.
