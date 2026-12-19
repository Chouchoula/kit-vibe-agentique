# Providers and tools

Starting list, checked on 19 December 2026. Offers and prices change: compare on the official sites. Prices are deliberately not listed.

## Email API providers
| Provider | Strengths | To check |
|---|---|---|
| Postmark | Transactional specialist, well-regarded deliverability, separate transactional and marketing streams | Strict policy on marketing content |
| Resend | Modern API, React Email integration, quick to start | Track record, high volumes |
| Amazon SES | Very low cost at high volume, built into AWS | Everything else must be built (logs, bounces, templates); leaving the "sandbox" mode must be requested |
| Mailgun | API and SMTP, inbound email, EU and US regions | Limited free tier |
| Brevo | Transactional, marketing and SMS in one tool, European company | Keep transactional and marketing domains apart |
| Twilio SendGrid | High volume, ecosystem | No permanent free tier anymore |
| Mailjet | European, visual templates | — |

Selection criteria: data region (GDPR), signed webhooks for bounces and complaints, custom sending domain (aligned DKIM), logs, test mode, SDK for your language, support.

## Tools
| Tool | Use |
|---|---|
| Mailpit | Local SMTP server that captures emails and shows them in a web interface: tests without sending anything |
| Nodemailer | SMTP sending from Node.js |
| React Email, MJML | Write HTML templates that work in mail clients |
| Google Postmaster Tools | Spam rate, authentication and compliance towards Gmail |
| DMARC reports (report aggregators) | See who sends on your behalf |
