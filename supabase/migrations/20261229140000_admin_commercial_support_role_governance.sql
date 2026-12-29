-- Establish separate administrative identities without granting anyone access automatically.
alter type public.app_role add value if not exists 'commercial_admin';
alter type public.app_role add value if not exists 'support_admin';
