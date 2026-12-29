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
