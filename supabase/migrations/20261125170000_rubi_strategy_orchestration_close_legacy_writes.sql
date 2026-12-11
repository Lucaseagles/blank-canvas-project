-- Sprint 308 hardening: close legacy direct-write and RPC paths.
-- The application now performs Strategy Orchestration mutations only through
-- server-side, Owner-verified, atomically audited RPCs. Keep authenticated
-- reads available, but remove direct DML and legacy mutation RPC execution.

-- These legacy RPCs were introduced by Sprint 31 repository migrations, but
-- the verified production history does not contain those migration versions.
-- Revoke each overload when it exists in the production-derived baseline; absence
-- is valid and must not make a disposable historical replay fail.
DO $legacy_rpc_privileges$
DECLARE
  v_signature text;
BEGIN
  FOREACH v_signature IN ARRAY ARRAY[
    'public.create_strategy_orchestration(text, text, integer, text, uuid[])',
    'public.create_strategy_orchestration(text, text, integer, text, uuid[], uuid[])',
    'public.generate_strategy_orchestration_plan(uuid)',
    'public.approve_strategy_orchestration(uuid)'
  ] LOOP
    IF to_regprocedure(v_signature) IS NOT NULL THEN
      EXECUTE format(
        'REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated, service_role',
        v_signature
      );
    END IF;
  END LOOP;
END;
$legacy_rpc_privileges$;

-- Owner-only RLS policies are not an audit boundary: an Owner with table DML
-- grants could still mutate rows directly and bypass the audited RPCs.
revoke all on table public.strategy_orchestrations,
  public.strategy_orchestration_items,
  public.strategy_orchestration_videos
  from public, anon, authenticated;

grant select on table public.strategy_orchestrations,
  public.strategy_orchestration_items,
  public.strategy_orchestration_videos
  to authenticated;

-- Trusted server functions use the service-role client and audited RPCs.
grant select, insert, update, delete on table public.strategy_orchestrations,
  public.strategy_orchestration_items,
  public.strategy_orchestration_videos
  to service_role;

comment on table public.strategy_orchestrations is
  'Strategy Orchestration records; authenticated clients are read-only and mutations must use audited server RPCs.';
comment on table public.strategy_orchestration_items is
  'Strategy Orchestration strategy links; authenticated clients are read-only and mutations must use audited server RPCs.';
comment on table public.strategy_orchestration_videos is
  'Strategy Orchestration video links; authenticated clients are read-only and mutations must use audited server RPCs.';
