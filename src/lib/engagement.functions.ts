import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const toggleFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { productId: string; expectedUserId: string }) => z.object({ productId: z.string().uuid(), expectedUserId: z.string().uuid() }).parse(data))
  .handler(async ({ data: { productId, expectedUserId }, context }) => {
    const { supabase, userId } = context;
    if (userId !== expectedUserId) throw new Error("Authenticated session changed; reload before changing favorites.");
    const { data: existing, error: lookupError } = await supabase.from("favorites")
      .select("id").eq("user_id", userId).eq("product_id", productId).maybeSingle();
    if (lookupError) throw lookupError;

    if (existing) {
      const { data: deleted, error } = await supabase.from("favorites")
        .delete().eq("id", existing.id).eq("user_id", userId).select("id").maybeSingle();
      if (error) throw error;
      if (!deleted) throw new Error("Favorite not found or access denied.");
      return { favorited: false };
    }

    const { error } = await supabase.from("favorites").insert({ user_id: userId, product_id: productId });
    if (error) throw error;

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    await supabaseAdmin.rpc('grant_points', { _user_id: userId, _action_key: 'favorite', _ref_id: productId });
    return { favorited: true };
  });

export const toggleHubFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { hubProductId: string; expectedUserId: string }) => z.object({ hubProductId: z.string().uuid(), expectedUserId: z.string().uuid() }).parse(data))
  .handler(async ({ data: { hubProductId, expectedUserId }, context }) => {
    const { supabase, userId } = context;
    if (userId !== expectedUserId) throw new Error("Authenticated session changed; reload before changing favorites.");
    const { data: existing, error: lookupError } = await (supabase as any).from("favorites")
      .select("id").eq("user_id", userId).eq("hub_product_id", hubProductId).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) {
      const { data: deleted, error } = await supabase.from("favorites")
        .delete().eq("id", existing.id).eq("user_id", userId).select("id").maybeSingle();
      if (error) throw error;
      if (!deleted) throw new Error("Favorite not found or access denied.");
      return { favorited: false };
    }
    const { error } = await (supabase as any).from("favorites").insert({ user_id: userId, product_id: null, hub_product_id: hubProductId });
    if (error) throw error;
    return { favorited: true };
  });

export const removeHubFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { hubProductId: string; expectedUserId: string }) => z.object({ hubProductId: z.string().uuid(), expectedUserId: z.string().uuid() }).parse(data))
  .handler(async ({ data: { hubProductId, expectedUserId }, context }) => {
    const { supabase, userId } = context;
    if (userId !== expectedUserId) throw new Error("Authenticated session changed; reload before changing favorites.");
    const { data: deleted, error } = await supabase.from("favorites")
      .delete()
      .eq("user_id", userId)
      .eq("hub_product_id", hubProductId)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!deleted) throw new Error("Favorite not found or access denied.");
    return { success: true };
  });

function isMissingHubProductFavoriteColumn(error: unknown): boolean {
  const message = error && typeof error === "object" && "message" in error
    ? String((error as { message?: unknown }).message ?? "")
    : String(error ?? "");
  return /hub_product_id/i.test(message)
    && /(?:column|schema cache|could not find|does not exist)/i.test(message);
}

export const getFavorites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((data: { expectedUserId: string; limit?: number, offset?: number }) => z.object({
    expectedUserId: z.string().uuid(),
    limit: z.number().int().min(1).max(100).optional().default(20),
    offset: z.number().int().min(0).optional().default(0)
  }).parse(data))
  .handler(async ({ data: { expectedUserId, limit, offset }, context }) => {
    const { supabase, userId } = context;
    if (userId !== expectedUserId) throw new Error("Authenticated session changed; reload before reading favorites.");
    let favoritesResult: any = await (supabase as any).from("favorites")
      .select("product_id,hub_product_id,products(*, marketplaces(name))")
      .eq("user_id", userId).order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);
    if (favoritesResult.error && isMissingHubProductFavoriteColumn(favoritesResult.error)) {
      // Older connected schemas can still serve Marketplace favorites without pretending
      // that RUBI Store favorites are available before their migration is applied.
      favoritesResult = await (supabase as any).from("favorites")
        .select("product_id,products(*, marketplaces(name))")
        .eq("user_id", userId).order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);
    }
    const data: any[] = favoritesResult.data ?? [];
    if (favoritesResult.error) throw favoritesResult.error;

    const hubIds = data.map((row: any) => row.hub_product_id).filter(Boolean);
    let hubById = new Map<string, any>();
    if (hubIds.length) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: hubProducts, error: hubError } = await (supabaseAdmin as any).from("hub_products")
        .select("id,title,description,image_url,category,retail_price,checkout_url,checkout_verified,hub_suppliers!inner(active,checkout_host)")
        .in("id", hubIds).eq("active", true).eq("checkout_verified", true)
        .eq("hub_suppliers.active", true).not("checkout_url", "is", null).gt("retail_price", 0);
      if (hubError) throw hubError;
      const { approvedRubiCheckout } = await import("@/lib/rubi-checkout-validation");
      hubById = new Map((hubProducts || []).filter((p: any) => approvedRubiCheckout(p))
        .map(({ hub_suppliers: _supplier, checkout_url: _url, checkout_verified: _verified, ...p }: any) => [p.id, p]));
    }

    return (data || []).flatMap((row: any): any[] => {
      if (row.hub_product_id) {
        const p = hubById.get(row.hub_product_id);
        return p ? [{ id: p.id, hubProduct: true, title: p.title, description: p.description,
          image: p.image_url || "", price: Number(p.retail_price), category: p.category || "RUBI Store" }] : [];
      }
      const p = row.products as any;
      if (!p) return [];
      return [{ id: p.id, slug: p.slug, title: p.title, price: p.current_price,
        previousPrice: p.previous_price, discount: p.discount, image: p.images?.[0] || "",
        marketplace: p.marketplaces?.name || "External", rating: p.rating,
        reviewCount: p.review_count, affiliateUrl: p.affiliate_url }];
    });
  });

export const createPriceAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { productId: string, targetPrice: number }) => z.object({
    productId: z.string().uuid(),
    targetPrice: z.number().finite().positive().max(100000000)
  }).parse(data))
  .handler(async ({ data: { productId, targetPrice }, context }) => {
    const { supabase, userId } = context;
    const findExisting = () => supabase.from("price_alerts")
      .select("id,is_active,triggered_at,target_price")
      .eq("user_id", userId)
      .eq("product_id", productId)
      .maybeSingle();
    const { data: existing, error: lookupError } = await findExisting();
    if (lookupError) throw lookupError;
    if (existing) return { success: false, alreadyExists: true, alert: existing };

    const { error } = await supabase.from("price_alerts").insert({
      user_id: userId, product_id: productId, target_price: targetPrice, is_active: true
    });
    if (error?.code === "23505") {
      // Another request may have created this owner's alert after the initial lookup.
      const { data: concurrent, error: retryLookupError } = await findExisting();
      if (retryLookupError) throw retryLookupError;
      if (concurrent) return { success: false, alreadyExists: true, alert: concurrent };
    }
    if (error) throw error;
    return { success: true, alreadyExists: false };
  });

export const getNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("notifications")
      .select("id,user_id,type,title,body,product_id,read,created_at,products(slug)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return data || [];
  });

export const markNotificationRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { notificationId: string }) => z.object({ notificationId: z.string().uuid() }).parse(data))
  .handler(async ({ data: { notificationId }, context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", notificationId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Notification not found or access denied.");
    return { success: true };
  });

export const getPriceAlerts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase.from("price_alerts").select("id,user_id,product_id,target_price,is_active,triggered_at,created_at,products(id,slug,title,current_price,previous_price,discount,images,rating,review_count,affiliate_url,marketplaces(name))").eq("user_id", userId).order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  });

export const updatePriceAlertTarget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { alertId: string; targetPrice: number; expectedTargetPrice: number }) => z.object({
    alertId: z.string().uuid(),
    targetPrice: z.number().finite().positive().max(100000000),
    expectedTargetPrice: z.number().finite().positive().max(100000000)
  }).parse(data))
  .handler(async ({ data: { alertId, targetPrice, expectedTargetPrice }, context }) => {
    const { supabase, userId } = context;
    if (targetPrice === expectedTargetPrice) {
      const { data: existing, error } = await supabase.from("price_alerts")
        .select("id,target_price")
        .eq("id", alertId)
        .eq("user_id", userId)
        .eq("target_price", expectedTargetPrice)
        .is("triggered_at", null)
        .maybeSingle();
      if (error) throw error;
      if (!existing) throw new Error("Price alert not found, changed by another request, already triggered, or access denied.");
      return { success: true, targetPrice: existing.target_price };
    }
    const { data: updated, error } = await supabase.from("price_alerts")
      .update({ target_price: targetPrice })
      .eq("id", alertId)
      .eq("user_id", userId)
      .eq("target_price", expectedTargetPrice)
      .is("triggered_at", null)
      .select("id,target_price")
      .maybeSingle();
    if (error) throw error;
    if (!updated) throw new Error("Price alert not found, changed by another request, already triggered, or access denied.");
    return { success: true, targetPrice: updated.target_price };
  });

export const setPriceAlertActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { alertId: string; isActive: boolean }) => z.object({
    alertId: z.string().uuid(),
    isActive: z.boolean()
  }).parse(data))
  .handler(async ({ data: { alertId, isActive }, context }) => {
    const { supabase, userId } = context;
    const { data: updated, error } = await supabase
      .from("price_alerts")
      .update({ is_active: isActive })
      .eq("id", alertId)
      .eq("user_id", userId)
      .eq("is_active", !isActive)
      .is("triggered_at", null)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!updated) throw new Error("Price alert not found, already triggered, or access denied.");
    return { success: true, isActive };
  });

export const deletePriceAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { alertId: string }) => z.object({ alertId: z.string().uuid() }).parse(data))
  .handler(async ({ data: { alertId }, context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("price_alerts")
      .delete()
      .eq("id", alertId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Price alert not found or access denied.");
    return { success: true };
  });


export const markAllNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false)
      .select("id");
    if (error) throw error;
    return { success: true, updated: data?.length ?? 0 };
  });

/**
 * Read only the authenticated consumer's own navigation events.
 * The server derives the owner from the verified bearer token; the service-role
 * query is always constrained to that server-derived user id.
 */
export const getPersonalHistoryEvents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { expectedUserId: string }) => z.object({
    expectedUserId: z.string().uuid(),
  }).parse(data))
  .handler(async ({ data: { expectedUserId }, context }) => {
    const { userId } = context;
    if (userId !== expectedUserId) {
      throw new Error("Authenticated session changed; reload before reading history.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("analytics_events")
      .select("id,event_type,event_name,product_id,created_at,metadata")
      .eq("user_id", userId)
      .in("event_type", [
        "PRODUCT_VIEW", "PRODUCT_OFFER_VIEWED", "product_offer_viewed",
        "RUBI_STORE_PRODUCT_VIEW", "RUBI_STORY_VIEWED", "VIDEO_START",
        "VIDEO_PROGRESS", "video_start", "video_complete",
      ])
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) throw error;
    return data ?? [];
  });
