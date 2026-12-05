import test from "node:test";
import assert from "node:assert/strict";
import { resolvePartnerPurchaseAttribution } from "./rubi-partner-attribution-decision.ts";

const acquisition = {
  customerUserId: "customer-a",
  commercialProfileId: "partner-a",
  referralLinkId: "link-a",
  acquiredProductId: "product-a",
  attributedAt: "2025-12-01T10:00:00.000Z",
  expiresAt: "2026-03-01T10:00:00.000Z",
};
const purchase = {
  customerUserId: "customer-a",
  catalogType: "hub",
  productId: "product-a",
  occurredAt: "2026-01-15T10:00:00.000Z",
  paymentStatus: "confirmed",
  paymentEvidence: "provider_verified",
};
const eligibility = {
  partnerApproved: true,
  referralLinkActive: true,
  agreementActive: true,
  productGrant: { catalogType: "hub", productId: "product-a", active: true },
  attributionConflict: false,
};

test("attributes a confirmed purchase when the exact catalog/product grant is active", () => {
  assert.deepEqual(resolvePartnerPurchaseAttribution({ acquisition, purchase, eligibility }), {
    attributed: true,
    commercialProfileId: "partner-a",
    referralLinkId: "link-a",
    catalogType: "hub",
    productId: "product-a",
    attributedAt: acquisition.attributedAt,
    purchaseAt: purchase.occurredAt,
    evidence: "provider_verified",
    rule: "immutable_first_touch_partner_storefront_90d",
  });
});

test("allows a different product only with a grant for the exact catalog and product", () => {
  const laterPurchase = { ...purchase, productId: "product-b" };
  const matchingGrant = { ...eligibility, productGrant: { catalogType: "hub", productId: "product-b", active: true } };
  assert.equal(resolvePartnerPurchaseAttribution({ acquisition, purchase: laterPurchase, eligibility: matchingGrant }).attributed, true);
  for (const productGrant of [
    { catalogType: "marketplace", productId: "product-b", active: true },
    { catalogType: "hub", productId: "product-a", active: true },
    { catalogType: "hub", productId: "product-b", active: false },
  ]) {
    assert.deepEqual(
      resolvePartnerPurchaseAttribution({ acquisition, purchase: laterPurchase, eligibility: { ...eligibility, productGrant } }),
      { attributed: false, reason: "product_grant_inactive" },
    );
  }
});

test("fails closed on malformed runtime payloads and unknown payment evidence", () => {
  const cases = [
    { purchase: { ...purchase, paymentEvidence: "invented_provider" } },
    { purchase: { ...purchase, paymentEvidence: undefined } },
    { purchase: { ...purchase, paymentStatus: "settled-ish" } },
    { purchase: { ...purchase, customerUserId: " " } },
    { purchase: { ...purchase, catalogType: "" } },
    { purchase: { ...purchase, productId: null } },
    { eligibility: { ...eligibility, partnerApproved: "true" } },
    { eligibility: { ...eligibility, productGrant: { ...eligibility.productGrant, active: 1 } } },
    { eligibility: { ...eligibility, productGrant: null } },
    { acquisition: { ...acquisition, commercialProfileId: "" } },
  ];
  for (const override of cases) {
    assert.deepEqual(
      resolvePartnerPurchaseAttribution({ acquisition, purchase, eligibility, ...override }),
      { attributed: false, reason: "invalid_input" },
    );
  }
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({ acquisition, purchase: null, eligibility }),
    { attributed: false, reason: "invalid_input" },
  );
});

test("routes ambiguous multi-partner or coupon precedence to manual review", () => {
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition,
      purchase,
      eligibility: { ...eligibility, attributionConflict: true },
    }),
    { attributed: false, reason: "attribution_conflict" },
  );
});

test("does not attribute another customer's purchase", () => {
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition,
      purchase: { ...purchase, customerUserId: "customer-b" },
      eligibility,
    }),
    { attributed: false, reason: "customer_mismatch" },
  );
});

test("rejects missing acquisition and invalid or expired windows", () => {
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({ acquisition: null, purchase, eligibility }),
    { attributed: false, reason: "acquisition_missing" },
  );
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition: { ...acquisition, attributedAt: "not-a-date" },
      purchase,
      eligibility,
    }),
    { attributed: false, reason: "invalid_timestamp" },
  );
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition,
      purchase: { ...purchase, occurredAt: "2025-11-30T23:59:59.999Z" },
      eligibility,
    }),
    { attributed: false, reason: "purchase_before_acquisition" },
  );
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition: { ...acquisition, expiresAt: "2026-01-10T10:00:00.000Z" },
      purchase,
      eligibility,
    }),
    { attributed: false, reason: "acquisition_expired" },
  );
});

test("requires approved partner, active link, agreement and confirmed payment", () => {
  for (const key of ["partnerApproved", "referralLinkActive", "agreementActive"]) {
    assert.deepEqual(
      resolvePartnerPurchaseAttribution({
        acquisition,
        purchase,
        eligibility: { ...eligibility, [key]: false },
      }),
      { attributed: false, reason: key === "partnerApproved" ? "partner_not_approved" : key === "referralLinkActive" ? "referral_link_inactive" : "agreement_inactive" },
    );
  }
  for (const paymentStatus of ["pending", "cancelled", "refunded", "disputed"]) {
    assert.deepEqual(
      resolvePartnerPurchaseAttribution({
        acquisition,
        purchase: { ...purchase, paymentStatus },
        eligibility,
      }),
      { attributed: false, reason: "payment_not_confirmed" },
    );
  }
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition,
      purchase: { ...purchase, paymentEvidence: "none" },
      eligibility,
    }),
    { attributed: false, reason: "payment_evidence_missing" },
  );
});

test("decision remains pure and does not mutate trusted snapshots", () => {
  const before = structuredClone({ acquisition, purchase, eligibility });
  resolvePartnerPurchaseAttribution({ acquisition, purchase, eligibility });
  assert.deepEqual({ acquisition, purchase, eligibility }, before);
});
