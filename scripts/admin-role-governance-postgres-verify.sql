-- Replay the role governance contract without assigning access automatically.
do $enum_check$
begin
  if not exists (select 1 from pg_enum e join pg_type t on t.oid=e.enumtypid
    join pg_namespace n on n.oid=t.typnamespace
    where n.nspname='public' and t.typname='app_role' and e.enumlabel='commercial_admin') then
    raise exception 'commercial_admin enum value missing';
  end if;
  if not exists (select 1 from pg_enum e join pg_type t on t.oid=e.enumtypid
    join pg_namespace n on n.oid=t.typnamespace
    where n.nspname='public' and t.typname='app_role' and e.enumlabel='support_admin') then
    raise exception 'support_admin enum value missing';
  end if;
  if exists (select 1 from public.user_roles where role in ('commercial_admin','support_admin')) then
    raise exception 'Migration unexpectedly assigned a limited administrator role';
  end if;
end
$enum_check$;

do $privilege_check$
begin
  if has_function_privilege('anon','public.rubi_manage_admin_profile(uuid,uuid,public.app_role,boolean)','EXECUTE')
    or has_function_privilege('authenticated','public.rubi_manage_admin_profile(uuid,uuid,public.app_role,boolean)','EXECUTE') then
    raise exception 'Browser roles can execute the administrative role RPC';
  end if;
  if not has_function_privilege('service_role','public.rubi_manage_admin_profile(uuid,uuid,public.app_role,boolean)','EXECUTE') then
    raise exception 'Trusted service role cannot execute the administrative role RPC';
  end if;
end
$privilege_check$;

set role service_role;
do $rpc_check$
declare
  v_actor uuid := '11111111-1111-4111-8111-111111111111';
  v_target uuid := '22222222-2222-4222-8222-222222222222';
  v_before integer;
  v_after integer;
  v_audit public.admin_audit_log%rowtype;
begin
  begin
    perform public.rubi_manage_admin_profile(v_actor,v_target,'commercial_admin',true);
    raise exception 'Administrative role grant unexpectedly succeeded';
  exception when others then
    if sqlerrm = 'Administrative role grant unexpectedly succeeded' then raise; end if;
    if position('grants remain disabled' in sqlerrm) = 0 then raise; end if;
  end;

  if exists (select 1 from public.user_roles where user_id=v_target and role='commercial_admin') then
    raise exception 'Blocked role grant created an assignment';
  end if;
  if exists (select 1 from public.admin_audit_log where entity_type='user_role') then
    raise exception 'Blocked role grant created an audit event';
  end if;

  insert into public.user_roles(user_id,role) values (v_target,'support_admin');
  perform public.rubi_manage_admin_profile(v_actor,v_target,'support_admin',false);
  if exists (select 1 from public.user_roles where user_id=v_target and role='support_admin') then
    raise exception 'Founding Master could not revoke an existing limited role';
  end if;

  select * into v_audit from public.admin_audit_log
  where entity_type='user_role' and entity_id=v_target
  order by created_at desc limit 1;
  if v_audit.action_type <> 'RUBI_ADMIN_PROFILE_REVOKED'
    or v_audit.previous_value->>'granted' <> 'true'
    or v_audit.new_value->>'granted' <> 'false' then
    raise exception 'Role revocation audit before/after is incomplete';
  end if;

  select count(*) into v_before from public.admin_audit_log where entity_type='user_role';
  perform public.rubi_manage_admin_profile(v_actor,v_target,'support_admin',false);
  select count(*) into v_after from public.admin_audit_log where entity_type='user_role';
  if v_after <> v_before then raise exception 'No-op revocation created a misleading audit event'; end if;
end
$rpc_check$;
reset role;
