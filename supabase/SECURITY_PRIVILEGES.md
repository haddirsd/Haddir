# Public-schema privilege policy

## Scope

The least-privilege migration applies to application-owned objects created by the
`postgres` role. It does not change Row Level Security policies, payment logic,
application APIs, or existing `service_role` DML privileges.

## Current authenticated direct writes

The application retains only these direct write paths:

- `events.status`: column-level UPDATE; the existing `events` RLS policy continues to restrict status changes to owner/admin.
- `legal_acceptances`: INSERT for organizer consent.
- `push_subscriptions`: DELETE for removing a user's subscription.
- `profiles.full_name` and `profiles.phone`: existing column-level UPDATE.
- `notifications.is_read`: existing column-level UPDATE.

All other customer booking, payment, ticket, check-in, and administrative mutations
continue to use their existing RPC or server-side paths. RLS remains responsible
for row-level authorization.

Anonymous clients retain existing SELECT access subject to RLS, but have no
direct table-level INSERT, UPDATE, or DELETE privileges.

## Future objects created by postgres

For objects created by `postgres` in the `public` schema:

- New tables receive no automatic table privileges for `anon` or
  `authenticated`.
- New sequences receive no automatic sequence privileges for `anon` or
  `authenticated`.
- New public functions receive no automatic EXECUTE privilege for `anon` or
  `authenticated`.
- PostgreSQL's default EXECUTE grant to `PUBLIC` is revoked for future
  `postgres`-created functions.

The `PUBLIC` function-default change is role-wide across schemas. PostgreSQL
does not support overriding the global default EXECUTE grant with a
schema-specific revoke. Future postgres-created functions in any schema must
therefore receive explicit grants when callers other than the owner need them.

Migrations that intentionally expose a new object must add explicit, minimal
GRANT statements and appropriate RLS policies where the object is a table in an
exposed schema. For `service_role`, review the existing default privileges before
relying on automatic access; this migration deliberately leaves them unchanged.

## Supabase-managed supabase_admin defaults

Supabase Support confirmed that customers cannot alter default privileges owned
by `supabase_admin`, and Supabase cannot apply a per-project override. These
defaults are managed platform settings and are documented separately from
application-owned permissions.

The migration does not revoke or alter any existing `service_role` privileges or its postgres-owned default privileges. Default-privilege changes are limited to `anon` and `authenticated` for postgres-owned future objects.

The migration intentionally contains no `ALTER DEFAULT PRIVILEGES FOR ROLE
supabase_admin` statement and does not attempt to grant membership in that role
or use `SET ROLE`. The managed defaults apply to objects created by
`supabase_admin`, primarily extension objects installed in `public`.

When installing extensions, prefer the dedicated `extensions` schema or
another non-exposed schema where the extension supports it.

## Rollback

If this migration must be rolled back, restore the previous broad defaults only
after reviewing the security impact:

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  GRANT EXECUTE ON FUNCTIONS TO PUBLIC;

GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
```

This rollback deliberately does not change `supabase_admin` defaults.
