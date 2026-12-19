# Supabase — checkpoints

## Surfaces
REST API (PostgREST) and RPC, GraphQL (pg_graphql), Realtime, Storage, Auth, Edge Functions.

## Keys
- [ ] The `service_role` key (or `sb_secret_…`) appears **nowhere** on the client: web bundle, mobile app, `NEXT_PUBLIC_*` / `EXPO_PUBLIC_*` / `VITE_*` variables, Edge Function responses. Search for both formats (JWT and `sb_secret_`).
- [ ] Only the public key (`anon` or `sb_publishable_…`) is on the client, and security does **not** rely on it being secret.
- [ ] After migrating to the new keys, the old `anon` / `service_role` keys have been **revoked** (creating new ones does not disable the old ones).
- [ ] Edge Functions verify the user's JWT (`verify_jwt` setting or explicit verification); a custom validator enforces the issuer and algorithm and updates after signing-key rotation.

## Row Level Security (RLS)
- [ ] RLS **enabled** on every table of the exposed schema (`public` and any schema added to the API). Use Supabase's "advisors" to list tables without RLS.
- [ ] One policy per operation: SELECT, INSERT, UPDATE **and** DELETE. Forgetting UPDATE or DELETE is common.
- [ ] Policies compare against `auth.uid()` (or a JWT claim), never against a column the client fills in (a `user_id` sent in the body).
- [ ] INSERT and UPDATE have a `WITH CHECK` clause that prevents writing on behalf of another user or tenant.
- [ ] Multi-tenant apps: every policy also filters by an `org_id` / `tenant_id` derived from the identity, not from the request parameter.
- [ ] Sensitive columns (role, paid status, balance): not modifiable by the user (column permissions, trigger, or update through a controlled function).
- [ ] Views: `security_invoker = true` (otherwise the view runs with its creator's rights and bypasses RLS).
- [ ] Counts and broad searches (`ILIKE`, `count=exact`) do not allow inferring other users' data.

## RPC functions
- [ ] `SECURITY DEFINER` functions check the caller themselves (`auth.uid()`) and set `set search_path = ''` (or an explicit schema).
- [ ] No function takes a `user_id` / `tenant_id` from the client to decide rights.
- [ ] Functions that must not be public have `REVOKE EXECUTE … FROM anon, authenticated`.

## Storage
- [ ] Private buckets by default; policies on `storage.objects` tied to the owner (path prefixed by the user's identifier, checked in the policy).
- [ ] Short-lived signed URLs; no public bucket for personal documents.
- [ ] File type and size limited on upload.

## Realtime
- [ ] Private channels require authorisation; subscriptions to table changes respect RLS.
- [ ] Broadcast and presence channels do not carry other users' data.

## Auth
- [ ] Email confirmation enabled if the app relies on the address; redirect URLs limited to an exact list.
- [ ] Application roles come from `app_metadata` (server-modifiable only), never from `user_metadata` (user-modifiable).
