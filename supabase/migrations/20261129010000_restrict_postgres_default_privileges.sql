-- Least-privilege grants for application-owned objects.
--
-- Supabase Support confirmed that customer projects cannot modify
-- supabase_admin-owned default privileges. Those managed platform defaults
-- are intentionally left untouched. Application migrations run as postgres,
-- so this migration hardens only postgres-owned objects and defaults.
--
-- Existing row-level security policies remain the row-access boundary.

begin;

-- Remove non-API table privileges that are not needed by application roles.
revoke truncate, references, trigger, maintain
  on all tables in schema public
  from anon, authenticated;

-- Remove broad table-level writes inherited from postgres's previous defaults.
-- The application only needs the narrow direct writes re-granted below.
revoke insert, update, delete
  on all tables in schema public
  from anon, authenticated;

-- Preserve the verified authenticated direct-write paths.
-- Event publishing changes only the status column; other event writes use RPCs.
grant update (status) on table public.events to authenticated;
grant update (full_name, phone) on table public.profiles to authenticated;
grant update (is_read) on table public.notifications to authenticated;

-- Organizer consent is recorded directly by the authenticated client.
grant insert on table public.legal_acceptances to authenticated;

-- A signed-in user may remove their own push subscription.
grant delete on table public.push_subscriptions to authenticated;

-- Future postgres-created public objects must receive explicit grants to anon/authenticated.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated;

-- PostgreSQL grants EXECUTE on new functions to PUBLIC by default.
-- This global default is revoked so future postgres-created functions are
-- private unless an explicit GRANT is added by their migration.
alter default privileges for role postgres
  revoke execute on functions from public;

commit;
