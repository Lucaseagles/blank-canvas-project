\set ON_ERROR_STOP on

-- Disposable PostgreSQL integration proof for the consumer price-alert trigger.
-- All fixtures and notifications are rolled back; never run against production.
BEGIN;

CREATE TEMP TABLE rubi_price_alert_qa_ids (
  consumer_id uuid NOT NULL,
  merchant_id uuid NOT NULL,
  target_product_id uuid NOT NULL,
  below_target_product_id uuid NOT NULL,
  no_alert_product_id uuid NOT NULL
) ON COMMIT DROP;

INSERT INTO pg_temp.rubi_price_alert_qa_ids
VALUES (
  :'consumer_id'::uuid,
  :'merchant_id'::uuid,
  gen_random_uuid(),
  gen_random_uuid(),
  gen_random_uuid()
);

INSERT INTO public.products (id, title, current_price, status, slug)
SELECT target_product_id, 'RUBI price alert QA target', 20.00, 'active',
       'rubi-price-alert-target-' || target_product_id::text
FROM pg_temp.rubi_price_alert_qa_ids
UNION ALL
SELECT below_target_product_id, 'RUBI price alert QA below target', 20.00, 'active',
       'rubi-price-alert-below-' || below_target_product_id::text
FROM pg_temp.rubi_price_alert_qa_ids
UNION ALL
SELECT no_alert_product_id, 'RUBI price alert QA no alert', 20.00, 'active',
       'rubi-price-alert-none-' || no_alert_product_id::text
FROM pg_temp.rubi_price_alert_qa_ids;

-- One user reaches their target; another user's stricter target is not reached.
INSERT INTO public.price_alerts (user_id, product_id, target_price, is_active)
SELECT consumer_id, target_product_id, 18.00, true
FROM pg_temp.rubi_price_alert_qa_ids
UNION ALL
SELECT merchant_id, target_product_id, 15.00, true
FROM pg_temp.rubi_price_alert_qa_ids;

-- A separate alert remains active when the price falls but stays above its target.
INSERT INTO public.price_alerts (user_id, product_id, target_price, is_active)
SELECT consumer_id, below_target_product_id, 10.00, true
FROM pg_temp.rubi_price_alert_qa_ids;

-- First prove that notification + alert transition are part of the same transaction.
SAVEPOINT price_alert_atomicity_probe;

UPDATE public.products
SET current_price = 17.00
WHERE id = (SELECT target_product_id FROM pg_temp.rubi_price_alert_qa_ids);

DO $assert_triggered$
DECLARE
  ids record;
BEGIN
  SELECT * INTO ids FROM pg_temp.rubi_price_alert_qa_ids;

  IF (SELECT count(*) FROM public.notifications
      WHERE product_id = ids.target_product_id AND type = 'price_alert') <> 1 THEN
    RAISE EXCEPTION 'Expected exactly one price_alert notification for the eligible owner';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.notifications
    WHERE product_id = ids.target_product_id
      AND type = 'price_alert'
      AND user_id = ids.consumer_id
  ) THEN
    RAISE EXCEPTION 'Price alert notification was not isolated to the eligible consumer';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.notifications
    WHERE product_id = ids.target_product_id
      AND type = 'price_alert'
      AND user_id = ids.merchant_id
  ) THEN
    RAISE EXCEPTION 'Notification leaked to a user whose target price was not reached';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.price_alerts
    WHERE product_id = ids.target_product_id
      AND user_id = ids.consumer_id
      AND is_active = false
      AND triggered_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Eligible price alert was not atomically marked as triggered';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.price_alerts
    WHERE product_id = ids.target_product_id
      AND user_id = ids.merchant_id
      AND is_active = true
      AND triggered_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Ineligible user alert was incorrectly consumed';
  END IF;
END;
$assert_triggered$;

ROLLBACK TO SAVEPOINT price_alert_atomicity_probe;

DO $assert_rollback$
DECLARE
  ids record;
BEGIN
  SELECT * INTO ids FROM pg_temp.rubi_price_alert_qa_ids;

  IF (SELECT current_price FROM public.products WHERE id = ids.target_product_id) <> 20.00 THEN
    RAISE EXCEPTION 'Savepoint rollback did not restore the product price';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.notifications
    WHERE product_id = ids.target_product_id AND type = 'price_alert'
  ) THEN
    RAISE EXCEPTION 'Savepoint rollback left a price alert notification behind';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.price_alerts
    WHERE product_id = ids.target_product_id
      AND user_id = ids.consumer_id
      AND is_active = true
      AND triggered_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Savepoint rollback did not restore the eligible alert';
  END IF;
END;
$assert_rollback$;

-- Re-run the real trigger and assert the final committed-within-transaction state.
UPDATE public.products
SET current_price = 17.00
WHERE id = (SELECT target_product_id FROM pg_temp.rubi_price_alert_qa_ids);

UPDATE public.products
SET current_price = 18.00
WHERE id = (SELECT below_target_product_id FROM pg_temp.rubi_price_alert_qa_ids);

UPDATE public.products
SET current_price = 19.00
WHERE id = (SELECT no_alert_product_id FROM pg_temp.rubi_price_alert_qa_ids);

DO $assert_all_scenarios$
DECLARE
  ids record;
BEGIN
  SELECT * INTO ids FROM pg_temp.rubi_price_alert_qa_ids;

  IF (SELECT count(*) FROM public.notifications
      WHERE product_id = ids.target_product_id AND type = 'price_alert') <> 1 THEN
    RAISE EXCEPTION 'Target-reaching price drop did not produce exactly one notification';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.notifications
    WHERE product_id IN (ids.below_target_product_id, ids.no_alert_product_id)
      AND type = 'price_alert'
  ) THEN
    RAISE EXCEPTION 'Price drop above target or product without alerts produced a notification';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.price_alerts
    WHERE product_id = ids.below_target_product_id
      AND user_id = ids.consumer_id
      AND is_active = true
      AND triggered_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Alert above target was incorrectly deactivated';
  END IF;

  IF (SELECT count(*) FROM public.price_alerts
      WHERE product_id = ids.no_alert_product_id) <> 0 THEN
    RAISE EXCEPTION 'No-alert fixture unexpectedly contains alert rows';
  END IF;
END;
$assert_all_scenarios$;

ROLLBACK;
