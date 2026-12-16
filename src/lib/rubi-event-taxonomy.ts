import { trackEvent, type AnalyticsOptions } from "@/lib/analytics";

/**
 * Canonical first-party RUBI event names.
 * These events describe observed application behavior; none is payment proof.
 */
export const RUBI_EVENT = {
  STOREFRONT_VIEWED: "storefront_viewed",
  PRODUCT_OFFER_VIEWED: "product_offer_viewed",
  VIDEO_PRODUCT_CLICKED: "video_product_clicked",
  PRECHECKOUT_VIEWED: "precheckout_viewed",
  PRECHECKOUT_EXIT_OBSERVED: "precheckout_exit_observed",
  CHECKOUT_CTA_CLICKED: "checkout_cta_clicked",
  CHECKOUT_REDIRECT_STARTED: "checkout_redirect_started",
  CHECKOUT_REDIRECT_BLOCKED: "checkout_redirect_blocked",
  CHECKOUT_REDIRECT_FAILED: "checkout_redirect_failed",
  CHECKOUT_RETURN_OBSERVED: "checkout_return_observed",
  PURCHASE_DECLARATION_SUBMITTED: "purchase_declaration_submitted",
  PARTNER_PORTAL_VIEWED: "partner_portal_viewed",
  PARTNER_ONBOARDING_STARTED: "partner_onboarding_started",
  PARTNER_ONBOARDING_SUBMITTED: "partner_onboarding_submitted",
  PARTNER_REFERRAL_LINK_CREATED: "partner_referral_link_created",
  PARTNER_CAMPAIGN_CREATED: "partner_campaign_created",
  PARTNER_PRECHECKOUT_CUSTOMIZATION_SAVED: "partner_precheckout_customization_saved",
  PARTNER_TRAINING_COMPLETED: "partner_training_completed",
  PROVIDER_ORDER_MATCHED: "provider_order_matched",
  PROVIDER_PAYMENT_SETTLED: "provider_payment_settled",
  PROVIDER_ORDER_CANCELLED: "provider_order_cancelled",
  PROVIDER_REFUND_RECORDED: "provider_refund_recorded",
} as const;

export type RubiEventName = typeof RUBI_EVENT[keyof typeof RUBI_EVENT];

/**
 * Canonical event writer. The existing analytics_events table remains the
 * single first-party observation source. Metadata must be allowlisted by the
 * caller and must never contain PII, credentials, payment data or raw URLs.
 */
export function trackRubiEvent(
  eventName: RubiEventName,
  metadata: Record<string, unknown> = {},
  options: AnalyticsOptions = {},
): Promise<boolean> {
  return trackEvent(eventName, {
    event_schema_version: 1,
    ...metadata,
  }, options);
}
