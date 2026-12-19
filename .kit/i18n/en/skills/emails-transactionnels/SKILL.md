---
name: emails-transactionnels
description: Send an app's transactional emails (address verification, password reset, magic link, one-time code, receipt, order confirmation, security alert) reliably and safely - email API provider, SPF, DKIM and DMARC, send queue, bounces and complaints, safe tokens, readable and accessible templates, local testing. Use to add or review an email send, when emails land in spam, or to prepare going to production.
---

# Transactional emails

## The principle
A transactional email is **triggered by a user action or an event on their account** and is useful to them right away: verify their address, reset a password, get a receipt, be warned about an unusual sign-in. It must arrive **fast, in the inbox**, and never become a weapon for an attacker (poisoned link, guessable token, information leak).

It differs from **marketing** email (newsletters, promotions), which needs consent and one-click unsubscribe. The two never go out through the same stream: a high complaint rate on marketing would push password emails into spam.

## What Gmail, Yahoo and Microsoft require (checked on 19 December 2026)
- **Every sender** to Gmail: SPF **or** DKIM, a TLS connection, valid forward and reverse DNS, a low spam rate.
- **More than 5,000 messages a day** to Gmail (since February 2024) or to Outlook.com, Hotmail and Live (since 5 May 2025): SPF **and** DKIM **and** DMARC (at least `p=none`), with a `From:` domain **aligned** with SPF or DKIM. At Microsoft, non-compliant messages first go to junk, then may be rejected.
- For commercial messages: one-click unsubscribe (`List-Unsubscribe` and `List-Unsubscribe-Post` headers) and requests handled quickly.
- Keep the spam complaint rate below 0.1% (Google) and never reach 0.3%.
Set up SPF, DKIM and DMARC **from the first send**, even at low volume: it is what gets you into the inbox. Details and DNS records: [references/delivrabilite-et-dns.md](references/delivrabilite-et-dns.md).

## Architecture
```mermaid
flowchart LR
  A[User action] --> S[Server: builds the message]
  S --> Q[(Send queue)]
  Q --> W[Send job: retries, idempotency key]
  W --> P[Email API provider]
  P --> B[Recipient's inbox]
  P -- signed notifications --> H[Server: bounces, complaints, delivered]
  H --> L[(Suppression list)]
```
1. **Always from the server.** The provider's API key stays in the server's environment variables; never in the mobile app, the browser or a `NEXT_PUBLIC_` variable (scanner rules MAIL001 and MAIL002).
2. **Through a send queue** (background job): the user's request must not wait for the provider; retries with increasing delay; an **idempotency key** so the same receipt isn't sent twice.
3. **Behind an internal interface** (`sendEmail({ to, template, data })`) so the provider can be swapped; choosing a provider: [references/fournisseurs-et-outils.md](references/fournisseurs-et-outils.md).
4. **Provider notifications** (bounce, complaint, delivered) received by a webhook **whose signature is verified**, as for payments. An address that hard-bounced or complained goes on a **suppression list**: never write to it again.
5. **Logs without content**: message id, template, status, timestamp; never the email body or the token.
6. **A dedicated subdomain** (`notifications.example.com` for transactional, another for marketing) to keep reputations apart.

## Link and code security
| Rule | Why |
|---|---|
| Cryptographic random token of at least 128 bits (`crypto.randomBytes(32)`) | A guessable token gives access to the account (MAIL005). |
| Store the token's **hash** (SHA-256), never the token | A database leak doesn't give valid links. |
| Single use, short expiry (15 to 60 minutes for a reset), invalidated after a password change | Limits the attack window. |
| Link built from a **configured base address** (`APP_URL`), never from the `Host` header | Otherwise an attacker has a link to their domain sent and steals the token (MAIL003). |
| Same answer whether the account exists or not ("If an account exists, an email has been sent") | Doesn't reveal who has an account (MAIL004). |
| Rate limiting per address and per IP | Prevents inbox bombing and code guessing. |
| User data **escaped** in HTML, line breaks removed from headers | Prevents content and header injection. |
| Never a password, key or full sensitive data in an email | An email travels and stays stored. |
| An alert sent to the **old** address when the email or password changes | The user can react to a takeover. |

Email catalogue, content and sample code (in French): [references/modeles-et-securite.md](references/modeles-et-securite.md).

## Content that arrives and gets read
- A recognisable sender (`Mini shop <orders@notifications.example.com>`), a reply address someone reads; no aggressive `noreply`.
- A subject that says what is happening ("Your sign-in code: 482913", "Receipt for order #1042"), preview text filled in.
- A **plain-text** version besides the HTML; simple HTML, about 600 px wide, `lang`, alternative texts, enough contrast, readable in dark mode and without images.
- One main action, as a button **and** a text link; links on your own domain, never a URL shortener.
- The user's language; dates, amounts and currencies formatted for them (see `ux-writing-microcopy`).

## Test
- **Locally**, capture emails without sending anything: Mailpit (test SMTP server, port 1025, web interface on 8025), or the provider's test mode.
- **Automated tests**: the template renders the data (and escapes it), the link uses `APP_URL`, the token is single-use and expires, the "forgot password" answer is identical for an unknown account.
- **Before production**: check SPF, DKIM and DMARC with the provider's tool; send to Gmail, Outlook and Yahoo and read the `Authentication-Results` headers; follow Google Postmaster Tools.
- `node .kit/kit.mjs scan` runs the `emails` scanner (rules MAIL001 to MAIL005) with the others.

## Out of scope
Marketing campaigns (consent, segmentation, unsubscribe) and fallback SMS or WhatsApp messages belong to other tools; if a code must arrive even without email, plan a second channel through a messaging aggregator.

## Limits
Mailbox rules and provider offers change: check their current documentation before going to production. Agents don't create accounts with a provider and don't change DNS: those actions belong to the user.
