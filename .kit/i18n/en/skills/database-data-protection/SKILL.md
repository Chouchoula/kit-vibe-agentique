---
name: database-data-protection
description: Protect data and the database - parameterised queries, least-privilege roles, Row Level Security (PostgreSQL, Supabase), Firebase rules, encryption, personal data, backups and restore, audit log. Use when designing a schema, writing queries or auditing data access.
---

# Protecting data and the database

## Queries
- Always parameterised: `db.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [id, userId])`.
- "Unsafe" ORM methods (`$queryRawUnsafe`, `raw`, `whereRaw` with a template) are forbidden with external data.
- Dynamic column or sort names: allow-list only.
- Enforced pagination, query timeout.

## Access
- A dedicated application account with rights limited to the tables it needs; no superuser; migrations run by a separate role.
- Database not publicly exposed; encrypted connection (TLS); connection string in the secret manager.

## Row Level Security (PostgreSQL / Supabase)
```sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY orders_owner_select ON orders
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY orders_owner_write ON orders
  FOR INSERT WITH CHECK (user_id = auth.uid());
```
Check: RLS enabled on **every** exposed table, policies for each operation (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), `WITH CHECK` on writes, no `USING (true)` policy on private data, `service_role` key on the server only, `SECURITY DEFINER` functions justified with `SET search_path`.

Firebase: Firestore and Storage rules based on `request.auth.uid`, never `allow read, write: if true;`.

## Personal data
1. **Inventory** of sensitive columns: identity, contact, GPS position, health, payment, national identifiers.
2. **Minimisation**: collect only what is needed.
3. **Protection**: application-level encryption of very sensitive fields, hashing for what never needs to be read back, masking in logs.
4. **Retention**: defined period, automated purge, real deletion on request.
5. **Environments**: no copy of production in development without anonymisation.

## Resilience
Automatic, encrypted backups, restore **tested** regularly, known data-loss objective (RPO) and recovery time (RTO), audit log of sensitive access and changes.

## Tests to write
- A user cannot read or change another user's or tenant's rows.
- A query with an injection (`' OR 1=1 --`) returns nothing unexpected.
- The rollback migration restores the previous schema.
