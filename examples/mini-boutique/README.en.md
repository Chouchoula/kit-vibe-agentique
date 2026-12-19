# Mini shop — example app

English · [Français](README.md)

A small online shop with **no dependencies** (Node 18 or later) that shows what the kit checks and blocks. Payment goes through an **aggregator simulator**: no merchant account, no network, no real money. The code and the interface are in French, as in the kit's default language.

What the example applies (skill `paiements-agregateurs`):

| Rule | Where to see it |
|---|---|
| The server computes the amount from the catalogue | `server/catalogue.mjs`, `creerCommande` in `server/app.mjs` |
| The payment notification is verified (constant-time HMAC signature on the raw body) | `verifierNotification` in `server/paiements/simulateur.mjs` |
| The status is re-read from the aggregator; amount and currency are compared with the order | `recevoirNotification` in `server/app.mjs` |
| A notification received twice credits once | `evenementsTraites` in `server/app.mjs` |
| The interface shows "paid" only after re-reading the status on the server | `public/app.js` |
| The aggregator sits behind an internal interface | `server/paiements/index.mjs` |

## Run

```bash
cd examples/mini-boutique
npm start      # http://localhost:3000
npm test       # 7 tests: amount, signature, idempotency, refusal, amount mismatch, headers
```

**Journeys per profile (optional, Playwright)**: 7 tests that play the order like a user in a hurry on a small screen, on a slow network, keyboard only, with reduced motion, etc. (skill `tests-experience-automatiques`).

```bash
npm install                 # installs @playwright/test (dev dependency)
npx playwright install chromium
npm run test:ux
# Filtered network? Use an installed Chrome:
CHROME_PATH=/usr/bin/google-chrome npm run test:ux
```

## Install the kit into the example and run the gate

Copy the folder elsewhere (so you don't change the repository), then:

```bash
npx kit-vibe-agentique init --lang en
node .kit/kit.mjs scan
node .kit/kit.mjs gate               # ✔ no blocking finding
```

## Break it on purpose

1. **Amount from the client.** In `server/app.mjs`, replace `montant: panier.total,` with `montant: demande.montant ?? panier.total,`. Run `scan` then `gate`: the scanner reports lead **PAY004** (to confirm in review; not blocking at L2).
2. **Secret key in the browser.** Add to `public/app.js` a line `const key = 'sk_live_` followed by any 24 characters `';`. Run again: **PAY001** counts as a secret, the gate **blocks the release** (exit code 1) and the hook blocks `git push` in Claude Code.
3. Undo your changes: the gate goes green again.

## Limits

In-memory data (lost on restart), no authentication, a simulator instead of an aggregator: a demo, not a production base.
