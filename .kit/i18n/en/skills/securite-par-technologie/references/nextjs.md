# Next.js — checkpoints

## Surfaces
App Router (`app/`) and Pages Router (`pages/`), often mixed, Route Handlers (`app/api/**`), API routes (`pages/api/**`), Server Actions, Server Components, middleware (`middleware.ts` / `proxy.ts` depending on the version), images (`next/image`), caching and revalidation, NextAuth / Auth.js.

## Versions and security advisories
- [ ] Versions of `next`, `react` and `react-server-dom-*` read from the lockfile and compared with the official advisories (Next.js, React, GitHub Advisories). Two major recent advisories to check: CVE-2025-29927 (middleware bypass through an internal header) and CVE-2025-55182 (Server Components decoding). Conclude only after reading the advisory and the fixed versions.

## Authorisation
- [ ] Middleware is **never** the only access control: every sensitive Route Handler, API route, Server Action and server page checks the session again.
- [ ] **Server Actions** are public endpoints: each one checks the identity **and** the right over the object received as an argument. A hidden button in the interface protects nothing.
- [ ] Same level of control in `app/api` and `pages/api` when both coexist.
- [ ] Object identifiers received (parameters, action arguments) are checked against the current user (no IDOR).
- [ ] Admin, draft and preview pages are not merely hidden in the interface; also check `sitemap.xml` and `robots.txt` for internal paths listed by mistake.

## Secrets and data sent to the client
- [ ] No secret in a `NEXT_PUBLIC_*` variable (they are embedded in the bundle).
- [ ] Server modules import `server-only`; no key reaches a client component.
- [ ] Props passed from a Server Component to a Client Component contain only what is needed (not the full user object with hash, tokens or internal fields); use a DTO.
- [ ] API responses do not return whole ORM records (explicit `select`).

## Caching and revalidation
- [ ] No user-specific data in a shared cache (CDN, data cache, ISR) without an identity key: `cache: 'no-store'`, `dynamic = 'force-dynamic'` or `revalidate = 0` depending on the version, to be checked in the documentation of the installed version.
- [ ] On-demand revalidation endpoints (`revalidatePath`, `revalidateTag`) require a strong secret, sent outside the URL if possible, and do not fire on an unvalidated host.
- [ ] Draft / preview mode requires a secret and does not leak into production.

## Authentication (NextAuth / Auth.js)
- [ ] `callbackUrl` and redirects limited to relative paths or an exact host list.
- [ ] `state`, `nonce` and PKCE active for every OAuth provider.
- [ ] Secret (`AUTH_SECRET` / `NEXTAUTH_SECRET`) strong and outside the code; audience and issuer of JWTs checked on every route.
- [ ] Callbacks (`callbacks.session`, `callbacks.jwt`) do not expose sensitive data in the client-side session.

## Images and remote content
- [ ] `images.remotePatterns` restricted to precise hosts (no broad wildcard); no custom loader that fetches an arbitrary URL on the server.
- [ ] Remote SVGs refused or served with a strict security policy.

## Headers
- [ ] Content-Security-Policy, `X-Frame-Options` or `frame-ancestors`, `Referrer-Policy`, `Strict-Transport-Security` defined (`next.config` `headers()` or middleware).
