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
  catalogType: string;
  productId: string;
  occurredAt: string;
  paymentStatus: "pending" | "confirmed" | "cancelled" | "refunded" | "disputed";
  paymentEvidence: PartnerPurchaseEvidence;
};

export type PartnerAttributionEligibility = {
  partnerApproved: boolean;
  referralLinkActive: boolean;
  agreementActive: boolean;
  /** Server-resolved grant for the exact catalog + product pair being purchased. */
  productGrant: {
    catalogType: string;
    productId: string;
    active: boolean;
  };
  /** True when another partner/coupon/referral signal makes precedence ambiguous. */
  attributionConflict: boolean;
};

export type PartnerAttributionDecision =
  | {
      attributed: true;
      commercialProfileId: string;
      referralLinkId: string;
      catalogType: string;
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
        | "invalid_input"
        | "invalid_timestamp"
        | "purchase_before_acquisition"
        | "acquisition_expired"
        | "partner_not_approved"
        | "referral_link_inactive"
        | "agreement_inactive"
        | "product_grant_inactive"
        | "attribution_conflict"
        | "payment_not_confirmed"
        | "payment_evidence_missing";
    };

const MAX_ACQUISITION_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;
const PAYMENT_STATUSES = new Set(["pending", "confirmed", "cancelled", "refunded", "disputed"]);
const PAYMENT_EVIDENCE = new Set([
  "first_party_verified",
  "provider_verified",
  "owner_verified",
  "none",
]);

type RuntimeRecord = Record<string, unknown> & {
  purchase?: RuntimeRecord;
  eligibility?: RuntimeRecord;
  acquisition?: RuntimeRecord | null;
  customerUserId?: unknown;
  commercialProfileId?: unknown;
  referralLinkId?: unknown;
  acquiredProductId?: unknown;
  attributedAt?: unknown;
  expiresAt?: unknown;
  catalogType?: unknown;
  productId?: unknown;
  occurredAt?: unknown;
  paymentStatus?: unknown;
  paymentEvidence?: unknown;
  partnerApproved?: unknown;
  referralLinkActive?: unknown;
  agreementActive?: unknown;
  attributionConflict?: unknown;
  productGrant?: RuntimeRecord;
  active?: unknown;
};

const isRecord = (value: unknown): value is RuntimeRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const nonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const timestamp = (value: string): number => {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};

/**
 * Pure decision contract for first-touch partner attribution across the partner storefront.
 *
 * This boundary validates runtime payloads as well as TypeScript types. It does not create
 * orders, confirm provider payment, calculate commission, write a sale, or perform payouts.
 * Callers must supply trusted server-side snapshots and persist the decision atomically.
 */
export function resolvePartnerPurchaseAttribution(input: {
  acquisition: PartnerAcquisitionSnapshot | null;
  purchase: PartnerPurchaseSnapshot;
  eligibility: PartnerAttributionEligibility;
}): PartnerAttributionDecision {
  const raw: unknown = input;
  if (!isRecord(raw) || !isRecord(raw.purchase) || !isRecord(raw.eligibility)) {
    return { attributed: false, reason: "invalid_input" };
  }

  const purchase = raw.purchase;
  const eligibility = raw.eligibility;
  const acquisitionValue = raw.acquisition;

  if (
    !nonEmptyString(purchase.customerUserId) ||
    !nonEmptyString(purchase.catalogType) ||
    !nonEmptyString(purchase.productId) ||
    !nonEmptyString(purchase.occurredAt) ||
    typeof purchase.paymentStatus !== "string" ||
    !PAYMENT_STATUSES.has(purchase.paymentStatus) ||
    typeof purchase.paymentEvidence !== "string" ||
    !PAYMENT_EVIDENCE.has(purchase.paymentEvidence) ||
    typeof eligibility.partnerApproved !== "boolean" ||
    typeof eligibility.referralLinkActive !== "boolean" ||
    typeof eligibility.agreementActive !== "boolean" ||
    typeof eligibility.attributionConflict !== "boolean" ||
    !isRecord(eligibility.productGrant) ||
    !nonEmptyString(eligibility.productGrant.catalogType) ||
    !nonEmptyString(eligibility.productGrant.productId) ||
    typeof eligibility.productGrant.active !== "boolean"
  ) {
    return { attributed: false, reason: "invalid_input" };
  }

  if (acquisitionValue === null) {
    return { attributed: false, reason: "acquisition_missing" };
  }
  if (!isRecord(acquisitionValue)) {
    return { attributed: false, reason: "invalid_input" };
  }
  const acquisition = acquisitionValue;

  if (
    !nonEmptyString(acquisition.customerUserId) ||
    !nonEmptyString(acquisition.commercialProfileId) ||
    !nonEmptyString(acquisition.referralLinkId) ||
    !nonEmptyString(acquisition.acquiredProductId) ||
    !nonEmptyString(acquisition.attributedAt) ||
    !nonEmptyString(acquisition.expiresAt)
  ) {
    return { attributed: false, reason: "invalid_input" };
  }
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
  if (
    eligibility.productGrant.catalogType !== purchase.catalogType ||
    eligibility.productGrant.productId !== purchase.productId ||
    !eligibility.productGrant.active
  ) {
    return { attributed: false, reason: "product_grant_inactive" };
  }
  if (eligibility.attributionConflict) {
    return { attributed: false, reason: "attribution_conflict" };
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
    catalogType: purchase.catalogType,
    productId: purchase.productId,
    attributedAt: acquisition.attributedAt,
    purchaseAt: purchase.occurredAt,
    evidence: purchase.paymentEvidence as Exclude<PartnerPurchaseEvidence, "none">,
    rule: "immutable_first_touch_partner_storefront_90d",
  };
}
