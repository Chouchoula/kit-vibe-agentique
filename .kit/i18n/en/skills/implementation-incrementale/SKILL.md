---
name: implementation-incrementale
description: Implement in small verified steps (test, minimal code, verification, logical commit) following the repository's style and preserving existing changes. Use when writing or changing application code.
---

# Incremental implementation

## Goal
Move forward in safe steps: at each step the code compiles, the tests pass and the change is understandable.

## Work loop
1. **Understand**: read the code concerned and its callers, the existing tests, the conventions (naming, error handling, structure).
2. **Initial state**: run the targeted tests to know what already passes. Note pre-existing failures so they are not attributed to you.
3. **Test first** when possible: a test that describes the expected behaviour and fails.
4. **Minimal code** to make the test pass, in the file's style.
5. **Verify**: targeted tests, then lint and types.
6. **Clean up**: remove dead code you introduced, name things properly, without refactoring beyond the need.
7. **Checkpoint**: summarise the diff; propose a logical commit (one goal per commit).
8. Start again for the next step.

## Good practices
- Preserve the user's uncommitted changes: check `git status` before starting and do not rewrite their files.
- Change as few files as possible; avoid massive reformatting that drowns the diff.
- Handle errors and edge cases explicitly (null values, empty lists, network timeouts).
- No hard-coded secret, production URL or credential.
- Add a dependency only if it is justified (maintenance, size, licence, vulnerabilities).
- Leave comments about the *why*, not the *what*.

## When to stop and ask
- An existing test fails for an unknown reason.
- The task requires changing a public contract, an applied migration or a security file.
- Two reasonable interpretations of the need lead to different code.

## Report
Files changed, tests added, commands run and exact results, points not verified.
