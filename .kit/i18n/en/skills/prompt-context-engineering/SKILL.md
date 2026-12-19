---
name: prompt-context-engineering
description: Design or improve agents, sub-agents, skills, system prompts, AGENTS.md, CLAUDE.md and delegation briefs - descriptions that trigger at the right time, output format, obstacle report, limited tools, progressive loading, scripts as tools, context management. Use when asked "create an agent", "write a skill", "improve this prompt" or "why is the agent getting it wrong".
---

# Designing effective agents and skills

## Starting principles
- **Do not turn everything into an agent.** An autonomous agent is justified if the task is ambiguous and complex, if it is worth its cost (many tokens), if its critical capabilities are under control and if its errors are easy and cheap to detect. Otherwise a fixed sequence of steps is more reliable and cheaper.
- **Keep it simple.** An agent = a model using tools in a loop in an environment, guided by a system prompt. Iterate on these three elements first (environment, tools, prompt); optimise afterwards.
- **Put yourself in the agent's place.** It knows only what is in its context. Reread the prompt and the tool descriptions asking: with only this information, would I know what to do, how to check it and when to stop?
- **Plan a verification.** Without a feedback signal (tests, linter, validator, screenshot, security gate), an agent has no reason to converge on the right answer.
- **Measure.** Keep a few real test cases and check that a change really improves the result.

## Writing a sub-agent (`.kit/agents/<name>.md` in this kit, `.kit/i18n/en/agents/<name>.md` for the English version)
1. **Description**: the main agent reads it to decide *when* to launch the sub-agent **and** to write its launch message. So it says what, when, and **what must be passed to it** ("When launching it, state the files to review").
2. **Its own instructions**: a sub-agent is useful only if it does something the main agent would not do as well: a fresh look (review), specific instructions (writing tone, design system, security rules), isolated exploration that would clutter the context. "You are a Python expert" adds nothing.
3. **Output format**: the best possible improvement. Fixed sections (summary, results, verdict…): the agent knows it is done when everything is filled in, and the report is usable.
4. **Obstacle report**: a mandatory section for workarounds, special command options, environment and dependency problems; otherwise the main agent will have to rediscover them. (Added automatically to every agent of the kit by `build`.)
5. **Limited tools**: research = read-only; review = read + commands, no writing; only agents that must change code get write access (`access` in this kit).

### When not to create a sub-agent
- Steps that depend on one another (reproduce → debug → fix): information is lost at every hand-off.
- Running tests and summarising "it fails": the full output is needed to fix it.
- A role without particular instructions.

## Writing a skill (`.agents/skills/<name>/SKILL.md`)
- **Header** on the first line: `name` identical to the folder (lowercase, hyphens), a `description` that says **what** and **when**, with the **phrases users actually say** ("make this look better", "why is it slow"). Matching a request to a skill is semantic: without overlapping meaning, no trigger.
- **Distinct descriptions** between neighbouring skills, otherwise the wrong skill is chosen.
- **Progressive loading**: only the name and description are always loaded; the body is read when triggered; `references/` files only when the body points to them. Body < 500 lines; details in `references/`.
- **Scripts as tools**: when an agent keeps rewriting the same code (checking a contrast, converting a format), save it in `scripts/` and call it. More reliable, faster, testable. Example from the kit: `design-ui-fondamentaux/scripts/contraste.mjs`.
- **Dependencies**: state in the description or the body what must be installed (Python 3, Node…); executable scripts (`chmod +x`), paths with `/` even on Windows.
- **Treat a skill as software**: version, triggering tests (`.kit/i18n/en/evals/declenchement.json`), review of changes.
- **Improve continuously**: when the same correction comes back across several sessions, write it into the skill concerned rather than repeating it.

## Context management
- Load the relevant skill rather than copying its content; give targeted paths and excerpts.
- In a long session: summarise the state (decisions, files changed, next step) before continuing.
- Separate verified facts from assumptions.
- Tool and skill descriptions are part of the prompt: take as much care over them as over the main prompt.

## Diagnosing an agent that gets it wrong
1. Reread its trajectory (messages, tool calls) and ask the model: "Why did you make this decision here? What would have helped you decide better?"
2. Have the model reread the prompt: "Which instructions are ambiguous or contradictory?"
3. Fix one thing at a time and check again on the same cases.

## Validating in this kit
`node .kit/kit.mjs build && node .kit/kit.mjs validate`, then the `/test-skills` command for triggering and `/improve-agent <name>` for a critical review.
