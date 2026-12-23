import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("video create/update and product associations use one audited RPC", () => {
  const api = read("./video.functions.ts");
  const save = api.slice(api.indexOf("export const saveVideo"), api.indexOf("export const setVideoStatus"));
  assert.match(save, /rpc\("rubi_manage_video_multicatalog_audited"/);
  assert.match(save, /p_product_refs: productRefs \?\? \(productIds \? productIds\.map/);
  assert.match(save, /p_actor: context\.userId/);
  assert.doesNotMatch(save, /\.from\("videos"\)\.(insert|update|delete)|\.from\("video_products"\)\.(insert|update|delete)/);
});

test("video status and delete are owner-gated audited RPC operations", () => {
  const api = read("./video.functions.ts");
  const status = api.slice(api.indexOf("export const setVideoStatus"), api.indexOf("export const deleteVideo"));
  const deletion = api.slice(api.indexOf("export const deleteVideo"));
  for (const section of [status, deletion]) {
    assert.match(section, /middleware\(\[requireOwnerRole\]\)/);
    assert.match(section, /rpc\("rubi_manage_video_audited"/);
    assert.match(section, /p_actor: context\.userId/);
  }
});

test("bridge video writes and deletes are owner-gated and audited", () => {
  const api = read("./bridge-video.functions.ts");
  for (const name of ["saveBridgeVideo", "deleteBridgeVideo"]) {
    const start = api.indexOf(`export const ${name}`);
    const section = api.slice(start);
    assert.match(section, /middleware\(\[requireOwnerRole\]\)/);
    assert.match(section, /rpc\('rubi_manage_bridge_video_audited'/);
    assert.match(section, /p_actor: context\.userId/);
  }
  assert.match(api, /assertPlatformLink\(data\.platform, data\.link\)/);
});

test("SQL enforces Owner, row locks, atomic associations and audit writes", () => {
  const sql = read("../../supabase/migrations/20261116200000_rubi_video_atomic_audit.sql");
  assert.match(sql, /security invoker/);
  assert.match(sql, /user_roles r where r.user_id=p_actor and r.role='owner'/);
  assert.match(sql, /Owner authorization required/);
  assert.match(sql, /for update/);
  assert.match(sql, /delete from public\.video_products/);
  assert.match(sql, /insert into public\.video_products/);
  for (const event of ["RUBI_VIDEO_CREATED","RUBI_VIDEO_UPDATED","RUBI_VIDEO_STATUS_CHANGED","RUBI_VIDEO_DELETED","RUBI_BRIDGE_VIDEO_CREATED","RUBI_BRIDGE_VIDEO_UPDATED","RUBI_BRIDGE_VIDEO_DELETED"]) assert.match(sql, new RegExp(event));
  assert.equal((sql.match(/insert into public\.admin_audit_log/g) || []).length, 5);
  assert.match(sql, /coalesce\(nullif\(p_payload->>'status',''\),'draft'\)/);
  assert.doesNotMatch(sql, /nullif\(p_payload->>'status','draft'\)/);
  assert.match(sql, /revoke all on function public\.rubi_manage_video_audited/);
  assert.match(sql, /revoke all on function public\.rubi_manage_bridge_video_audited/);
  assert.match(sql, /sanitize_admin_audit_value/);
  assert.doesNotMatch(sql, /sanitize_admin_audit_json/);
  assert.match(sql, /to service_role/);
});


test("legacy native editor is retired while audited native and bridge entry points remain usable", () => {
  const createRoute = read("../routes/admin/videos.new.tsx");
  const editRoute = read("../routes/admin/videos.$id.edit.tsx");
  const adminVideos = read("../routes/admin/videos.tsx");
  assert.match(createRoute, /BridgeVideoForm/);
  assert.match(createRoute, /navigate\(\{ to: "\/admin\/videos" \}\)/);
  assert.ok(editRoute.includes('redirect({ to: "/admin/videos" })'));
  assert.match(adminVideos, /setIsDialogOpen\(true\)/);
  assert.match(adminVideos, /saveVideoFn\(\{ data \}\)/);
  assert.match(adminVideos, /New Bridge Video/);
  assert.equal(existsSync(new URL("../admin/videos/NativeVideoForm.tsx", import.meta.url)), false);
  assert.equal(existsSync(new URL("../admin/videos/VideoForm.tsx", import.meta.url)), false);
  assert.equal(existsSync(new URL("./supabase/videos.ts", import.meta.url)), false);
  assert.equal(existsSync(new URL("./supabase/external-videos.ts", import.meta.url)), false);
});

test("compliance rules retain the audited settings write path without a legacy direct upsert", () => {
  const compliance = read("./compliance.functions.ts");
  const settings = read("./admin-settings.functions.ts");
  const migration = read("../../supabase/migrations/20261113123000_rubi_admin_setting_atomic_audit.sql");
  assert.doesNotMatch(compliance, /export const saveComplianceRule/);
  assert.match(settings, /rubi_update_admin_setting_audited/);
  assert.match(migration, /when 'compliance_rules' then array\['rule_value','is_enforced','notes','source_url','reviewed_at'\]/);
});


test("disposable PostgreSQL concurrency proof exercises real row-lock serialization", () => {
  const script = read("../../scripts/rubi-local-admin-audit-concurrency.sh");
  const workflow = read("../../.github/workflows/rubi-local-authenticated-e2e.yml");
  assert.match(script, /FOR UPDATE/);
  assert.match(script, /pg_sleep/);
  assert.match(script, /session_a_pid/);
  assert.match(script, /RUBI_VIDEO_STATUS_CHANGED/);
  assert.match(script, /ordered_transitions/);
  assert.ok(workflow.includes("bash scripts/rubi-local-admin-audit-concurrency.sh"));
});

test("typed video references preserve the two independent catalogs", () => {
  const api = read("./video.functions.ts");
  assert.match(api, /source_kind: z\.literal\("marketplace_product"\)/);
  assert.match(api, /source_kind: z\.literal\("hub_product"\)/);
  assert.match(api, /hub_product_id: z\.string\(\)\.uuid\(\)/);
  assert.match(api, /p_product_refs: productRefs/);
  assert.match(api, /source_kind === "hub_product"/);
  assert.match(api, /checkout_verified/);
  assert.match(api, /hub_suppliers!inner\(active\)/);
  const admin = read("../routes/admin/videos.tsx");
  assert.match(admin, /RUBI Store/);
  assert.match(admin, /Marketplace/);
  assert.match(admin, /productRefs: selectedProductRefs/);
});

test("multi-catalog RPC validates exact catalog identity and audits prior and new associations", () => {
  const sql = read("../../supabase/migrations/20261217194500_rubi_video_multicatalog_audited_write.sql");
  assert.match(sql, /security invoker/);
  assert.match(sql, /Owner authorization required/);
  assert.match(sql, /p_product_refs jsonb/);
  assert.match(sql, /Duplicate marketplace product association/);
  assert.match(sql, /Duplicate RUBI Store product association/);
  assert.match(sql, /Video product reference must identify exactly one catalog/);
  assert.match(sql, /RUBI_VIDEO_CATALOG_ASSOCIATIONS_SET/);
  assert.match(sql, /sanitize_admin_audit_value/);
  assert.match(sql, /for update/);
  assert.match(sql, /to service_role/);
});

test("multi-catalog Marketplace eligibility matches the public feed", () => {
  const api = read("./video.functions.ts");
  const sql = read("../../supabase/migrations/20261217194500_rubi_video_multicatalog_audited_write.sql");
  assert.match(api, /from\("products"\)\.select\("id,title,status"\)\.in\("status", \["active", "published"\]\)/);
  assert.match(sql, /public\.products p where p\.id=v_product_id and p\.status in \('active','published'\)/);
  assert.match(api, /\["active", "published"\]\.includes\(entry\.products\?\.status\)/);
});


test("public video surfaces expose only currently eligible RUBI Store associations", () => {
  const api = read("./video.functions.ts");
  const feed = api.slice(api.indexOf("export const getVideos"), api.indexOf("export const getHubProductVideos"));
  const detail = api.slice(api.indexOf("export const getHubProductVideos"), api.indexOf("export const getAdminVideos"));
  const options = api.slice(api.indexOf("export const getAdminVideoFormOptions"), api.indexOf("export const createVideoUploadUrl"));
  for (const section of [feed, detail, options]) {
    assert.match(section, /checkout_url/);
    assert.match(section, /retail_price/);
  }
  assert.match(feed, /Boolean\(entry\.hub_products\?\.checkout_url\)/);
  assert.match(feed, /Number\(entry\.hub_products\?\.retail_price\) > 0/);
  assert.match(feed, /hub_products: product \? \{/);
  assert.match(feed, /image_url: product\.image_url/);
  const publicProjection = feed.slice(feed.indexOf(".map((entry: any) => {"), feed.indexOf("}),", feed.indexOf(".map((entry: any) => {")));
  assert.doesNotMatch(publicProjection, /checkout_url|supplier_id|hub_suppliers/);
  assert.match(detail, /\.not\("hub_products\.checkout_url", "is", null\)/);
  assert.match(detail, /\.gt\("hub_products\.retail_price", 0\)/);
});

test("mixed-catalog video feed resolves one destination from each typed catalog", () => {
  const feed = read("../routes/videos.tsx");
  assert.match(feed, /marketplaceProductForVideo = \(video: any\) =>[\s\S]*source_kind === "marketplace_product"/);
  assert.match(feed, /hubProductForVideo = \(video: any\) =>[\s\S]*source_kind === "hub_product"/);
  assert.match(feed, /marketplaceProductForVideo\(video\)\?\.slug/);
  assert.match(feed, /hubProductForVideo\(video\)\?\.id/);
  assert.doesNotMatch(feed, /video\.video_products\?\.\[0\]/);
});

test("RUBI Store product detail only exposes currently eligible published videos", () => {
  const api = read("./video.functions.ts");
  const start = api.indexOf("export const getHubProductVideos");
  const end = api.indexOf("export const getAdminVideos", start);
  const section = api.slice(start, end);
  assert.ok(start >= 0 && end > start, "getHubProductVideos must remain an isolated read-only server function");
  assert.match(section, /\.from\("video_products"\)/);
  assert.match(section, /\.eq\("source_kind", "hub_product"\)/);
  assert.match(section, /\.eq\("hub_product_id", data\.productId\)/);
  assert.match(section, /\.eq\("hub_products\.active", true\)/);
  assert.match(section, /\.eq\("hub_products\.checkout_verified", true\)/);
  assert.match(section, /\.eq\("hub_products\.hub_suppliers\.active", true\)/);
  assert.match(section, /\.eq\("videos\.status", "published"\)/);
  assert.match(section, /referencedTable: "videos"/);
  assert.match(section, /createSignedUrl/);
  assert.doesNotMatch(section, /\.from\("(?:products|hub_products|videos)"\)\s*\.(?:insert|upsert|update|delete)/);
});

test("consumer feed and RUBI Store detail preserve separate catalog destinations", () => {
  const feed = read("../routes/videos.tsx");
  const detail = read("../routes/hub-product.$productId.tsx");
  assert.match(feed, /source_kind === "hub_product"/);
  assert.match(feed, /to="\/hub-product\/\$productId"/);
  assert.match(feed, /destination: "video_hub_product"/);
  assert.match(detail, /getHubProductVideos/);
  assert.match(detail, /rubi-store-product-videos/);
  assert.match(detail, /<VideoPlayback/);
  assert.match(detail, /aria-label="Vídeos deste produto"/);
  assert.doesNotMatch(detail, /video\.video_products\?\.\[0\]\?\.products/);
});
