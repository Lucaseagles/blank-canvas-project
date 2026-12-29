-- Establish separate administrative identities without granting anyone access automatically.
alter type public.app_role add value if not exists 'commercial_admin';
alter type public.app_role add value if not exists 'support_admin';

-- Only the immutable founding Master can assign these limited roles.
-- The RPC is invoker-security and callable only by the trusted service role.
create or replace function public.rubi_manage_admin_profile(
  p_actor uuid,
  p_target uuid,
  p_role public.app_role,
  p_grant boolean
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  founding_owner uuid;
  had_role boolean;
begin
  select user_id into founding_owner
  from public.rubi_primary_master
  where singleton = 1
  for share;

  if founding_owner is null
    or founding_owner <> p_actor
    or not exists (
      select 1 from public.user_roles
      where user_id = p_actor and role = 'owner'::public.app_role
    ) then
    raise exception 'Founding Master authorization required';
  end if;

  if p_target is null or p_target = founding_owner then
    raise exception 'Invalid administrative profile target';
  end if;

  if p_role not in (
    'commercial_admin'::public.app_role,
    'support_admin'::public.app_role
  ) then
    raise exception 'Only Commercial Admin and Support Admin roles may be managed here';
  end if;

  if not exists (select 1 from auth.users where id = p_target) then
    raise exception 'Target user must already exist';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_target::text, 23));

  select exists (
    select 1 from public.user_roles
    where user_id = p_target and role = p_role
  ) into had_role;

  if p_grant then
    insert into public.user_roles(user_id, role)
    values (p_target, p_role)
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles
    where user_id = p_target and role = p_role;
  end if;

  insert into public.admin_audit_log(
    actor_user_id, actor_email, action_type, entity_type, entity_id,
    previous_value, new_value
  ) values (
    p_actor, null,
    case when p_grant then 'RUBI_ADMIN_PROFILE_GRANTED' else 'RUBI_ADMIN_PROFILE_REVOKED' end,
    'user_role', p_target,
    jsonb_build_object('role', p_role::text, 'granted', had_role),
    jsonb_build_object('role', p_role::text, 'granted', p_grant)
  );
end;
$$;

revoke all on function public.rubi_manage_admin_profile(uuid, uuid, public.app_role, boolean)
  from public, anon, authenticated;
grant execute on function public.rubi_manage_admin_profile(uuid, uuid, public.app_role, boolean)
  to service_role;

comment on function public.rubi_manage_admin_profile(uuid, uuid, public.app_role, boolean) is
  'Founding Master only: audited assignment/revocation of limited Commercial Admin and Support Admin roles. No role is granted by migration.';
