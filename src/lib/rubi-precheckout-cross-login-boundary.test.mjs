import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("RUBI direct/admin checkout and partner checkout remain distinct, fail-closed paths", () => {
  const readiness = read("./rubi-precheckout.functions.ts");
  const component = read("../components/store/RubiPreCheckout.tsx");
  const acquisition = read("./rubi-partner-customer-acquisition.functions.ts");

  // The owner-configured direct HUB SKU destination remains the primary path
  // when no partner referral context is present.
  assert.match(readiness, /Direct SKU checkout links are configured by the owner in the catalog/);
  assert.match(readiness, /if\\s*\\(partnerCode\\)\\s*\\{/);
  assert.match(readiness, /const destination = approvedRubiCheckout\\(product as any\\)/);
  assert.match(readiness, /return \\{ ready: true, destination \\}/);

  // A partner context must never fall back to the direct/admin destination.
  const partnerBranch = readiness.split("if (partnerCode)")[1]?.split("\\n    }")[0] ?? "";
  assert.match(partnerBranch, /hub_partner_referral_links/);
  assert.match(partnerBranch, /commercial_profiles/);
  assert.match(partnerBranch, /hub_partner_product_grants/);
  assert.match(partnerBranch, /return \\{[\\s\\S]*ready: false/);
  assert.match(partnerBranch, /Checkout do parceiro aguardando link oficial/);
  assert.doesNotMatch(partnerBranch, /return \\{ ready: true, destination \\}/);

  // Partner acquisition and visit context are separate from payment/sale.
  assert.match(component, /partner_ref: origin === "partner" \\? partnerCode : undefined/);
  assert.match(component, /serverIntentRecorded/);
  assert.match(component, /not a provider callback, order, or payment proof/i);
  assert.match(acquisition, /on conflict\\(customer_user_id\\) do nothing/);
  assert.match(acquisition, /not a sale, payment, order or commission/i);
});
