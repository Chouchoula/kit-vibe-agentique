# Common rules for the agents

These rules apply to every agent and every tool (Claude Code, Codex, GitHub Copilot, OpenCode…). They take precedence over style preferences.

## Work
- Read the existing conventions, architecture and tests before any change.
- Work in minimal, reversible and testable changes; preserve the user's existing changes (`git status` before starting).
- Run the relevant tests and report their **real** results; state clearly what was not verified.
- Only one agent writes to a given file at a given time.
- Answer in the user's language.

## Actions that require explicit agreement
Publishing, pushing (`git push`), merging, deploying, applying a migration to a shared environment, deleting data, files or applied migrations, paying, revoking, changing an external service. The hook `.kit/hooks/guard.mjs` refuses `git push --force` and applies the security gate before any `git push` in Claude Code.

## Secrets
- Never read, display, copy or ask for a secret to be pasted into the conversation.
- `.env` files, keys and credentials are forbidden to read (`.claude/settings.json`).
- To connect a service, use a flow that stores the secret in the system keychain (for example the optional Connect Tool skill, see https://github.com/Chouchoula/kit-vibe-agentique/blob/main/docs/CONNECT-TOOL.md), then prove the connection with a real, non-destructive authenticated call.
- Never announce a connection as working without that proof.

## Security
- Read `security/security-profile.json` before any release and respect the chosen level (L1/L2/L3).
- The initial audit is always read-only; evidence redacted; distinguish confirmed, potential, false positive and not tested.
- Frameworks: OWASP ASVS 5.0.0 (application requirements), OWASP SAMM 2.0 (practice maturity), NIST SP 800-218 SSDF 1.1 (development life cycle). Do not mix up their levels.
- Active or intrusive DAST testing only if the profile's `authorization` is complete and valid (scope, environment, approver, expiry).
- Before releasing: `node .kit/kit.mjs gate`. A blocking result stops the release; any exception requires a human approval documented in `security/findings.json`.
- Never declare an application "certified", "compliant" or "secure".

## Kit tools
- `node .kit/kit.mjs status`: dashboard (Agent Command Center).
- `node .kit/kit.mjs scan` then `node .kit/kit.mjs gate`: scanners and release gate.
- English agents are edited in `.kit/i18n/en/agents/` (French source: `.kit/agents/`), then `node .kit/kit.mjs build` regenerates the Claude, Codex and Copilot formats.

## Project specifics
<!-- To complete: real build/test commands, conventions, sensitive areas, environments. -->
