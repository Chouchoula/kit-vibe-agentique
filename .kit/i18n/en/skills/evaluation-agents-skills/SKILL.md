---
name: evaluation-agents-skills
description: Evaluate and test agents and skills like software - skill triggering tests, reviewing an agent prompt "from its point of view", trajectory analysis, before/after test cases, measuring result quality. Use when asked "test my skills", "my skill doesn't trigger", "the wrong skill is used" or "evaluate this agent".
---

# Evaluating agents and skills

## 1. Skill triggering
A skill that does not trigger, or triggers instead of another, is useless.
1. Open `.kit/i18n/en/evals/declenchement.json`: a list of realistic requests and the expected skill for each.
2. For each request, looking **only at the skills' names and descriptions** (as the tool does), say which skill you would choose.
3. Classify: correct / wrong skill / no skill.
4. Fix the descriptions:
   - no skill → add the words and phrasing of the request;
   - wrong skill → make the two descriptions more distinct (state each one's domain precisely).
5. Add every new real request that was misrouted to the file: it becomes a non-regression set.

In Claude Code, also check in real conditions: new session, ask the request, observe which skill is loaded; if loading fails, read the `claude --debug` log.

## 2. Reviewing an agent "from its point of view"
Read only what the agent will receive (description, system prompt, allowed tools, typical launch message) and answer:
- Are the mission and limits clear? Does one instruction contradict another?
- Does it know **when to stop** (output format with fixed sections)?
- Does it have the **means to check** its work (test commands, validator, screenshots)?
- Do its tools match its role exactly (read-only where possible)?
- Does its description tell the main agent what to pass to it?
- Does it bring its own instructions, or is it just a generic "expert"?
Score each point ✅ / ⚠️ / ❌, with the proposed fix.

## 3. Trajectory analysis
On a real run that went wrong: note each important decision, the information the agent had at that moment, and what it lacked. The fix almost always targets the context (prompt, tool description, data provided), not the model.

## 4. Before/after test cases
- Keep 3 to 10 representative requests per agent, with the expected result (observable criteria).
- Before changing an agent or a skill, note the current result; afterwards, run the same cases again.
- Keep a change only if it improves the cases without degrading others.

## 5. Useful indicators
Correct-triggering rate, number of round trips to finish a task, errors caught by the review or the security gate, `auditeur-design` score, time and cost per task.

## Deliverable
Table of tests (request, expected, obtained, status), description or prompt fixes proposed as a diff, cases added to the non-regression set.
