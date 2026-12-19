# Firebase — checkpoints

## Surfaces
Firestore, Realtime Database, Cloud Storage, Auth (tokens, custom claims), App Check, Cloud Functions, Hosting.

## Firestore rules
- [ ] No `allow read, write: if true;` rule and no console test mode (`if request.time < timestamp.date(...)`) in production.
- [ ] `request.auth != null` is **never** the only condition: a free or anonymous account would be enough to read everything.
- [ ] Ownership is checked on the stored data (`resource.data.ownerId == request.auth.uid`) and, on write, on the data sent (`request.resource.data.ownerId == request.auth.uid`).
- [ ] Field validation on write: allowed keys (`keys().hasOnly([...])`), types, and a ban on changing `role`, `isAdmin`, `tenantId`, `plan`.
- [ ] `list` rules (queries) are as strict as `get`: a per-document rule does not protect a query over the whole collection.
- [ ] `collectionGroup` queries are covered by an explicit `match /{path=**}/collection/{id}` rule.
- [ ] Multi-tenant: the tenant comes from a token claim (`request.auth.token.orgId`), not from a field of the document created by the client.

## Realtime Database
- [ ] No `.read` / `.write` set to `true` or `auth != null` at the root or on a broad node.
- [ ] Granular rules per path with `auth.uid`; `.validate` on role and membership nodes.

## Cloud Storage
- [ ] No open `{allPaths=**}`; paths prefixed by `request.auth.uid` and checked.
- [ ] Size and content type limited (`request.resource.size`, `contentType`).
- [ ] Short-lived signed URLs; bucket listing not public.

## Auth and claims
- [ ] Roles are custom claims set by the server (Admin SDK), never a profile field the user can change.
- [ ] Anonymous sign-in is disabled if not needed, or the rules account for it.
- [ ] Authorised authentication domains limited to the app's own.

## Cloud Functions
- [ ] The Admin SDK bypasses **all** rules: each function checks `context.auth` / the token and the rights over the target object itself.
- [ ] `onRequest` functions verify the token (`Authorization` header); CORS limited to the app's origins.
- [ ] Triggers that grant a role or generate a signed URL cannot be fired by a document the user writes freely.
- [ ] Secrets in Secret Manager (`defineSecret`), not in the code or the public config.

## App Check
- [ ] Enabled and enforced on Firestore, Storage and Functions — but treated as defence in depth: it does not replace the rules.

## Verification tools
- [ ] Rules are versioned (`firestore.rules`, `storage.rules`, `database.rules.json`) and tested with the emulator (`@firebase/rules-unit-testing`): one test per rule, allowed case and denied case.
