-- Verify current grants, RLS preservation and future default ACL behavior.
do $verify$
declare
  relation record;
begin
  for relation in
    select c.oid, c.relname, c.relrowsecurity
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in (
        'preexisting_postgres_table',
        'preexisting_supabase_admin_table',
        'future_postgres_table',
        'future_supabase_admin_table'
      )
  loop
    if not relation.relrowsecurity then
      raise exception 'RLS was not preserved/enabled for fixture table %', relation.relname;
    end if;
    if has_table_privilege('anon', relation.oid, 'TRUNCATE')
      or has_table_privilege('authenticated', relation.oid, 'TRUNCATE')
      or has_table_privilege('anon', relation.oid, 'REFERENCES')
      or has_table_privilege('authenticated', relation.oid, 'REFERENCES')
      or has_table_privilege('anon', relation.oid, 'TRIGGER')
      or has_table_privilege('authenticated', relation.oid, 'TRIGGER')
      or has_table_privilege('anon', relation.oid, 'MAINTAIN')
      or has_table_privilege('authenticated', relation.oid, 'MAINTAIN') then
      raise exception 'Unsafe browser privileges remain on %', relation.relname;
    end if;
    if not has_table_privilege('anon', relation.oid, 'SELECT')
      or not has_table_privilege('authenticated', relation.oid, 'SELECT') then
      raise exception 'Expected ordinary SELECT grant was unexpectedly removed from %', relation.relname;
    end if;
  end loop;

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
    raise exception 'Unsafe browser default privileges remain';
  end if;
end
$verify$;
