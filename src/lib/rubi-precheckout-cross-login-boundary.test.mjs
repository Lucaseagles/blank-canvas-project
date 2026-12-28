import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("RUBI direct/admin checkout and partner checkout remain distinct, fail-closed paths", () => {
  const readiness = read("./rubi-precheckout.functions.ts");
  const component = read("../components/store/RubiPreCheckout.tsx");
  const acquisition = read("./rubi-partner-customer-acquisition.functions.ts");

  // Owner-configured direct HUB SKU destination remains available without partner context.
  assert.match(readiness, /Direct SKU checkout links are configured by the owner in the catalog/);
  assert.match(readiness, /if\s*\(partnerCode\)\s*\{/);
  assert.match(readiness, /const destination = approvedRubiCheckout\(product as any\)/);
  assert.match(readiness, /return \{ ready: true, destination \}/);

  // Partner context validates its own link/profile/grant and never falls back to direct checkout.
  const partnerBranch = readiness.split("if (partnerCode)")[1]?.split("\n    }")[0] ?? "";
  assert.match(partnerBranch, /hub_partner_referral_links/);
  assert.match(partnerBranch, /commercial_profiles/);
  assert.match(partnerBranch, /hub_partner_product_grants/);
  assert.match(partnerBranch, /return \{[\s\S]*ready: false/);
  assert.match(partnerBranch, /Checkout do parceiro aguardando link oficial/);
  assert.doesNotMatch(partnerBranch, /return \{ ready: true, destination \}/);

  // Acquisition and return observations must never be interpreted as financial confirmation.
  assert.match(component, /partner_ref: origin === "partner" \? partnerCode : undefined/);
  assert.match(component, /serverIntentRecorded/);
  assert.match(component, /not a provider callback, order, or payment proof/i);
  assert.match(acquisition, /on conflict\(customer_user_id\) do nothing/);
  assert.match(acquisition, /not a sale, payment, order or commission/i);
});
