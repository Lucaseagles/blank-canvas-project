-- Copy 03/09 P08: align Owner-only notification metrics with the actual dashboard contract.
-- The server-only caller passes the Owner identity established by requireOwnerRole;
-- the database function independently rechecks that identity because service_role has no auth.uid().

BEGIN;

DROP FUNCTION IF EXISTS public.get_notification_intelligence();

CREATE FUNCTION public.get_notification_intelligence(p_actor uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $rubi$
DECLARE
  result jsonb;
BEGIN
  IF p_actor IS NULL OR NOT public.has_role(p_actor, 'owner'::public.app_role) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT jsonb_build_object(
    'templates', (SELECT count(*) FROM public.notification_templates),
    'active_templates', (SELECT count(*) FROM public.notification_templates WHERE is_active),
    'logs_30d', (
      SELECT count(*) FROM public.notification_logs
       WHERE created_at >= pg_catalog.now() - interval '30 days'
    ),
    'queued_30d', (
      SELECT count(*) FROM public.notification_logs
       WHERE created_at >= pg_catalog.now() - interval '30 days'
         AND status IN ('pending', 'queued')
    ),
    'sent_30d', (
      SELECT count(*) FROM public.notification_logs
       WHERE created_at >= pg_catalog.now() - interval '30 days'
         AND status IN ('sent', 'success')
    ),
    'delivered_30d', (
      SELECT count(*) FROM public.notification_logs
       WHERE created_at >= pg_catalog.now() - interval '30 days'
         AND status = 'delivered'
    ),
    'failed_30d', (
      SELECT count(*) FROM public.notification_logs
       WHERE created_at >= pg_catalog.now() - interval '30 days'
         AND status IN ('failed', 'error')
    ),
    'other_status_30d', (
      SELECT count(*) FROM public.notification_logs
       WHERE created_at >= pg_catalog.now() - interval '30 days'
         AND status NOT IN ('pending', 'queued', 'sent', 'success', 'delivered', 'failed', 'error')
    ),
    'read_30d', (
      SELECT count(*) FROM public.notifications
       WHERE created_at >= pg_catalog.now() - interval '30 days' AND read IS TRUE
    ),
    'unread_30d', (
      SELECT count(*) FROM public.notifications
       WHERE created_at >= pg_catalog.now() - interval '30 days' AND read IS FALSE
    ),
    'read_unknown_30d', (
      SELECT count(*) FROM public.notifications
       WHERE created_at >= pg_catalog.now() - interval '30 days' AND read IS NULL
    ),
    'users_with_push', (SELECT count(DISTINCT user_id) FROM public.push_subscriptions),
    'retention_enabled', (
      SELECT count(*) FROM public.notification_preferences
       WHERE retention_enabled IS TRUE AND retention_choice_at IS NOT NULL
    ),
    'push_enabled', (
      SELECT count(*) FROM public.notification_preferences WHERE push_enabled IS TRUE
    ),
    'last_sent_at', (SELECT max(sent_at) FROM public.notification_logs)
  ) INTO result;

  RETURN result;
END;
$rubi$;

REVOKE ALL ON FUNCTION public.get_notification_intelligence(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_notification_intelligence(uuid)
  TO service_role;

COMMIT;
