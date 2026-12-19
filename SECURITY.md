# Security Policy

## Supported versions
| Version | Supported |
|---|---|
| 4.x | ✅ |
| < 4.0 | ❌ |

## Reporting a vulnerability
Please **do not open a public issue**. Use GitHub's private vulnerability reporting: *Security → Report a vulnerability* on [Chouchoula/kit-vibe-agentique](https://github.com/Chouchoula/kit-vibe-agentique/security/advisories/new).

Include: affected file and version, impact, reproduction steps, and a suggested fix if you have one. You will get an acknowledgement as soon as possible; we aim to publish a fix and an advisory within 30 days for confirmed issues.

## Scope
In scope: the CLI (`.kit/`), the guard hook, the security gate logic, the installers, and any instruction that could make an agent leak secrets or bypass its restrictions.

Out of scope: vulnerabilities in the AI tools themselves (Claude Code, Codex, Copilot), in third-party scanners, or in projects that use the kit.

## Important
The kit helps you find and prevent vulnerabilities; it does not guarantee their absence. The guard hook is a best-effort safety net on top of each tool's permission system, not a sandbox.
