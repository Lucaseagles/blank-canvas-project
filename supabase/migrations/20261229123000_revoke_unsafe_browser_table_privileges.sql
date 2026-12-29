-- Browser-facing roles must never be able to truncate or maintain application tables.
-- RLS does not protect TRUNCATE, and REFERENCES/TRIGGER/MAINTAIN are not
-- required by the browser client. Keep normal DML grants unchanged here:
-- those are governed separately by table-specific RLS and server functions.

do $$
declare
  relation record;
begin
  for relation in
    select n.nspname, c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
  loop
    execute format(
      'revoke truncate, references, trigger, maintain on table %I.%I from public, anon, authenticated',
      relation.nspname,
      relation.relname
    );
  end loop;
end
$$;

-- Supabase creates public-schema tables under both roles in the connected
-- project. Remove the same unsafe defaults so future tables do not regress.
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger, maintain on tables
  from public, anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke truncate, references, trigger, maintain on tables
  from public, anon, authenticated;

-- Fail the migration rather than silently leaving a dangerous direct grant.
do $verify$
begin
  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and (
        has_table_privilege('anon', c.oid, 'TRUNCATE')
        or has_table_privilege('authenticated', c.oid, 'TRUNCATE')
        or has_table_privilege('anon', c.oid, 'REFERENCES')
        or has_table_privilege('authenticated', c.oid, 'REFERENCES')
        or has_table_privilege('anon', c.oid, 'TRIGGER')
        or has_table_privilege('authenticated', c.oid, 'TRIGGER')
        or has_table_privilege('anon', c.oid, 'MAINTAIN')
        or has_table_privilege('authenticated', c.oid, 'MAINTAIN')
      )
  ) then
    raise exception 'Unsafe browser table privileges remain in public schema';
  end if;

  if exists (
    select 1
    from pg_default_acl d
    join pg_namespace n on n.oid = d.defaclnamespace
    cross join lateral aclexplode(d.defaclacl) acl
    where n.nspname = 'public'
      and d.defaclobjtype = 'r'
      and d.defaclrole in ('postgres'::regrole, 'supabase_admin'::regrole)
      and acl.grantee in (0, 'anon'::regrole::oid, 'authenticated'::regrole::oid)
      and acl.privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN')
  ) then
    raise exception 'Unsafe browser default table privileges remain in public schema';
  end if;
end
$verify$;
