-- RUBI consumer price alerts: compare product price updates using OLD/NEW product rows.
-- The historical price_history INSERT trigger referenced OLD.price, which is not populated
-- for INSERT triggers. Move the alert decision to the products UPDATE event where both
-- OLD.current_price and NEW.current_price are available.
DROP TRIGGER IF EXISTS on_price_drop ON public.price_history;

CREATE OR REPLACE FUNCTION public.handle_price_drop_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.current_price < OLD.current_price THEN
    INSERT INTO public.notifications (user_id, type, title, body, product_id)
    SELECT
      pa.user_id,
      'price_alert',
      'Preço Baixou!',
      'O produto que você está monitorando caiu para R$ ' || NEW.current_price,
      NEW.id
    FROM public.price_alerts pa
    WHERE pa.product_id = NEW.id
      AND pa.is_active = true
      AND NEW.current_price <= pa.target_price;

    UPDATE public.price_alerts
    SET triggered_at = now(),
        is_active = false
    WHERE product_id = NEW.id
      AND is_active = true
      AND NEW.current_price <= target_price;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_product_price_drop ON public.products;
CREATE TRIGGER on_product_price_drop
AFTER UPDATE OF current_price ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.handle_price_drop_notification();
