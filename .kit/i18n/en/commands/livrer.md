---
name: ship
description: Prepare a release - tests, review, security gate, changelog and commit message - without pushing or deploying.
argument-hint: "[version or description of the release]"
---
Apply the skills `git-livraison` and `documentation-technique`.
1. Check `git status` and list the changes.
2. Run lint, type checking, tests and build; report the exact results.
3. Run `node .kit/kit.mjs ux` and, if the interface changed since the last test, have the `testeur-experience` agent test the experience; report any severity 4 problem.
4. Run `node .kit/kit.mjs gate`. If the gate blocks, stop and explain why.
5. Update `CHANGELOG.md` and the documentation affected.
6. Propose a conventional commit message and, if asked, the pull request description.

Do **not** `git push`, merge or deploy without my explicit agreement.

Release: $ARGUMENTS
