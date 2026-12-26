import { createClient } from "@supabase/supabase-js";
import { appendFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const masterId = process.env.RUBI_QA_MASTER_USER_ID;
const consumerId = process.env.RUBI_QA_CONSUMER_USER_ID;
const envFile = process.env.GITHUB_ENV;
const mode = process.argv[2];
if (mode === "cleanup" && !process.env.RUBI_QA_FEED_PRODUCT_ID && !process.env.RUBI_QA_FEED_CATEGORY_ID) {
  process.stdout.write("No Marketplace Feed fixture identifiers were registered; cleanup is a no-op.\n");
  process.exit(0);
}
if (!url || !serviceKey) throw new Error("Local Supabase URL and service key are required.");
if (!["127.0.0.1", "localhost", "::1"].includes(new URL(url).hostname)) {
  throw new Error("Refusing Marketplace Feed fixtures outside local Supabase.");
}
const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const run = (process.env.GITHUB_RUN_ID || randomBytes(6).toString("hex")).replace(/[^a-zA-Z0-9]/g, "");
const categorySlug = `rubi-qa-feed-${run.toLowerCase()}`;
const categoryName = `RUBI QA Feed ${run}`;
const productTitle = `RUBI QA Feed Product ${run}`;

async function setEnv(key, value) {
  if (!envFile) throw new Error("GITHUB_ENV is required for fixture identifiers.");
  if (/[\r\n]/.test(String(value))) throw new Error("Invalid fixture environment value.");
  await appendFile(envFile, `${key}=${value}\n`, { encoding: "utf8", mode: 0o600 });
}
async function rpc(name, args) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(`${name} failed: ${error.message}`);
  return data;
}

if (mode === "seed") {
  if (!masterId || !consumerId || !envFile) throw new Error("Disposable Master, consumer and GITHUB_ENV are required.");
  const { data: marketplaces, error: marketplaceError } = await db
    .from("marketplaces").select("id,slug,status").eq("status", "active").order("slug").limit(1);
  if (marketplaceError) throw new Error(`Could not inspect active local marketplaces: ${marketplaceError.message}`);
  const marketplace = marketplaces?.[0];
  if (!marketplace?.id) throw new Error("No pre-existing active Marketplace is available; refusing to seed or mutate one.");

  const { data: category, error: categoryError } = await db
    .from("categories")
    .insert({ name: categoryName, slug: categorySlug, is_active: true })
    .select("id,name,slug").single();
  if (categoryError || !category?.id) throw new Error(`Could not create isolated Feed category: ${categoryError?.message ?? "missing category"}`);
  await setEnv("RUBI_QA_FEED_CATEGORY_ID", category.id);
  await setEnv("RUBI_QA_FEED_CATEGORY_SLUG", categorySlug);
  await setEnv("RUBI_QA_FEED_MARKETPLACE_ID", marketplace.id);

  await setEnv("RUBI_QA_FEED_CONSUMER_ID", consumerId);
  const { data: existingPreferences, error: preferencesReadError } = await db.from("user_preferences")
    .select("user_id").eq("user_id", consumerId).maybeSingle();
  if (preferencesReadError) throw new Error(`Could not inspect disposable consumer preferences: ${preferencesReadError.message}`);
  if (existingPreferences) throw new Error("Disposable consumer unexpectedly already has preferences; refusing to overwrite them.");
  const { error: preferencesInsertError } = await db.from("user_preferences")
    .insert({ user_id: consumerId, preferred_categories: [category.id] });
  if (preferencesInsertError) throw new Error(`Could not scope the disposable consumer to the Feed fixture category: ${preferencesInsertError.message}`);

  const payload = {
    title: productTitle,
    description: "Produto sintético exclusivo do teste automatizado do Feed RUBI em Supabase local descartável.",
    affiliate_url: "https://example.test/rubi-qa-feed",
    current_price: "19.90",
    previous_price: null,
    discount: null,
    rating: null,
    review_count: null,
    status: "active",
    images: ["https://images.example.test/rubi-qa-feed-fixture.webp"],
    free_shipping: false,
    category_id: category.id,
    marketplace_id: marketplace.id,
  };
  const product = await rpc("rubi_manage_catalog_product_audited", {
    p_action: "save", p_product_id: null, p_payload: payload, p_actor: masterId,
  });
  const productId = product?.id;
  if (!productId || product?.category_id !== category.id || product?.marketplace_id !== marketplace.id) {
    throw new Error("Audited Marketplace product fixture returned an unexpected catalog identity.");
  }
  await setEnv("RUBI_QA_FEED_PRODUCT_ID", productId);

  const { data: audit, error: auditError } = await db.from("admin_audit_log")
    .select("id,actor_user_id,action_type,entity_type,entity_id")
    .eq("actor_user_id", masterId).eq("action_type", "RUBI_PRODUCT_CREATED")
    .eq("entity_type", "product").eq("entity_id", productId).maybeSingle();
  if (auditError || !audit?.id) throw new Error(`Audited product creation has no matching audit record: ${auditError?.message ?? "missing audit"}`);
  await setEnv("RUBI_QA_FEED_PRODUCT_TITLE", productTitle);
  process.stdout.write("Disposable Marketplace Feed product created through the Owner-audited RPC; active marketplace reused without mutation.\n");
} else if (mode === "cleanup") {
  const productId = process.env.RUBI_QA_FEED_PRODUCT_ID;
  const categoryId = process.env.RUBI_QA_FEED_CATEGORY_ID;
  const categorySlugFromEnv = process.env.RUBI_QA_FEED_CATEGORY_SLUG;
  if (!productId && !categoryId) {
    process.stdout.write("No Marketplace Feed fixture identifiers were registered; cleanup is a no-op.\n");
  } else {
    if (productId) {
      const { data: product, error: productReadError } = await db.from("products")
        .select("id,title,category_id").eq("id", productId).maybeSingle();
      if (productReadError) throw new Error(`Could not verify Feed fixture before cleanup: ${productReadError.message}`);
      if (product) {
        if (product.title !== productTitle || product.category_id !== categoryId) {
          throw new Error("Refusing to delete a product that does not match this run's exact Feed fixture identity.");
        }
        const { error } = await db.from("products").delete().eq("id", productId).eq("title", productTitle);
        if (error) throw new Error(`Could not remove disposable Feed product: ${error.message}`);
      }
    }
    const cleanupConsumerId = process.env.RUBI_QA_FEED_CONSUMER_ID;
    if (cleanupConsumerId && categoryId) {
      const { data: preferences, error: preferencesReadError } = await db.from("user_preferences")
        .select("preferred_categories").eq("user_id", cleanupConsumerId).maybeSingle();
      if (preferencesReadError) throw new Error(`Could not inspect disposable consumer preferences during cleanup: ${preferencesReadError.message}`);
      if (preferences?.preferred_categories?.includes(categoryId)) {
        const remaining = preferences.preferred_categories.filter((id) => id !== categoryId);
        const { error } = await db.from("user_preferences")
          .update({ preferred_categories: remaining }).eq("user_id", cleanupConsumerId);
        if (error) throw new Error(`Could not remove the Feed fixture preference: ${error.message}`);
      }
    }
    if (categoryId) {
      if (!categorySlugFromEnv || categorySlugFromEnv !== categorySlug) {
        throw new Error("Refusing to delete a category without this run's exact unique slug.");
      }
      const { count, error: countError } = await db.from("products")
        .select("id", { count: "exact", head: true }).eq("category_id", categoryId);
      if (countError || count !== 0) throw new Error(`Feed category is not empty after product cleanup: ${countError?.message ?? count}`);
      const { error: categoryDeleteError } = await db.from("categories")
        .delete().eq("id", categoryId).eq("slug", categorySlug).eq("name", categoryName);
      if (categoryDeleteError) throw new Error(`Could not remove disposable Feed category: ${categoryDeleteError.message}`);
    }
    process.stdout.write("Disposable Feed product removed before its run-scoped category; pre-existing Marketplace and audit evidence preserved.\n");
  }
} else {
  throw new Error("Use seed or cleanup.");
}
