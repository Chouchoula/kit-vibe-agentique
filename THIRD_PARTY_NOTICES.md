# Third-party notices

kit-vibe-agentique is MIT-licensed. It bundles the following third-party Agent Skills **unmodified**, each under its own license, which is kept inside the skill folder. Versions are pinned in [`.kit/vendor.json`](.kit/vendor.json).

| Skill | Author | License | Source (pinned commit) |
|---|---|---|---|
| `impeccable` | Paul Bakaus | Apache-2.0 (`LICENSE`, `NOTICE.md`) | https://github.com/pbakaus/impeccable @ `e27f603` |
| `ui-ux-pro-max` | Next Level Builder | MIT (`LICENSE`) | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill @ `babcba7` |
| `frontend-design` | Anthropic | Apache-2.0 (`LICENSE.txt`) | https://github.com/anthropics/skills @ `c82f95b` |
| `web-design-guidelines` | Vercel | MIT, as declared in the upstream README (`LICENSE`) | https://github.com/vercel-labs/agent-skills @ `18e8440` |
| `founder-consumer`, `founder-pricing` (2 of the 11 skills of the `founder-skill` plugin) | Jake Schincariol | MIT (`LICENSE`, copied from the repository root) | https://github.com/Jakeschincariol/founder-skill @ `fd9385b` |
| `penetration-testing-with-strix`, `web-app-penetration-testing`, `api-security-testing`, `find-security-vulnerabilities-in-code`, `owasp-top-10-testing`, `application-security-testing`, `fix-security-vulnerabilities-with-strix`, `ci-security-scanning-with-strix`, `managed-pentesting-with-strix` | usestrix (Strix) | Apache-2.0 (`LICENSE`, copied from the repository root; the project ships no NOTICE file) | https://github.com/usestrix/strix/tree/main/skills @ `352d8da` |

Changes made by kit-vibe-agentique: none to the files. The folder `ui-ux-pro-max/scripts/tests` was omitted. For Claude Code, the Claude-specific variant published by the Impeccable project (`.claude/skills/impeccable`) is used, stored in `.kit/overrides/claude-skills/impeccable`.

Impeccable's `NOTICE.md` lists further third-party material it contains (platform design references derived from ehmo's MIT-licensed `platform-design-skills`, and fonts under the SIL Open Font License).

## Strix: what is and is not bundled
Only the 9 public skills from the repository's `skills/` folder are bundled. They drive the Strix CLI, an AI penetration-testing tool that runs real attack agents in Docker with the user's own LLM key. Strix's internal modules (`strix/skills/**`: vulnerability playbooks, payloads, technology attack notes) are **not** bundled.

The kit's own texts `security-audit-reporting/references/calibration-et-cloture.md`, `security-findings-remediation/references/verification-des-correctifs.md` and the `securite-par-technologie` skill are original French texts written for this kit. They restate, in defensive form and without attack techniques, analysis principles published in Strix's `strix/skills/analysis` and `technologies`/`frameworks` modules (Apache-2.0), which are credited here.

## Runtime behaviour to be aware of
- **Impeccable**: `scripts/impeccable` downloads a platform-specific engine binary from the project's GitHub releases the first time it runs, and verifies it against `scripts/engine-checksums.txt`.
- **UI UX Pro Max**: `scripts/search.py` runs locally with Python 3, with no network access and no dependency.
- **founder-consumer / founder-pricing**: `panel.py` and `van_westendorp.py` run locally with Python 3.8+, standard library only, no network. `founder-consumer` launches one sub-agent per simulated buyer (100 by default, 20 with `--quick`) and writes into the project's `founder/` folder. `founder-pricing` step 3 calls `founder-cfo`, which is not bundled: install the full plugin (`/plugin marketplace add Jakeschincariol/founder-skill`) to use it.
- **Strix**: the skills tell the agent to run `strix`, which needs Docker and sends prompts to the LLM provider configured by the user. `strix cloud` commands talk to app.strix.ai (account, credits, optional source upload). In the kit, the PreToolUse hook blocks any scan without a valid authorisation in the security profile, any target outside `scope`, runs without `-n` or `--max-budget`, credentials on the command line, `strix cloud billing`, token creation, and source uploads that skip the human review step. `.claude/settings.json` asks before any `strix cloud` command.

## Design principles in the kit's own skills
The `comportement-utilisateurs` and `tests-experience-automatiques` skills are original texts too; their sources (books, sites, videos) are listed in `comportement-utilisateurs/references/sources.md`. The `founder-consumer` panel inspired the kit's own user panel script (`panel-utilisateurs.mjs`), written separately for usage testing; no code was copied.

The `design-*`, `ux-*` and `motion-*` skills written for this kit are original texts. They summarise widely taught design principles (visual hierarchy, usability heuristics, platform guidelines, WCAG); they do not reproduce the books or videos listed in `docs/DESIGN-RESSOURCES.md`, which are recommended further reading.
