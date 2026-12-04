export type PartnerAcquisitionSnapshot = {
  customerUserId: string;
  commercialProfileId: string;
  referralLinkId: string;
  acquiredProductId: string;
  attributedAt: string;
  expiresAt: string;
};

export type PartnerPurchaseEvidence =
  | "first_party_verified"
  | "provider_verified"
  | "owner_verified"
  | "none";

export type PartnerPurchaseSnapshot = {
  customerUserId: string;
  productId: string;
  occurredAt: string;
  paymentStatus: "pending" | "confirmed" | "cancelled" | "refunded" | "disputed";
  paymentEvidence: PartnerPurchaseEvidence;
};

export type PartnerAttributionEligibility = {
  partnerApproved: boolean;
  referralLinkActive: boolean;
  agreementActive: boolean;
  /** Server-verified grant for the exact product being purchased. */
  productGrantActive: boolean;
};

export type PartnerAttributionDecision =
  | {
      attributed: true;
      commercialProfileId: string;
      referralLinkId: string;
      productId: string;
      attributedAt: string;
      purchaseAt: string;
      evidence: Exclude<PartnerPurchaseEvidence, "none">;
      rule: "immutable_first_touch_partner_storefront_90d";
    }
  | {
      attributed: false;
      reason:
        | "acquisition_missing"
        | "customer_mismatch"
        | "invalid_timestamp"
        | "purchase_before_acquisition"
        | "acquisition_expired"
        | "partner_not_approved"
        | "referral_link_inactive"
        | "agreement_inactive"
        | "product_grant_inactive"
        | "payment_not_confirmed"
        | "payment_evidence_missing";
    };

const MAX_ACQUISITION_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;

const timestamp = (value: string): number => {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};

/**
 * Pure decision contract for first-touch partner attribution across the partner storefront.
 *
 * It does not create an order, confirm provider payment, calculate commission,
 * write a sale, or perform a payout. Callers must supply trusted server-side
 * snapshots and must persist the returned decision atomically with the order.
 */
export function resolvePartnerPurchaseAttribution(input: {
  acquisition: PartnerAcquisitionSnapshot | null;
  purchase: PartnerPurchaseSnapshot;
  eligibility: PartnerAttributionEligibility;
}): PartnerAttributionDecision {
  const { acquisition, purchase, eligibility } = input;
  if (!acquisition) return { attributed: false, reason: "acquisition_missing" };
  if (acquisition.customerUserId !== purchase.customerUserId) {
    return { attributed: false, reason: "customer_mismatch" };
  }

  const acquiredAt = timestamp(acquisition.attributedAt);
  const expiresAt = timestamp(acquisition.expiresAt);
  const purchaseAt = timestamp(purchase.occurredAt);
  if (
    ![acquiredAt, expiresAt, purchaseAt].every(Number.isFinite) ||
    expiresAt <= acquiredAt ||
    expiresAt - acquiredAt > MAX_ACQUISITION_WINDOW_MS
  ) {
    return { attributed: false, reason: "invalid_timestamp" };
  }
  if (purchaseAt < acquiredAt) {
    return { attributed: false, reason: "purchase_before_acquisition" };
  }
  if (purchaseAt >= expiresAt) {
    return { attributed: false, reason: "acquisition_expired" };
  }
  if (!eligibility.partnerApproved) {
    return { attributed: false, reason: "partner_not_approved" };
  }
  if (!eligibility.referralLinkActive) {
    return { attributed: false, reason: "referral_link_inactive" };
  }
  if (!eligibility.agreementActive) {
    return { attributed: false, reason: "agreement_inactive" };
  }
  // The grant is resolved for purchase.productId, not acquisition.acquiredProductId.
  // This permits a later eligible storefront product without granting blanket commission rights.
  if (!eligibility.productGrantActive) {
    return { attributed: false, reason: "product_grant_inactive" };
  }
  if (purchase.paymentStatus !== "confirmed") {
    return { attributed: false, reason: "payment_not_confirmed" };
  }
  if (purchase.paymentEvidence === "none") {
    return { attributed: false, reason: "payment_evidence_missing" };
  }

  return {
    attributed: true,
    commercialProfileId: acquisition.commercialProfileId,
    referralLinkId: acquisition.referralLinkId,
    productId: purchase.productId,
    attributedAt: acquisition.attributedAt,
    purchaseAt: purchase.occurredAt,
    evidence: purchase.paymentEvidence,
    rule: "immutable_first_touch_same_product_90d",
  };
}
