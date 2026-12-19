# Verifying that a fix really closes the vulnerability

Method written for the kit from the verification principles published by the Strix project (usestrix/strix, Apache-2.0), reworded.

## Order of judgement (never sacrifice a criterion for a later one)
1. **The fix closes the vulnerability** on the reported path.
2. **It closes it everywhere** the same invariant is at stake.
3. **It does not break legitimate use.**
4. **It passes the repository's checks** (tests, lint, types, build).
5. Only then: it is small and clean.

A shorter fix that closes only half the paths is a bad fix.

## Before changing anything
- **Write the invariant in one sentence**: "Only the owner of the order can read, change or delete it." Everything else is checked against this sentence.
- **Coverage inventory**: list every path that touches the same invariant. Examples:
  - exposed secret or personal data: every other place where the same value goes out (logs, exports, error responses, client bundles);
  - race, replay, double spending: every path that writes the same resource;
  - missing limit: every other route that checks the same thing (login, reset, code verification).
- **Who uses this code today**: internal callers, jobs, mobile clients, integrations. What changes for them must be known before the merge.

## What the fix asks of others
Put it in one of these three categories and write it in the report:
- **Refuses only the attacker**: no legitimate caller changes. Ideal.
- **Requires an action from the operator**: new environment variable, secret rotation, setting. List it.
- **Forces a legitimate caller to change**: new parameter, different HTTP status. Name the callers and the steps to follow.

## The five verification gates
1. **Applicability**: reread the final diff. Nothing unrelated to the vulnerability (no opportunistic refactoring, no generated files by mistake).
2. **Closure**: replay the reported operation on the fixed code (automated test preferably, or a new run of the tool that found it: `node .kit/kit.mjs scan`, or Strix run again on the same target when the authorisation is valid). It must fail, for the right reason.
3. **Coverage**: the invariant holds on every path in the inventory.
4. **Preserved behaviour**: the legitimate case goes through the same path and succeeds.
5. **Repository checks**: run them, do not reason in their place.

## Execution
- Work on a copy (branch or `git worktree`); do not touch generated files.
- Find the repository's commands in its manifest and CI (`package.json`, `Makefile`, workflows) instead of guessing them.
- Run from narrowest to widest: the vulnerability's test, the module's tests, the full suite, lint, types, build.
- Every failure reported by a check goes back into the fix. It is not worked around (no disabled test, no `// @ts-ignore`).
- Ask for an independent review (`reviewer-code` agent or a human) before proposing the fix.

## What disqualifies a fix
- It blocks a specific payload instead of fixing the cause (deny-listing a string instead of a parameterised query; hiding a route instead of checking authorisation in the handler).
- It relies on a guard that can give way (error block that swallows the exception, an option the caller can disable).
- It protects the reported route but not its siblings.
- It breaks a legitimate caller without saying so.
- It has not been run.

## Holding back the fix
If you cannot satisfy gates 1 to 4, do not propose a fix: describe the cause, the options and what is blocking. A false fix gives false assurance.

## What the operator must do (mandatory section of the report)
- **New configuration**: every variable, secret or setting introduced.
- **Rotation**: for a secret found in the code, rotation comes before everything else; removing it from the code is not enough.
- **Product decisions** taken for lack of a better option: to be validated by a human.
- **Responses that change**: HTTP statuses, messages, formats.
- **What remains open**: if the fix closes only part of the finding, the finding stays open for the rest.

## Recording
In `security/findings.json`: `status: "fixed"`, commit, date, `methode_retest` (retest method: test, scanner or Strix and its run), and the "what the fix asks of others" category.
