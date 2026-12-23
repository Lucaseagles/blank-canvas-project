import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261217193000_rubi_video_multicatalog_foundation.sql", import.meta.url), "utf8");
const legacy = readFileSync(new URL("../../supabase/migrations/20260821032935_9cbc8b01-b26c-48aa-86b4-f30de18fbf63.sql", import.meta.url), "utf8");

test("video association migration preserves existing marketplace rows", () => {
  assert.match(migration, /source_kind text not null default 'marketplace_product'/);
  assert.match(migration, /alter column product_id drop not null/);
  assert.match(migration, /source_kind = 'marketplace_product' and product_id is not null and hub_product_id is null/);
  assert.match(migration, /source_kind = 'hub_product' and product_id is null and hub_product_id is not null/);
  assert.match(migration, /references public\.hub_products\(id\) on delete cascade/);
  assert.match(migration, /begin;[\s\S]*commit;/i);
  assert.match(legacy, /product_id\s+uuid\s+references\s+public\.products\(id\)\s+on delete cascade not null/i);
});

test("video association migration enforces separate catalog uniqueness", () => {
  assert.match(legacy, /unique\s*\(video_id,\s*product_id\)/i);
  assert.match(migration, /video_products_hub_identity[\s\S]*where source_kind = 'hub_product'/);
  assert.doesNotMatch(migration, /create\s+unique\s+index\s+video_products_marketplace_identity/i);
  assert.match(migration, /source_kind in \('marketplace_product', 'hub_product'\)/);
});

test("video association migration does not create a parallel association table or weaken RLS", () => {
  assert.doesNotMatch(migration, /create\s+table/i);
  assert.doesNotMatch(migration, /disable row level security/i);
  assert.doesNotMatch(migration, /drop policy/i);
  assert.doesNotMatch(migration, /grant\s+all/i);
});
