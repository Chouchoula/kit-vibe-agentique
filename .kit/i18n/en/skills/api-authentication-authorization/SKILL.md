---
name: api-authentication-authorization
description: Design and audit API authentication and authorisation - sessions, JWT, OAuth2/OIDC, passwords, MFA, object-level access control (BOLA/IDOR), roles, mass assignment, rate limiting, CORS, webhooks - following the OWASP API Security Top 10 and ASVS 5.0. Use when coding or checking any protected endpoint.
---

# API authentication and authorisation

## Endpoint matrix
For each route: method, path, authentication, required role, ownership check, validation, rate limit, status.

| Method | Path | Auth | Role | Ownership checked | Validation | Rate | Status |
|---|---|---|---|---|---|---|---|
| GET | /orders/:id | JWT | customer | `userId` | UUID id | 60/min | to check |

## Authentication
- Passwords: argon2id (or bcrypt/scrypt), minimum length 8 to 12, checked against breached passwords, no absurd composition rules.
- MFA available for sensitive accounts (TOTP, WebAuthn/passkeys).
- Anti-enumeration: identical messages for "unknown account" and "wrong password".
- Throttling: progressive slow-down or lockout, captcha after repeated failures.
- Reset: random single-use token, short lifetime, sessions invalidated after the change.

## Sessions and tokens
- JWT: signature verified, algorithm enforced on the server (`none` rejected), short `exp` (5–15 min), `aud` and `iss` checked, strong secret or key.
- Refresh: rotation on every use, reuse detection, revocation on logout.
- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict`, CSRF protection if authentication relies on cookies.
- Mobile: native secure storage (Keychain, Keystore), never in clear text.

## Authorisation (the point most often missed)
1. **BOLA/IDOR**: any resource fetched by identifier is filtered by owner or tenant: `findFirst({ where: { id, userId } })`.
2. **Function**: admin routes protected on the server, not just hidden in the interface.
3. **Properties**: allow-list of editable fields (DTO), never `update(req.body)`.
4. **Centralisation**: authorisation policy in a single module (guards, middlewares, policies) rather than scattered.
5. **Deny by default**: a route without an explicit rule is refused.

## Other API risks
Unrestricted consumption (pagination, size, GraphQL depth), SSRF through a supplied URL, incomplete inventory (old versions still exposed), configuration (CORS `*` with credentials, debug enabled), unsafe consumption of third-party APIs (validate their responses).

## Webhooks
HMAC signature verified in constant time, timestamp checked against replay, idempotency by event identifier, an endpoint with no effect other than queueing the work.

## Tests to write
- Anonymous → 401; another user → 403 or 404; insufficient role → 403.
- A `role` field in the body is ignored.
- 6th login attempt within 1 minute → 429.
- Webhook with an invalid signature → 400 with no effect.
