# Contributing

Thanks for helping! Contributions in **English or French** are welcome. Agent and skill instructions are written in French.

## Setup
```bash
git clone https://github.com/Chouchoula/kit-vibe-agentique.git
cd kit-vibe-agentique
npm run check   # build + validate + tests (Node.js >= 18, no dependency to install)
```

## Where things live
| You want to… | Edit | Then |
|---|---|---|
| Change or add an agent | `.kit/agents/<name>.md` | `node .kit/kit.mjs build` |
| Change or add a slash command | `.kit/commands/<name>.md` | `node .kit/kit.mjs build` |
| Change or add a skill | `.agents/skills/<name>/SKILL.md` | `node .kit/kit.mjs build` |
| Change CLI, gate or hook | `.kit/lib/*.mjs`, `.kit/hooks/guard.mjs` | add a test in `tests/` |

Never edit generated files (`.claude/agents`, `.claude/commands`, `.claude/skills`, `.codex/agents`, `.github/agents`, `.github/prompts`, `docs/INVENTORY.md`): CI fails if they are out of sync.

## Quality rules
- **Agents**: front matter `name`, `description` (when to use it), `category` (`coordination`/`dev`/`security`), `access` (`read-only`/`write`), `skills`; sections `## Mission` and `## Livrable` are mandatory. Instructions must be specific to the agent.
- **Skills**: front matter on line 1, `name` equal to the folder name (lowercase, hyphens), `description` of 40–1024 characters saying *what* and *when*; under 500 lines, long material in `references/`.
- **Security**: never weaken a default (secret and critical gates stay `block`, exceptions need a human approver). No offensive tooling, no real secrets, not even fake-looking ones that match common key patterns.
- **Code**: zero runtime dependencies, Node.js 18 compatible, works on Windows, macOS and Linux.

## Pull requests
1. One topic per PR, with a clear description and how you tested it.
2. `npm run check` passes.
3. Update `CHANGELOG.md` under `[Non publié]`.
4. Use Conventional Commits (`feat:`, `fix:`, `docs:`, `security:`…).

## Code of conduct
By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
