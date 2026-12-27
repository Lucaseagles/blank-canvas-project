import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOwnerRole } from "./auth-guards.server";
import { loadWeights, verifyOptionalUser } from "./personalization.server";
import { planRubiFeedMix } from "./rubi-feed-mix";

export const getWeights = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async () => loadWeights());

export const updateInterestScore = createServerFn({ method: "POST" })
  .validator((data: { userId: string, accessToken: string, categoryId: string, action: string, metadata?: Record<string, unknown> }) => z.object({
    userId: z.string().uuid(),
    accessToken: z.string().min(20).max(8192),
    categoryId: z.string().uuid(),
    action: z.enum(['view', 'click', 'favorite', 'video_start', 'video_complete']),
    metadata: z.record(z.string(), z.unknown()).optional()
  }).parse(data))
  .handler(async ({ data: { userId, accessToken, categoryId, action, metadata } }) => {
    await verifyOptionalUser(userId, accessToken);
    try {
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const weights = await loadWeights();
      const configuredWeight = Number((weights as any)[action]);
      const weight = Number.isFinite(configuredWeight) ? configuredWeight : 0;
      const { error: signalError } = await (supabaseAdmin as any).rpc("record_consumer_interest_signal", {
        p_user_id: userId,
        p_category_id: categoryId,
        p_event_type: action,
        p_delta: weight,
        p_metadata: { ...(metadata ?? {}), category_id: categoryId },
      });
      if (signalError) throw signalError;
      if (action === "video_complete") {
        const videoId = metadata?.["video_id"];
        const { error: pointsError } = await supabaseAdmin.rpc("grant_points", {
          _user_id: userId,
          _action_key: "video_complete",
          ...(typeof videoId === "string" ? { _ref_id: videoId } : {}),
        });
        if (pointsError) console.error("Video completion points were not granted:", pointsError);
      }
      return { success: true };
    } catch (error) {
      console.error("Error updating interest score:", error);
      return { success: false, error: String(error) };
    }
  });

export const getPersonalizedFeed = createServerFn({ method: "POST" })
  .validator((data: { userId: string | null, accessToken?: string | null, limit?: number }) => z.object({ userId: z.string().uuid().nullable(), accessToken: z.string().min(20).max(8192).nullable().optional(), limit: z.number().int().min(1).max(40).optional().default(12) }).parse(data))
  .handler(async ({ data: { userId, accessToken, limit } }) => {
    await verifyOptionalUser(userId, accessToken);
    try {
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');

      const { data: feedMix, error: feedMixError } = await supabaseAdmin
        .from("feed_mix_config")
        .select("relevant_pct, related_pct, discovery_pct")
        .limit(1)
        .maybeSingle();
      if (feedMixError) console.warn("Feed mix config unavailable; using safe default distribution:", feedMixError);

      // Explicit interests are resolved below; never reserve relevance slots without them.
      let categoryIds: string[] = [];
      let recentlyShownIds: string[] = [];
      if (userId) {
        // Explicit category preferences take priority for both marketplace and RUBI Store.
        const { data: preferences, error: preferencesError } = await supabaseAdmin.from("user_preferences")
          .select("preferred_categories").eq("user_id", userId).maybeSingle();
        if (preferencesError) console.warn("Explicit consumer preferences unavailable; using non-personalized discovery:", preferencesError);
        const explicitCategories = preferencesError ? [] : (preferences?.preferred_categories ?? []).filter(Boolean);
        if (explicitCategories.length) {
          categoryIds = explicitCategories.slice(0, 10);
        } else {
          // Consent-first: category targeting never derives preferences from behavioral scores.
          categoryIds = [];
        }
        const { data: shown, error: shownError } = await supabaseAdmin.from("recently_shown").select("product_id").eq("user_id", userId).order("shown_at", { ascending: false }).limit(40);
        if (shownError) console.warn("Recently shown history unavailable; anti-repeat is temporarily degraded:", shownError);
        recentlyShownIds = shownError ? [] : (shown?.map(s => s.product_id).filter(Boolean) || []);
      }
      const {relevantCount,relatedCount,discoveryCount}=planRubiFeedMix(limit,{
        relevant:feedMix?.relevant_pct??70,related:feedMix?.related_pct??20,
        discovery:feedMix?.discovery_pct??10,
      },Boolean(userId && categoryIds.length));      const select = `id, title, current_price, previous_price, discount, images, rating, review_count, affiliate_url, slug, category_id, is_best_offer, offer_score, marketplaces(name), video_products(id)`;
      const active = (q: any) => q.or("status.eq.active,status.eq.published");
      const used = new Set(recentlyShownIds);
      const relevantProducts: any[] = [];
      const relatedProducts: any[] = [];
      const discoveryProducts: any[] = [];

      const collect = async (bucket: any[], count: number, query: any) => {
        if (count <= 0) return;
        const { data, error } = await query;
        if (error) throw error;
        for (const product of data || []) {
          if (!used.has(product.id) && bucket.length < count) {
            bucket.push(product);
            used.add(product.id);
          }
        }
      };

      if (userId && categoryIds.length) {
        await collect(relevantProducts, relevantCount, active(supabaseAdmin.from("products").select(select).in("category_id", categoryIds).order("offer_score", { ascending: false, nullsFirst: false }).limit(relevantCount + used.size)));
      }
      await collect(relatedProducts, relatedCount, active(supabaseAdmin.from("products").select(select).order("offer_score", { ascending: false, nullsFirst: false }).limit(relatedCount + used.size)));
      await collect(discoveryProducts, discoveryCount, active(supabaseAdmin.from("products").select(select).order("rating", { ascending: false, nullsFirst: false }).limit(discoveryCount + used.size)));

      const missing = limit - (relevantProducts.length + relatedProducts.length + discoveryProducts.length);
      if (missing > 0) {
        // Search the full active catalog for unseen products first. The exclusion set
        // includes recent history and products already selected in this response.
        let fallbackQuery = supabaseAdmin.from("products").select(select)
          .order("offer_score", { ascending: false, nullsFirst: false })
          .order("rating", { ascending: false, nullsFirst: false });
        if (used.size) {
          fallbackQuery = fallbackQuery.not("id", "in", `(${Array.from(used).join(",")})`);
        }
        const { data: fallback, error: fallbackError } = await active(fallbackQuery.limit(limit));
        if (fallbackError) throw fallbackError;
        for (const product of fallback || []) {
          if (!used.has(product.id)) {
            discoveryProducts.push(product);
            used.add(product.id);
          }
          if (discoveryProducts.length >= discoveryCount + missing) break;
        }
        // Only recycle a previously shown item after the unseen-candidate pass
        // has been exhausted and the feed still cannot fill its requested limit.
        if (discoveryProducts.length < discoveryCount + missing && recentlyShownIds.length) {
          const { data: recycle, error: recycleError } = await active(supabaseAdmin.from("products").select(select).order("offer_score", { ascending: false, nullsFirst: false }).order("rating", { ascending: false, nullsFirst: false }).limit(limit));
          if (recycleError) throw recycleError;
          const existingIds = new Set([...relevantProducts, ...relatedProducts, ...discoveryProducts].map(p => p.id));
          for (const product of recycle || []) {
            if (existingIds.size >= limit) break;
            if (!existingIds.has(product.id)) {
              discoveryProducts.push(product);
              existingIds.add(product.id);
            }
          }
        }
      }

      const finalProducts = [...relevantProducts, ...relatedProducts, ...discoveryProducts].slice(0, limit);
      if (userId && finalProducts.length) {
        const { error: historyWriteError } = await supabaseAdmin.from("recently_shown").insert(finalProducts.map(p => ({ user_id: userId, product_id: p.id, shown_at: new Date().toISOString() })));
        if (historyWriteError) console.warn("Recently shown history was not persisted; anti-repeat is temporarily degraded:", historyWriteError);
      }

      const affinityByProduct = new Map<string, number>();
      let affinityThreshold = 70;
      if (userId && finalProducts.length) {
        const productIds = finalProducts.map(p => p.id);
        const [{ data: affinityRows, error: affinityError }, { data: proofConfig, error: proofConfigError }] = await Promise.all([
          supabaseAdmin.from("content_affinity_log").select("content_id, affinity_score, created_at").eq("user_id", userId).in("content_id", productIds).order("created_at", { ascending: false }),
          supabaseAdmin.from("social_proof_config").select("content_affinity_threshold").limit(1).maybeSingle(),
        ]);
        if (affinityError || proofConfigError) console.warn("Consumer affinity metadata unavailable; products will render without affinity labels:", affinityError ?? proofConfigError);

        if (!affinityError && !proofConfigError) {
          affinityThreshold = Number(proofConfig?.content_affinity_threshold ?? 70);
          for (const row of affinityRows || []) {
            if (!affinityByProduct.has(row.content_id)) {
              affinityByProduct.set(row.content_id, Number(row.affinity_score));
            }
          }
        }
      }

      return finalProducts.map(p => {
        const score = affinityByProduct.get(p.id);
        return {
          id: p.id, title: p.title, price: p.current_price, previousPrice: p.previous_price, discount: p.discount,
          image: Array.isArray(p.images) ? p.images[0] : (typeof p.images === 'string' ? (() => { try { return JSON.parse(p.images)[0]; } catch { return null; } })() : null),
          rating: p.rating, reviewCount: p.review_count, affiliateUrl: p.affiliate_url, slug: p.slug, categoryId: p.category_id,
          marketplace: (p.marketplaces as any)?.name || 'Marketplace',
          feedContext: relevantProducts.some(rp => rp.id === p.id) ? "Baseado nos seus interesses" : relatedProducts.some(rp => rp.id === p.id) ? "Relacionado ao que você busca" : "Descoberto para você",
          hasVideo: Array.isArray(p.video_products) && p.video_products.length > 0, isBestOffer: p.is_best_offer, offerScore: p.offer_score,
          affinityScore: score !== undefined && score >= affinityThreshold ? Math.max(0, Math.min(100, score)) : null,
        };
      });
    } catch (error) {
      console.error("Unable to load personalized consumer feed:", error);
      throw error;
    }
  });
