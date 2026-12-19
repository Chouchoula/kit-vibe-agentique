# Project instructions for Claude Code

@AGENTS.md

## Before coding
- Discover the repository and its Git status; read the local conventions and the tests.
- Define the acceptance criteria and a short plan.
- For a risky or multi-layer change, ask for approval before executing.

## Kit tools
- Specialised agents: `.claude/agents/` (read-only for review and audit).
- Skills: `.claude/skills/` (copy of `.agents/skills/`).
- Commands: `/start`, `/plan`, `/implement`, `/review`, `/debug`, `/security-audit`, `/fix-security`, `/ship`, `/status`, `/design`, `/design-critique`, `/polish`, `/design-system`.
- Dashboard: `node .kit/kit.mjs status`. Release gate: `node .kit/kit.mjs gate`.

## Security
No destructive, production, publishing or deployment action without explicit authorisation. The hook `.kit/hooks/guard.mjs` applies the security gate before `git push`.

## Project specifics
<!-- To complete: build/test commands, conventions, sensitive areas. -->
