# Contributing

Thanks for helping! **No experience required**: many people here are not professional developers, and a typo fix or a test case is a real contribution. English and French are both welcome (version française : [CONTRIBUTING.fr.md](CONTRIBUTING.fr.md)).

## Your first contribution in 15 minutes
1. Pick an issue labelled [`good first issue`](https://github.com/Chouchoula/kit-vibe-agentique/labels/good%20first%20issue), or one from [docs/FIRST-CONTRIBUTIONS.md](docs/FIRST-CONTRIBUTIONS.md). Comment "I'll take it" so nobody else starts it.
2. Fork the repository on GitHub, then:
   ```bash
   git clone https://github.com/<you>/kit-vibe-agentique.git
   cd kit-vibe-agentique
   git switch -c my-change
   npm run check      # build + validate + tests — Node.js 18 or later, nothing to install
   ```
3. Make your change, run `npm run check` again, commit, push, and open a pull request. The template lists what to check.

Stuck? Open the pull request as a **draft** and ask your question in it: that is the quickest way to get help.

## Create a skill, agent or command
Don't start from a blank page:
```bash
node .kit/kit.mjs new skill offline-maps            # French + English skeleton
node .kit/kit.mjs new agent offline-tester --categorie dev --acces read-only
node .kit/kit.mjs new commande hors-ligne --en offline
```
Every part to write is marked `À COMPLÉTER` / `TO COMPLETE`. `node .kit/kit.mjs validate` refuses the change while one is left, so no empty skeleton gets merged. Then:
1. **Skill**: add at least two trigger cases to `.kit/evals/declenchement.json` and the same number to `.kit/i18n/en/evals/declenchement.json` (realistic requests that should load it).
2. **Attach** the skill to the agents that need it: same `skills:` list in `.kit/agents/<agent>.md` and `.kit/i18n/en/agents/<agent>.md`.
3. `node .kit/kit.mjs build`, then `npm run check`.

## Where things live
| You want to… | Edit | Then |
|---|---|---|
| Change or add an agent | `.kit/agents/<name>.md` + `.kit/i18n/en/agents/<name>.md` | `node .kit/kit.mjs build` |
| Change or add a command | `.kit/commands/<name>.md` + `.kit/i18n/en/commands/<name>.md` | `node .kit/kit.mjs build` |
| Change or add a skill | `.agents/skills/<name>/` + `.kit/i18n/en/skills/<name>/` | `node .kit/kit.mjs build` |
| Add or fix a scanner rule | `.kit/lib/*-scan.mjs` | a "bad" and a "good" fixture in `tests/kit.test.mjs` |
| Change CLI, gate or hook | `.kit/lib/*.mjs`, `.kit/hooks/guard.mjs` | a test in `tests/` |

Never edit generated files (`.claude/agents`, `.claude/commands`, `.claude/skills`, `.codex/agents`, `.github/agents`, `.github/prompts`, `docs/INVENTORY.md`, `.claude-plugin/`): CI fails if they are out of sync. Never modify third-party skills listed in `.kit/vendor.json` (Impeccable, UI UX Pro Max, Strix, founder-skill…): update them from their source.

## Quality rules
- **French source, English translation**: agent and skill instructions are written in French; every own agent, command, skill file and trigger case has its English version in `.kit/i18n/en/`, with identical settings. Can't write one of the two languages? Say so in the pull request: a maintainer or another contributor will translate.
- **Skills**: `name` equal to the folder name (lowercase, hyphens); `description` of 40–1024 characters saying *what* and *when* ("Use when…"); under 500 lines, long material in `references/`; concrete, checkable rules; facts that change (prices, APIs, laws) carry the date they were checked and their source.
- **Agents**: `## Mission` and `## Livrable` (`## Deliverable` in English) are mandatory; instructions specific to the agent; say what it never does.
- **Scanner rules**: every rule has a test that triggers it and a test proving it stays quiet on correct code, and must not fire on the kit itself or on `examples/mini-boutique`. A false positive is a bug: report it with the "Scanner" issue form.
- **Security**: never weaken a default (secret and critical gates stay `block`, exceptions need a human approver). No offensive tooling or exploit payloads, no real secrets, not even fake ones matching common key patterns (build them in pieces in tests).
- **Code**: zero runtime dependencies, Node.js 18 compatible, works on Windows, macOS and Linux (CI checks all three).

## Pull requests
1. One topic per pull request, a clear description and how you tested it.
2. `npm run check` passes.
3. `CHANGELOG.md` updated under `[Non publié]` (in French or English).
4. Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `security:`…

A maintainer answers within a week. We review the change, not the person: suggestions are proposals, and you may disagree.

## Reporting a vulnerability
Not in a public issue: use [private reporting](https://github.com/Chouchoula/kit-vibe-agentique/security/advisories/new) (see [SECURITY.md](SECURITY.md)).

## Code of conduct
By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
