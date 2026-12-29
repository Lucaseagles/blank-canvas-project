import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const banners = readFileSync(new URL("../routes/admin/banner-preview.tsx", import.meta.url), "utf8");
const campaigns = readFileSync(new URL("../routes/admin/campaigns.tsx", import.meta.url), "utf8");
const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");

test("banner administration displays the audited history for the canonical banners setting", () => {
  assert.ok(banners.includes('entityTypes={["banners"]}'));
  assert.ok(banners.includes("Histórico de banners"));
  assert.ok(history.includes("getAdminAuditLog"));
});

test("campaign administration displays both legacy campaign and master campaign audit events", () => {
  assert.ok(campaigns.includes('entityTypes={["campaign","rubi_master_campaign_plan"]}'));
  assert.ok(campaigns.includes("Histórico de campanhas"));
});

test("shared audit panel masks actor identifiers and summarizes safe before-after fields", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.ok(history.includes("maskAdminAuditActor"));
  assert.ok(history.includes("summarizeAdminAuditValue"));
  assert.ok(history.includes("Antes"));
  assert.ok(history.includes("Depois"));
});

test("campaign manager previews configured consumer content without fabricated metrics", () => {
  assert.ok(campaigns.includes("Prévia do consumidor"));
  assert.ok(campaigns.includes("campaign_products?.length"));
  assert.ok(campaigns.includes("sem estimativas de venda ou conversão"));
  assert.doesNotMatch(campaigns, /rose-|pink-|fuchsia-/i);
});
