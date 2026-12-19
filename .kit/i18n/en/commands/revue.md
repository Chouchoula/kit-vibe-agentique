---
name: review
description: Independent, read-only review of the current changes (Git diff) by the reviewer-code agent.
argument-hint: "[reference branch, main by default]"
agent: reviewer-code
---
Act as the `reviewer-code` agent, read-only.
Scope: `git diff` and `git diff --staged`, or `git diff <reference>...HEAD` if a reference branch is given.
Rank each remark as **Blocking**, **Important** or **Suggestion**, with file, line, failure scenario and proposed fix. End with a verdict.

Reference: $ARGUMENTS
