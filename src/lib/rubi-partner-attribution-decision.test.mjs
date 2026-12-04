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
  productId: "product-a",
  occurredAt: "2026-01-15T10:00:00.000Z",
  paymentStatus: "confirmed",
  paymentEvidence: "provider_verified",
};
const eligibility = {
  partnerApproved: true,
  referralLinkActive: true,
  agreementActive: true,
  productGrantActive: true,
};

test("attributes a confirmed purchase of an eligible partner storefront product for the acquired customer", () => {
  const decision = resolvePartnerPurchaseAttribution({ acquisition, purchase, eligibility });
  assert.deepEqual(decision, {
    attributed: true,
    commercialProfileId: "partner-a",
    referralLinkId: "link-a",
    productId: "product-a",
    attributedAt: acquisition.attributedAt,
    purchaseAt: purchase.occurredAt,
    evidence: "provider_verified",
    rule: "immutable_first_touch_partner_storefront_90d",
  });
});

test("attributes a different product only when that exact product has an active partner grant", () => {
  const decision = resolvePartnerPurchaseAttribution({
    acquisition,
    purchase: { ...purchase, productId: "product-b" },
    eligibility,
  });
  assert.equal(decision.attributed, true);
  assert.equal(decision.productId, "product-b");
  const denied = resolvePartnerPurchaseAttribution({
    acquisition,
    purchase: { ...purchase, productId: "product-b" },
    eligibility: { ...eligibility, productGrantActive: false },
  });
  assert.deepEqual(denied, { attributed: false, reason: "product_grant_inactive" });
});

test("does not attribute another customer's purchase", () => {
  const decision = resolvePartnerPurchaseAttribution({
    acquisition,
    purchase: { ...purchase, customerUserId: "customer-b" },
    eligibility,
  });
  assert.deepEqual(decision, { attributed: false, reason: "customer_mismatch" });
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

test("requires current partner, link, agreement and product-grant eligibility", () => {
  for (const key of Object.keys(eligibility)) {
    const decision = resolvePartnerPurchaseAttribution({
      acquisition,
      purchase,
      eligibility: { ...eligibility, [key]: false },
    });
    const reasons = {
      partnerApproved: "partner_not_approved",
      referralLinkActive: "referral_link_inactive",
      agreementActive: "agreement_inactive",
      productGrantActive: "product_grant_inactive",
    };
    assert.deepEqual(decision, { attributed: false, reason: reasons[key] });
  }
});

test("never turns pending, cancelled, refunded or disputed purchases into commissions", () => {
  for (const paymentStatus of ["pending", "cancelled", "refunded", "disputed"]) {
    const decision = resolvePartnerPurchaseAttribution({
      acquisition,
      purchase: { ...purchase, paymentStatus },
      eligibility,
    });
    assert.deepEqual(decision, { attributed: false, reason: "payment_not_confirmed" });
  }
});

test("requires payment evidence and rejects a purchase before acquisition", () => {
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition,
      purchase: { ...purchase, paymentEvidence: "none" },
      eligibility,
    }),
    { attributed: false, reason: "payment_evidence_missing" },
  );
  assert.deepEqual(
    resolvePartnerPurchaseAttribution({
      acquisition,
      purchase: { ...purchase, occurredAt: "2025-11-30T23:59:59.999Z" },
      eligibility,
    }),
    { attributed: false, reason: "purchase_before_acquisition" },
  );
});

test("decision function is pure and does not mutate evidence snapshots", () => {
  const beforeAcquisition = structuredClone(acquisition);
  const beforePurchase = structuredClone(purchase);
  resolvePartnerPurchaseAttribution({ acquisition, purchase, eligibility });
  assert.deepEqual(acquisition, beforeAcquisition);
  assert.deepEqual(purchase, beforePurchase);
});
