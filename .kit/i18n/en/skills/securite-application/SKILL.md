---
name: securite-application
description: Build security into everyday development - essential checks (authentication, authorisation, validation, secrets, injections, XSS, CSRF, SSRF, logs) to verify on every exposed change. Use to design, code or review a sensitive feature.
---

# Everyday application security

## Goal
Avoid the most common vulnerabilities from the moment the code is written. For a full audit, use the `auditeur-securite` agent.

## Checklist per change
**Inputs**
- [ ] Server-side validation of every input (schema, type, length, format), unknown fields rejected.
- [ ] Parameterised SQL/NoSQL queries; no shell command built with external data.
- [ ] File paths and URLs supplied by the user checked (directory traversal, SSRF).
- [ ] Uploads: type checked by content, size limited, stored outside the web root, name regenerated.

**Identity and access**
- [ ] Authentication required on every non-public route.
- [ ] Authorisation checked on the server **at object level** (owner, tenant, role).
- [ ] Sensitive fields not modifiable by the client (`role`, `price`, `ownerId`).
- [ ] Sessions and tokens: expiry, rotation, revocation, `HttpOnly`, `Secure`, `SameSite` cookies.

**Outputs**
- [ ] Contextual escaping (HTML, attributes, JavaScript, URL); no raw, unsanitised HTML insertion.
- [ ] Responses without internal fields (hashes, technical identifiers, other users' data).
- [ ] Generic error messages on the client, details only in the logs.

**Secrets and configuration**
- [ ] No secret in the code, logs, front-end bundle or mobile app.
- [ ] Debug mode disabled outside local; CORS restricted; security headers (CSP, HSTS, X-Content-Type-Options).

**Abuse and availability**
- [ ] Rate limiting on login, sign-up, reset, OTP and costly endpoints.
- [ ] Pagination and maximum sizes enforced.
- [ ] Idempotent payments and webhooks; webhook signatures verified.

**Traceability**
- [ ] Logging of sensitive actions (login, permission change, payment) without secret data.

## Indicative severity
Critical: account takeover, massive data access, code execution. High: access to another user's data, authentication bypass. Medium: limited leak, no rate limiting. Low: missing hardening.

## Rules
Never display a secret. No intrusive testing on a third-party system without authorisation. Do not claim compliance on the basis of an AI review.
