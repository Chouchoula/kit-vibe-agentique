---
name: authentification-comptes
description: Set up real user authentication in a web or mobile app - choosing between a library (Better Auth…) and a managed service (Supabase Auth, Firebase Auth, Clerk, Auth0), sign-up, sign-in, Argon2id hashing, safe sessions and cookies, mobile tokens, two-factor authentication and passkeys, password reset, attempt limiting, logging suspicious sign-ins, locked-down admin routes. Use when building or reviewing an app's user accounts, sign-in or roles.
---

# Account authentication

## The principle
Never invent your own sign-in system. Pick a **proven solution**, wire it correctly, and check on the server, on every request, **who** is calling and **what they may do**. Detailed access control (roles, per-object checks, API JWTs) lives in `api-authentication-authorization`; this skill covers setting up accounts.

## Choosing the solution (checked on December 19, 2026)
| Need | Recommended choice | Note |
|---|---|---|
| App with a Supabase or Firebase backend | **Supabase Auth** or **Firebase Auth** | Pair it with the database access rules (RLS, Firebase rules), otherwise authentication protects nothing |
| Node/TypeScript app that keeps its own data | **Better Auth** (library, data stays with you) | Auth.js joined Better Auth in September 2025 and only receives security fixes; Lucia has been a guide only since March 2025 |
| Team in a hurry, business customers (SSO, SAML) | **Clerk**, **Auth0**, **WorkOS** (managed services) | Cost per active user, vendor dependency |
| Django, Laravel, Rails | The framework's built-in system (`django.contrib.auth`, Laravel Fortify/Breeze, Devise) | Turn on its protections rather than bypassing them |
Record the decision in an ADR (`architecture-logicielle`). Check the chosen solution's current documentation before coding.

## Non-negotiable rules
1. **Passwords**: hashed with **Argon2id** (at least m = 19 MiB, t = 2, p = 1, per OWASP); scrypt otherwise; bcrypt only on an existing system, cost ≥ 10, mind its 72-byte limit. Never plain MD5, SHA-1 or SHA-256 (scanner rule **DUR006**).
2. **Length over complexity** (NIST SP 800-63B-4): at least **15 characters** when the password is the only factor, 8 with two-factor authentication; accept at least 64 characters, spaces and Unicode; no "one uppercase, one digit" rules; reject known breached passwords; no forced periodic changes.
3. **Web sessions**: `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookie, `__Host-` prefix when possible; session id **regenerated at sign-in**; idle and absolute expiry; sign-out that **invalidates server-side** (rules **DUR003**, **DUR014**).
4. **Mobile**: short access token and refresh token **with rotation**, stored in the **Keychain / Keystore** (Expo SecureStore, flutter_secure_storage), never in plain AsyncStorage or SharedPreferences. Social sign-in through the **OAuth 2 + PKCE** flow in the system browser.
5. **Attempt limiting** on sign-in, sign-up, forgot-password and codes: per IP **and** per account, with progressive slowdown rather than permanent lockout (rule **DUR012**).
6. **Identical messages** for "unknown account" and "wrong password", and for "forgot password" (no account enumeration, rule **MAIL004**).
7. **Reset**: random token (`crypto.randomBytes(32)`), stored **hashed**, single use, **short expiry (15 to 60 min)**, invalidates open sessions after the change; link built from `APP_URL`, never the Host header (see `emails-transactionnels`).
8. **Admin routes**: role check **on the server**, in a shared middleware applied to the whole `/admin` prefix; deny by default; hiding a button in the client protects nothing (rule **DUR013**).
9. **Security log**: successful and failed sign-ins, resets, password, email or role changes, two-factor enrolment; with timestamp, account id, IP, device; **never** the password or token. Alert on bursts of failures or sign-in from a new country (rule **DUR019**, skill `observabilite`).

## Two-factor authentication and passkeys
- Offer **passkeys (WebAuthn)** first: phishing-resistant, nothing to remember. Keep a fallback method.
- TOTP codes (authenticator app) second; single-use recovery codes, hashed.
- SMS is a last resort (SIM swapping); if needed, use a messaging aggregator and limit sends.
- Require recent re-authentication for sensitive actions: changing email or password, deleting the account, paying.

## Flows and copy
Short sign-up (email + password or passkey, the rest later), show password on demand, allow password managers (`autocomplete="username"`, `"current-password"`, `"new-password"`, `"one-time-code"`), useful error messages that leak nothing (see `ux-writing-microcopy`).

Node example code (Argon2id, session, limiting, admin middleware, log): [references/exemples-node.md](references/exemples-node.md).

## Verify
- `node .kit/kit.mjs scan`: rules DUR003, DUR006, DUR012, DUR013, DUR014, DUR019 and MAIL003 to MAIL005.
- Automated tests: wrong password rejected; same response for unknown account; 6th attempt slowed; `/admin` route refused without the role (403) and without a session (401); reset token refused after use and after expiry; session cookie with `HttpOnly; Secure; SameSite`.
- Review by `api-security-auditor` (per-object checks, mass assignment, role escalation).

## Limits
Offerings and recommendations change: check the solution's and OWASP's current documentation. Agents do not create accounts with an authentication provider and do not enter any secret; the user creates the keys and stores them in environment variables.
