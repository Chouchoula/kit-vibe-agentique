# First contributions

Ten ready-to-take tasks, picked from the kit's real gaps. Each one is also published as a GitHub issue ([good first issues](https://github.com/Chouchoula/kit-vibe-agentique/labels/good%20first%20issue)). Comment on the issue to claim it, then follow [CONTRIBUTING.md](../CONTRIBUTING.md).

Your idea is not on the list? Open an "Idea" or "New skill" issue: we discuss it before you start, so you don't waste your time.

### 1. Trigger cases for 7 security skills
Level: beginner · labels: `good first issue`, `evals`

These skills have no trigger case. For each, add 2 realistic requests to `.kit/evals/declenchement.json` (in French) and their translation to `.kit/i18n/en/evals/declenchement.json`. Done when `npm run check` passes with 14 cases added per language.

### 2. Trigger cases for development skills
Level: beginner · labels: `good first issue`, `evals`

Bring each of these skills to at least 2 trigger cases, in French and English. Done when `npm run check` passes.

### 3. Scanner: open CORS in Python
Level: beginner · labels: `good first issue`, `scanner`

Extend rule DUR002 to Flask-CORS and FastAPI `CORSMiddleware` (wildcard origin with credentials), with a triggering and a passing test case.

### 4. Scanner: unlimited uploads in Python
Level: beginner · labels: `good first issue`, `scanner`

Extend rule DUR009 to Flask (`request.files` without `MAX_CONTENT_LENGTH`) and FastAPI (`UploadFile` read whole without size check), with tests.

### 5. Translate the README into Portuguese or Spanish
Level: beginner · labels: `good first issue`, `traduction`

Create `README.pt.md` or `README.es.md` from `README.md` and link it at the top of `README.md` and `README.fr.md`, next to the existing language link. One language per pull request.

### 6. Demo GIF of /harden
Level: beginner · labels: `good first issue`, `documentation`

Using the scripts in `docs/demo`, make a short GIF of `scan` then `gate` on a copy of the mini shop with one flaw put back, in French and English.

### 7. New skill: offline-first apps
Level: intermediate · labels: `help wanted`, `skill`

Create an offline-first skill (local storage, pending action queue, sync and conflicts, service worker, network status, airplane-mode tests) with `kit new skill`, attached to the mobile agents, with trigger cases in both languages.

### 8. New skill: app internationalisation
Level: intermediate · labels: `help wanted`, `skill`

Create an internationalisation skill (translation files, ICU plurals, date/number/currency formats including CFA franc, RTL, text expansion, tests), attached to the front-end and UX writer agents.

### 9. Second example app: API with user accounts
Level: intermediate · labels: `help wanted`, `exemple`

Create `examples/mini-comptes`, a small API applying the `authentification-comptes` skill, with tests and a `/harden` report like the mini shop's.

### 10. CI: lint the PowerShell scripts
Level: beginner · labels: `good first issue`, `ci`

The install-script lint job only checks that the three `.ps1` scripts parse. Add a PSScriptAnalyzer pass (Warning and Error) and fix what it reports.
