# Calibrating severity and closing a finding honestly

Method written for the kit from the analysis principles published by the Strix project (usestrix/strix, Apache-2.0). This text is a rewording: it contains no attack technique.

## 1. Three ways to close a candidate, not two

Every lead examined ends in **one** of these states, written in `security/findings.json`:

| State | Status in the kit | Condition |
|---|---|---|
| Vulnerability demonstrated | `confirmed` | Attacker-controlled input, path, missing or broken control, effect: all four are established. |
| Ruled out | `false_positive` | You **name the control** (file:line, or a precise setting) and show that it applies on **every** reachable path, **before** the dangerous effect, with no branch that fails open. The `controle` field is mandatory. |
| Missing proof | `potential` | Everything else. It is a normal, useful result, not a failure. Write exactly what is missing in `preuve_manquante`. |

The trap to avoid: reading code, feeling doubtful, then closing the lead "to keep things tidy". That is a missing proof disguised as a `false_positive`, and it is how real vulnerabilities slip through.

## 2. What is NOT enough to rule out a candidate

- **General trust in a library** ("the ORM protects", "the framework escapes"): you must check *this* call, with *these* arguments, in *this* context. HTML escaping does not protect a JavaScript context; a function that joins paths does not check that you stay inside a folder.
- **A control placed on another path**: the main route's middleware does not protect the sibling route, the background job, the admin endpoint or another protocol (WebSocket, message queue).
- **A control at the wrong moment**: ownership checked *after* reading and returning the object, validation *after* a redirect. That is an ordering defect, not a protection.
- **A control that can give way**: a security setting inside an error block that swallows the exception, an allow-list that is empty by default, an option the caller can override.
- **A neighbouring call site that is properly protected**: it says nothing about the other calls to the same function. Each reachable instance is judged separately.
- **Absence of information** ("I found no caller", "I couldn't start the service"): that is a missing proof, never proof of harmlessness.
- **Difficulty** (failing build, missing credentials): note the gap and move to the next candidate.
- **"An operator could configure it"**: only what is shipped and reachable counts.
- **"It's internal / admin-only"**: that **lowers the severity**; it does not remove the finding.

## 3. What DOES allow ruling out

- The attack was attempted within the authorised scope, it failed, and you know **why** (not just "403 response").
- The control is named, located, and covers every path to the effect.
- The effect is not dangerous in this context, and you say what makes it inert.
- The input does not come from the attacker: you traced its origin instead of assuming it.

A negative control makes the closure solid: the request that *should* succeed if the vulnerability existed is blocked, while a benign variant succeeds. That distinguishes "the control works" from "the endpoint is broken for another reason".

## 4. Before filing a finding: argue the other side

1. Seriously look for the best reason why it is **not** exploitable, or less serious: a forgotten guard, the deployment context, an assumed precondition.
2. Write the result in `contre_preuve`: the constraint found and why it does not neutralise the finding, or the list of what you checked (not just "nothing").
3. Set `confiance` honestly: proof executed on a real target = `haute` (high); complete static trace not executed = `moyenne` (medium) at best, with the gap named.
4. State in `ce_qui_changerait_la_gravite` the concrete element that would raise or lower it ("if this route is exposed without authentication on the Internet, raise to critical").

A complete source → control → effect trace, without possible execution, remains a valid finding as `potential` with medium or low confidence. These are **not** findings: a tool alert without a trace, or "this pattern is often dangerous" without an identified input.

## 5. Calibrating severity

**Critical**: takeover or massive leak without prior privilege or victim interaction, demonstrated (code execution on the server, complete authentication bypass, reading or writing all other customers' data, exposed production secret).

**High**: significant impact limited by a realistic condition (ordinary account required, access to another customer's data, privilege escalation to admin).

**Medium**: stored XSS in a limited context, CSRF on an action that matters, missing authorisation on low-sensitivity objects, information leak that helps a follow-up attack, or a serious version blocked by a real, confirmed constraint.

**Low / informational**: missing headers, cookie attributes, verbose error messages, open redirect without token leakage, enumeration without demonstrated impact, defence in depth without an exploitation path.

### Almost never high or critical without demonstrated circumstances
Self-XSS and clickjacking on a harmless action; headers, cookies, TLS settings; an open redirect alone; "serious if several unproven assumptions are chained"; anything that already requires admin, shell or physical access; a session weakness that assumes the attacker already holds a secret of the victim, unless the same finding shows how to obtain it; an enumeration that only confirms an account exists.

### Lower, do not delete
A confirmed constraint reduces the severity, and the report says so. Missing information about exposure reduces **confidence**, not the severity floor: "I could not confirm Internet exposure" is not the same as "it is internal".

### Checklist for high and critical (all must be true, otherwise go down one notch)
- [ ] A realistic, in-scope attack path, without an unproven prior compromise.
- [ ] An attacker position that is really reachable; the CVSS "privileges required" and "complexity" metrics reflect it.
- [ ] A material, demonstrated impact: "C:H / I:H" means broad read or write, not a single record.
- [ ] Arguing the other side found no constraint that limits exploitation, or you explain why it does not hold.
- [ ] Reachability rests on evidence, not on an assumption about deployment.
- [ ] You would defend this rating in front of the client.

When your intuition and the CVSS score disagree, fix the mis-set metric (often privileges, complexity or impact), not the result.

## 6. Coverage: say what was seen

A report that lists only vulnerabilities does not let anyone tell a checked area from an area never visited. For each surface (route, module, OWASP category), state: `confirmed`, `false_positive` (with the control), `potential` (with the gap), "examined, no finding", or "not applicable" (with the reason). A closure is not final: if new evidence contradicts a `false_positive`, reopen it and note what changed.

## Fields added to the finding format

The field names stay in French in `security/findings.json` (the kit's tools read them): `controle` (control), `contre_preuve` (counter-evidence), `confiance` (confidence: `haute`, `moyenne`, `faible`), `preuve_manquante` (missing proof), `ce_qui_changerait_la_gravite` (what would change the severity).

```json
{
  "status": "false_positive",
  "controle": "src/api/orders.ts:42 — requireOwner() called before the read, on GET, PATCH and DELETE",
  "contre_preuve": "Routes /admin/orders and the export-orders job checked: same guard.",
  "confiance": "haute",
  "preuve_manquante": "",
  "ce_qui_changerait_la_gravite": ""
}
```
