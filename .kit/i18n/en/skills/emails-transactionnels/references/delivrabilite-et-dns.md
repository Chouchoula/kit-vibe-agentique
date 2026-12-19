# Deliverability and DNS

Checked on 19 December 2026 against Google's sender guidelines and Microsoft's announcement. Email providers give the exact values to publish: copy theirs, not the examples below.

## The three records
| Mechanism | What it proves | Example record |
|---|---|---|
| SPF | Which servers may send for the domain | `notifications.example.com TXT "v=spf1 include:<provider domain> ~all"` |
| DKIM | The message is signed by the domain and wasn't altered | `<selector>._domainkey.notifications.example.com CNAME <provider value>` |
| DMARC | What to do with failing messages, and where to send reports | `_dmarc.example.com TXT "v=DMARC1; p=none; rua=mailto:dmarc@example.com"` |

**Alignment**: the domain visible in `From:` must match the domain validated by SPF (envelope) or by DKIM (`d=`). With a provider, set up a "custom sending domain" so the DKIM signature and return-path domain are yours.

## Raising DMARC
1. `p=none` with reports (`rua`): watch for 2 to 4 weeks which services send on your behalf.
2. Fix non-aligned sends (billing tool, CRM, website form…).
3. `p=quarantine`, then `p=reject` once everything is aligned. A domain at `p=reject` is much harder to spoof (phishing in your name).

## Major mailbox requirements
| Mailbox | Every sender | From 5,000 messages a day |
|---|---|---|
| Gmail (personal accounts) | SPF or DKIM, TLS, valid forward and reverse DNS, low spam rate | SPF + DKIM + DMARC (`p=none` minimum) aligned; one-click unsubscribe for commercial messages; spam rate below 0.3% (aim below 0.1%) |
| Outlook.com, Hotmail, Live | Recommended | SPF + DKIM + DMARC (`p=none` minimum, aligned) since 5 May 2025; non-compliant first to junk, then possible rejection (error `550 5.7.15`) |
| Yahoo, AOL | Recommended | Requirements close to Gmail's since 2024 |

## Reputation
- Start slowly on a new domain or IP (gradual ramp-up); transactional email, which people expect, helps build reputation.
- Never write to hard-bounced addresses; remove those who complain.
- Validate the address format at sign-up and confirm the address with a verification email.
- Follow Google Postmaster Tools (spam rate, authentication, compliance) and DMARC reports.

## Diagnosing an email in spam
1. Open the received original and read `Authentication-Results`: `spf=pass`, `dkim=pass`, `dmarc=pass`?
2. Is the `From:` domain aligned?
3. Does the content look like an ad (images only, capitals, shorteners, links to other domains)?
4. Does the same domain also send marketing with many complaints?
5. Gmail temporary refusal codes `4.7.x`: the cause is stated in the message (missing SPF, DKIM, DMARC…).
