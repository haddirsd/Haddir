begin;

select plan(23);

-- Anonymous API clients must never have direct table-level write privileges.
select ok(
  not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and (
        has_table_privilege('anon', c.oid, 'INSERT')
        or has_table_privilege('anon', c.oid, 'UPDATE')
        or has_table_privilege('anon', c.oid, 'DELETE')
      )
  ),
  'anon has no direct INSERT, UPDATE, or DELETE privilege on public tables'
);

-- Authenticated table-level writes are limited to the explicitly approved
-- paths. Event status and profile/notification fields remain column-scoped.
select ok(
  not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and (
        (has_table_privilege('authenticated', c.oid, 'INSERT')
          and c.relname <> 'legal_acceptances')
        or has_table_privilege('authenticated', c.oid, 'UPDATE')
        or (has_table_privilege('authenticated', c.oid, 'DELETE')
          and c.relname <> 'push_subscriptions')
      )
  ),
  'authenticated table-level writes are limited to legal consent and subscription deletion'
);

select ok(
  not exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and (
        has_table_privilege('anon', c.oid, 'TRUNCATE')
        or has_table_privilege('anon', c.oid, 'REFERENCES')
        or has_table_privilege('anon', c.oid, 'TRIGGER')
        or has_table_privilege('anon', c.oid, 'MAINTAIN')
      )
  ),
  'anon has no TRUNCATE, REFERENCES, TRIGGER, or MAINTAIN privilege'
);

select ok(
  not exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and (
        has_table_privilege('authenticated', c.oid, 'TRUNCATE')
        or has_table_privilege('authenticated', c.oid, 'REFERENCES')
        or has_table_privilege('authenticated', c.oid, 'TRIGGER')
        or has_table_privilege('authenticated', c.oid, 'MAINTAIN')
      )
  ),
  'authenticated has no TRUNCATE, REFERENCES, TRIGGER, or MAINTAIN privilege'
);

select ok(
  not exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and (
        has_table_privilege('service_role', c.oid, 'TRUNCATE')
        or has_table_privilege('service_role', c.oid, 'REFERENCES')
        or has_table_privilege('service_role', c.oid, 'TRIGGER')
        or has_table_privilege('service_role', c.oid, 'MAINTAIN')
      )
  ),
  'service_role has no TRUNCATE, REFERENCES, TRIGGER, or MAINTAIN privilege'
);

select ok(
  not exists (
    select 1
    from pg_attribute a
    join pg_class c on c.oid = a.attrelid
    join pg_namespace n on n.oid = c.relnamespace
    cross join lateral aclexplode(a.attacl) acl
    where n.nspname = 'public'
      and a.attnum > 0
      and not a.attisdropped
      and acl.grantee = (select oid from pg_roles where rolname = 'anon')
      and acl.privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ),
  'anon has no column-level INSERT, UPDATE, or DELETE privileges'
);

select ok(
  not exists (
    select 1
    from pg_attribute a
    join pg_class c on c.oid = a.attrelid
    join pg_namespace n on n.oid = c.relnamespace
    cross join lateral aclexplode(a.attacl) acl
    where n.nspname = 'public'
      and a.attnum > 0
      and not a.attisdropped
      and acl.grantee = (select oid from pg_roles where rolname = 'authenticated')
      and acl.privilege_type in ('INSERT', 'UPDATE', 'DELETE')
      and not (
        (c.relname = 'events' and a.attname = 'status' and acl.privilege_type = 'UPDATE')
        or (c.relname = 'profiles' and a.attname in ('full_name', 'phone') and acl.privilege_type = 'UPDATE')
        or (c.relname = 'notifications' and a.attname = 'is_read' and acl.privilege_type = 'UPDATE')
      )
  ),
  'authenticated column-level writes are limited to event status, profile details, and notification read state'
);

select ok(
  has_table_privilege('authenticated', 'public.legal_acceptances', 'INSERT'),
  'authenticated can insert organizer legal consent'
);

select ok(
  has_column_privilege('authenticated', 'public.events', 'status', 'UPDATE'),
  'authenticated can update the event status column'
);

select ok(
  not has_table_privilege('authenticated', 'public.events', 'UPDATE'),
  'authenticated cannot update every column of events'
);

select ok(
  has_table_privilege('authenticated', 'public.push_subscriptions', 'DELETE'),
  'authenticated can delete their own push subscription subject to RLS'
);

select ok(
  has_column_privilege('authenticated', 'public.profiles', 'full_name', 'UPDATE'),
  'authenticated can update their own profile full_name column'
);

select ok(
  has_column_privilege('authenticated', 'public.profiles', 'phone', 'UPDATE'),
  'authenticated can update their own profile phone column'
);

select ok(
  not has_table_privilege('authenticated', 'public.profiles', 'UPDATE'),
  'authenticated cannot update arbitrary profile columns'
);

select ok(
  has_column_privilege('authenticated', 'public.notifications', 'is_read', 'UPDATE'),
  'authenticated can update the notification is_read column'
);

select ok(
  not has_table_privilege('authenticated', 'public.notifications', 'UPDATE'),
  'authenticated cannot update arbitrary notification columns'
);

select ok(
  has_table_privilege('anon', 'public.events', 'SELECT'),
  'anonymous event browsing remains available'
);

select ok(
  has_table_privilege('authenticated', 'public.bookings', 'SELECT'),
  'authenticated booking reads remain available subject to RLS'
);

select ok(
  has_table_privilege('service_role', 'public.bookings', 'INSERT')
  and has_table_privilege('service_role', 'public.bookings', 'DELETE'),
  'existing service_role booking write privileges remain unchanged'
);

select ok(
  not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'S'
      and (
        has_sequence_privilege('anon', c.oid, 'USAGE')
        or has_sequence_privilege('anon', c.oid, 'SELECT')
        or has_sequence_privilege('anon', c.oid, 'UPDATE')
        or has_sequence_privilege('authenticated', c.oid, 'USAGE')
        or has_sequence_privilege('authenticated', c.oid, 'SELECT')
        or has_sequence_privilege('authenticated', c.oid, 'UPDATE')
        or has_sequence_privilege('service_role', c.oid, 'USAGE')
        or has_sequence_privilege('service_role', c.oid, 'SELECT')
        or has_sequence_privilege('service_role', c.oid, 'UPDATE')
      )
  ),
  'no public sequence privileges remain for anon, authenticated, or service_role'
);

select ok(
  not exists (
    select 1
    from pg_default_acl d
    join pg_roles owner_role on owner_role.oid = d.defaclrole
    left join pg_namespace n on n.oid = d.defaclnamespace
    cross join lateral aclexplode(d.defaclacl) acl
    where owner_role.rolname = 'postgres'
      and d.defaclobjtype in ('r', 'S')
      and n.nspname = 'public'
      and acl.grantee in (
        (select oid from pg_roles where rolname = 'anon'),
        (select oid from pg_roles where rolname = 'authenticated'),
        (select oid from pg_roles where rolname = 'service_role')
      )
  ),
  'postgres future public tables and sequences have no automatic grants to API roles'
);

select ok(
  not exists (
    select 1
    from pg_default_acl d
    join pg_roles owner_role on owner_role.oid = d.defaclrole
    left join pg_namespace n on n.oid = d.defaclnamespace
    cross join lateral aclexplode(d.defaclacl) acl
    where owner_role.rolname = 'postgres'
      and d.defaclobjtype = 'f'
      and n.nspname = 'public'
      and acl.grantee in (
        (select oid from pg_roles where rolname = 'anon'),
        (select oid from pg_roles where rolname = 'authenticated'),
        (select oid from pg_roles where rolname = 'service_role')
      )
  ),
  'postgres future public functions have no automatic EXECUTE grants to API roles'
);

select ok(
  not exists (
    select 1
    from pg_default_acl d
    join pg_roles owner_role on owner_role.oid = d.defaclrole
    cross join lateral aclexplode(d.defaclacl) acl
    where owner_role.rolname = 'postgres'
      and d.defaclobjtype = 'f'
      and d.defaclnamespace = 0
      and acl.grantee = 0
      and acl.privilege_type = 'EXECUTE'
  ),
  'postgres no longer grants EXECUTE to PUBLIC on future functions by default'
);

select * from finish();

rollback;
