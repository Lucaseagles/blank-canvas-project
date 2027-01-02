-- Copy 03/09 P08: notification templates and logs are read only through Owner-guarded server functions.
-- Preserve existing Owner RLS policies as defense in depth; service_role remains the only table client.

BEGIN;

REVOKE ALL ON TABLE public.notification_templates, public.notification_logs
  FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.notification_templates, public.notification_logs
  TO service_role;

COMMIT;
