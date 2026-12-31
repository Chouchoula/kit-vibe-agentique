<p align="center">
  <img src="docs/assets/banner.svg" alt="kit-vibe-agentique — Agent Command Center" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Chouchoula/kit-vibe-agentique/actions/workflows/ci.yml"><img src="https://github.com/Chouchoula/kit-vibe-agentique/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/agents-26-8A2BE2" alt="26 agents">
  <img src="https://img.shields.io/badge/skills-62-2ea44f" alt="62 skills">
  <img src="https://img.shields.io/badge/OWASP-ASVS%205.0-black" alt="OWASP ASVS 5.0">
  <img src="https://img.shields.io/badge/dependencies-0-success" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/lang-EN%20%7C%20FR-0a7ea4" alt="English and French">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-brightgreen" alt="Contributions welcome"></a>
</p>

<p align="center">
  <b>An AI dev team, a design team and a real security team for Claude Code, Codex and GitHub Copilot.</b><br>
  26 specialised agents · 62 skills (incl. Impeccable, UI UX Pro Max, Strix &amp; founder-skill) · 17 slash commands · a security gate that actually blocks · automatic user-experience tests.
</p>

<p align="center"><a href="https://chouchoula.github.io/kit-vibe-agentique/en/">🌐 Website</a> · <a href="README.fr.md">🇫🇷 Lire en français</a></p>

<p align="center">
  <a href="https://youtu.be/SUgIxGKtXP8"><img src="docs/assets/video-demo.png" alt="Watch the demo video: an example shop lets you buy without paying, and the kit finds and fixes it" width="80%"></a>
</p>
<p align="center"><b><a href="https://youtu.be/SUgIxGKtXP8">▶ Watch the demo: install it and see it work (2 min 46)</a></b></p>

<p align="center">
  <img src="docs/assets/demo.gif" alt="Demo: the kit's hook refuses cat .env and git push --force, then the security gate blocks git push because of a committed Stripe key, and opens once the key is revoked" width="100%">
</p>
<p align="center"><sub>Real output of the kit, replayed by <a href="docs/demo/">docs/demo/run-demo.py</a> (the Stripe key in the scenario is fake).</sub></p>

---

## Why this kit?

Most agent collections are folders of prompts. This one is an **operating system for AI-assisted development**:

| | Typical prompt pack | kit-vibe-agentique |
|---|---|---|
| Works in Claude Code, Codex **and** Copilot | one tool | ✅ one source → 3 native formats, generated |
| Audit agents really read-only | "please don't edit" | ✅ tool allow-lists, Codex `read-only` sandbox, Bash guard hook |
| Security gate | none | ✅ local CLI + Claude Code hook before `git push` + GitHub Actions |
| Security levels | none | ✅ L1 / L2 / L3 mapped to OWASP ASVS 5.0, SAMM 2.0, NIST SSDF 1.1 |
| Secrets protection | none | ✅ `.env` / keys denied, `git push --force` refused, `curl \| sh` refused |
| Validated & tested | rarely | ✅ `kit validate` + 58 automated tests on Linux, macOS, Windows |
| Design quality | generic "AI look" | ✅ design team + Impeccable, UI UX Pro Max, Anthropic frontend-design, Vercel guidelines |
| Dependencies | varies | ✅ core needs only Node.js ≥ 18 (UI UX Pro Max search uses Python 3) |

> **Bilingual.** Every agent, command and skill ships in **English** (`--lang en`) and **French** (default). Agents always **reply in your language**.

## Quick start (2 minutes)

From your project folder:

```bash
npx kit-vibe-agentique init --lang en
```

Just want to try it in Claude Code? Install it as a plugin (agents, skills and commands are namespaced `/kit-vibe-agentique:…`):

```text
/plugin install kit-vibe-agentique --marketplace Chouchoula/kit-vibe-agentique
```

The plugin's hook already blocks dangerous commands and unauthorised Strix runs, but the security profile, the release gate and the read-only lock on auditors' shell commands come with `init`: use `npx kit-vibe-agentique init` for real projects.

Or from a clone:

```bash
git clone https://github.com/Chouchoula/kit-vibe-agentique.git
cd kit-vibe-agentique

# macOS / Linux / Git Bash
./install.sh --project ../my-app --level L2 --lang en

# Windows PowerShell
.\install.ps1 -Project ..\my-app -Level L2 -Lang en
```

Then open `my-app` in your AI tool and type **`/start`**. That's it. (Without `--lang en`, you get the French version and the command is `/demarrer`.)

Installing never overwrites your files: if `AGENTS.md`, `.claude/settings.json` or `CLAUDE.md` already exist, the kit drops `*.kit.*` versions next to them for you to merge.

## What you get

### 🧭 Coordination
| Agent | Role |
|---|---|
| `orchestrateur` | plans, delegates independent work, integrates, runs tests, review and security gate |

### 🛠️ Development team
| Agent | Access | Role |
|---|---|---|
| `architecte` | write (docs only) | options, trade-offs, ADRs |
| `developpeur-backend-api` | write | endpoints, business logic, validation, auth |
| `developpeur-frontend-mobile` | write | React, Next.js, Vue, React Native, Flutter, accessibility |
| `ingenieur-base-donnees` | write | schema, reversible migrations, indexes, RLS |
| `ingenieur-devops` | write | CI/CD, Docker, IaC, observability, rollback |
| `qa-test` | write | unit, integration, E2E tests, bug reproduction |
| `reviewer-code` | **read-only** | independent review, blocking / important / suggestion |

### 🎨 Design team
| Agent | Access | Role |
|---|---|---|
| `directeur-artistique` | write | design lead: visual direction, `DESIGN.md` and tokens, delegates, quality bar ≥ 85/100 |
| `designer-ux` | write (docs) | user flows, information architecture, wireframes, usability heuristics |
| `designer-ui` | write | polished web screens and components (Tailwind, shadcn/ui…), all states |
| `designer-mobile` | write | thumb-friendly mobile screens, iOS & Material 3, offline, low-end phones, mobile money |
| `redacteur-ux` | write | microcopy: buttons, errors, empty states, localisation |
| `auditeur-design` | **read-only** | scores a UI out of 100, flags usability, accessibility and "AI slop" patterns |
| `testeur-experience` | write (`ux/`, `tests/ux/` only) | **launched automatically** when an app or screen is created: experience scanner, Playwright journeys per user profile (in a hurry, slow network, keyboard, zoom, wary of paying), simulated-user panel, deceptive patterns |

Bundled third-party design skills (unmodified, licences kept, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)):
[Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus · [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) by Next Level Builder · [frontend-design](https://github.com/anthropics/skills) by Anthropic · [web-design-guidelines](https://github.com/vercel-labs/agent-skills) by Vercel.

Bundled security skills: the 9 public skills of [Strix](https://github.com/usestrix/strix) (AI penetration testing, Apache-2.0). The kit's hook only lets Strix run when `security/security-profile.json` holds a valid, unexpired authorisation and every target is in scope; agents run it through `node .kit/kit.mjs strix -- …`, which applies the same checks on Codex and Copilot, and results feed the release gate via `node .kit/kit.mjs strix-import`. Strix's internal attack modules are **not** bundled.

### 🛡️ Security team (OWASP ASVS 5.0 · SAMM 2.0 · NIST SSDF 1.1)
| Agent | Access | Role |
|---|---|---|
| `auditeur-securite` | **read-only** | leads the audit, delegates, decides with the gate |
| `threat-modeler` | **read-only** | STRIDE, data-flow diagram, threat register |
| `security-architect` | **read-only** | trust boundaries, identity, tenancy, crypto |
| `sast-auditor` | **read-only** | Semgrep/CodeQL + manual sink-to-source review |
| `dependency-auditor` | **read-only** | CVEs and reachability, supply chain, licences |
| `secrets-auditor` | **read-only** | Gitleaks, history, front/mobile bundles (values never shown) |
| `api-security-auditor` | **read-only** | BOLA/IDOR, roles, JWT, rate limiting, webhooks |
| `database-security-auditor` | **read-only** | injections, RLS, privileges, PII, backups |
| `dast-pentest-auditor` | **read-only** | DAST only with a written, scoped, unexpired authorisation |
| `security-remediator` | write | fixes validated findings with regression tests |
| `security-report-auditor` | write (`security/` only) | evidence-based report + `findings.json` |

Full list with descriptions: [docs/INVENTORY.md](docs/INVENTORY.md).

### ⌨️ Slash commands (Claude Code `.claude/commands`, Copilot `.github/prompts`)
`/start` · `/plan` · `/implement` · `/design` · `/design-system` tokens & DESIGN.md · `/polish` · `/design-critique` UI score · `/review` · `/debug` · `/security-audit` · `/harden` 26-point security checklist · `/fix-security` · `/ship` · `/status` dashboard · `/test-experience`

`/test-skills` skill trigger tests · `/improve-agent` critique an agent or skill

French names (default install): `/demarrer` `/planifier` `/implementer` `/design` `/design-system` `/polir` `/critique-design` `/revue` `/debug` `/audit-securite` `/securiser` `/corriger-securite` `/livrer` `/statut` `/tester-skills` `/ameliorer-agent` `/tester-experience`.

Impeccable also adds its own `/impeccable` command (audit, critique, polish, typeset, animate…) in Claude Code.

### 📚 62 skills
**Design (12):** UI fundamentals, usability & UX laws, mobile app design, websites & landing pages, design systems & tokens, design critique, UX writing, motion, plus Impeccable, UI UX Pro Max, frontend-design and web-design-guidelines.

**User behaviour (4):** what app users like and why they leave (fast value, effort, trust, habits, deceptive patterns, with sources: Hooked, Tiny Habits, Laws of UX, NN/g, Baymard…), automatic experience tests, plus [founder-skill](https://github.com/Jakeschincariol/founder-skill)'s `founder-consumer` (100 simulated buyers) and `founder-pricing` (price range) by Jake Schincariol, MIT.

**Agent engineering:** designing agents & skills, and testing them (trigger tests, agent self-review) — see `/test-skills` and `/improve-agent`.

**Dev & security (44):** product framing, planning, architecture, API design, **user authentication** (Better Auth or managed services, Argon2id, safe sessions and cookies, passkeys and two-factor, password reset, attempt limiting, locked admin routes), **file uploads** (size and type checked on real content, private storage with signed URLs, image re-encoding), **push notifications** (FCM HTTP v1, APNs, Expo, Web Push, permission timing, token cleanup, no sensitive content), **transactional emails** (password reset, magic links, receipts: SPF/DKIM/DMARC, send queue, bounces, safe tokens, with a built-in scanner), **payments through aggregators** (Stripe, Adyen, PayPal, Flutterwave, Paystack, pawaPay, CinetPay, dLocal, Antom/Alipay+, Razorpay, Mercado Pago… cards, wallets and mobile money worldwide, with a built-in scanner), incremental implementation, testing, debugging, code review, accessibility, performance, observability, safe data migrations, Git & release, deployment, multi-agent orchestration, prompt engineering, plus 13 security skills (threat modelling, SAST, supply chain, secrets, API auth, data protection, DAST, reporting with severity calibration and closure discipline, remediation with fix verification, governance, incident response, secure architecture, and Supabase / Firebase / NestJS / Next.js checklists) and the 9 Strix skills.

## Example app

[`examples/mini-boutique`](examples/mini-boutique/README.en.md): a small shop with no dependencies and aggregator payment (simulator), 7 tests, and a "break it on purpose" exercise that shows the scanner and the gate react.

## The security gate

`node .kit/kit.mjs scan` runs gitleaks, Semgrep, OSV-Scanner and Trivy when installed — **or through their official Docker images when they are not** — plus three built-in scanners (no install). A dedicated gitleaks run also reads the **whole Git history**. Payments: payment secret key in app/browser code, secret in a `NEXT_PUBLIC_`/`EXPO_PUBLIC_` variable, unverified payment webhook, amount taken from the client, no idempotency. Emails: email API key in client code or a public variable, reset link built from the `Host` header, account enumeration in "forgot password", non-cryptographic token. Hardening (21 rules, DUR001–DUR021): debug mode in production, open CORS, unsafe cookies, SQL built from strings, raw HTML (XSS), weak password hashing, exposed files and secrets in served folders, unlimited uploads, missing security headers or HSTS, no rate limiting, unguarded admin routes, no CSRF protection, undocumented environment variables, unused packages, tracked or historical `.env` files and secrets left in Git history (values never copied into the report). `/harden` maps all 26 points of [docs/SECURITY-CHECKLIST.md](docs/SECURITY-CHECKLIST.md) to an agent, a skill and a check, then reports and fixes with tests — see the [mini shop audit](examples/mini-boutique/AUDIT-SECURITE.en.md).

```mermaid
flowchart LR
  A[Agents & scanners] -->|findings.json + SARIF| G{kit gate}
  P[security-profile.json<br>L1 / L2 / L3] --> G
  G -->|blocked| X[❌ push / deploy refused]
  G -->|open| OK[✅ ship]
  subgraph Enforced in
    H[Claude Code hook<br>before git push]
    CI[GitHub Actions<br>kit-security-gate.yml]
    CLI[node .kit/kit.mjs gate]
  end
```

| Rule | L1 | L2 | L3 |
|---|---|---|---|
| Exposed secret | block | block | block |
| Confirmed critical | block | block | block |
| Confirmed high | warn | block | block |
| Unconfirmed critical | warn | warn | block |
| Exception without approver or expired | block | block | block |

Exceptions are human decisions only: approver, justification, compensating controls and an expiry date in `security/findings.json`.

## The CLI ("Agent Command Center")

```bash
node .kit/kit.mjs status     # dashboard: team, profile, gate, scanners, Git
node .kit/kit.mjs doctor     # environment check (Node, AI CLIs, scanners)
node .kit/kit.mjs security   # show / change L1-L2-L3
node .kit/kit.mjs scan       # run installed scanners → SARIF
node .kit/kit.mjs gate       # exit code 1 if something blocks
node .kit/kit.mjs init <dir> # install into a project (--update to refresh)
node .kit/kit.mjs build      # regenerate the 3 agent formats from .kit/agents
node .kit/kit.mjs validate   # lint skills, agents, sync, profile
```

## Compatibility

| Tool | Agents | Skills | Commands | Enforcement |
|---|---|---|---|---|
| Claude Code | `.claude/agents` | `.claude/skills` | `.claude/commands` | tool lists, `disallowedTools`, Bash hook, permission rules |
| OpenAI Codex | `.codex/agents` | `.agents/skills` | — | `sandbox_mode = "read-only"` for auditors; Strix only through `node .kit/kit.mjs strix` |
| GitHub Copilot (VS Code, CLI, cloud agent) | `.github/agents` | `.agents/skills` | `.github/prompts` | `tools` restricted per agent, repository hook `.github/hooks/kit-guard.json` and agent-scoped hooks on read-only agents (same guard as Claude Code) |
| OpenCode and other Agent Skills clients | — | `.agents/skills` | — | `AGENTS.md` rules |

## Customise

Edit an agent in `.kit/agents/<name>.md` (one source), then `node .kit/kit.mjs build`. Add a skill in `.agents/skills/<name>/SKILL.md`. Run `npm run check` before committing. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Optional: Connect Tool

To let agents connect CLIs and MCP servers without ever seeing your secrets, you can add Servosity's open-source [Connect Tool](https://github.com/servosity/msp-skills) skill: `./install.sh --with-connect-tool`. It is **optional**; the kit works fully without it. See [docs/CONNECT-TOOL.md](docs/CONNECT-TOOL.md).

## Honest limits

- AI agents and scanners produce false positives and miss things. The kit **never** claims an app is "certified", "compliant" or "secure".
- The Bash guard hook is a best-effort safety net on top of permission rules, not a sandbox.
- Active security testing requires a written, scoped and time-limited authorisation in the profile.
- With `--lang en`, agents, commands and skills are in English, but the CLI's own messages, the guard hook's refusals and the security docs in `security/` are still in French for now (agents relay them in your language).

## Contributing

**First contribution? You are welcome here — no experience required.** English and French both work.

- **Pick a task**: [ten ready-to-take tasks](docs/FIRST-CONTRIBUTIONS.md) (trigger cases, scanner rules, translations, new skills) and the [`good first issue`](https://github.com/Chouchoula/kit-vibe-agentique/labels/good%20first%20issue) label.
- **Start in 15 minutes**: fork, `npm run check` (nothing to install), change, pull request — step by step in [CONTRIBUTING.md](CONTRIBUTING.md).
- **New skill, agent or command**: `node .kit/kit.mjs new skill <name>` creates the French and English skeleton; `validate` refuses it until every part is written.
- **Help**: open your pull request as a draft and ask in it. A maintainer answers within a week, and your first issue or pull request gets a welcome message.

Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Chouchoula and contributors.

If this kit saves you time, ⭐ the repo: it helps others find it.
