import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOwnerRole } from "./auth-guards.server";
import { mergeRubiVideoFeed } from "./rubi-unified-video-feed";

const videoInput = z.object({
  id: z.string().uuid().optional(), title: z.string().trim().min(1).max(200), storage_path: z.string().trim().max(2000).optional().nullable(), external_url: z.string().url().max(2000).optional().nullable(),
  duration_seconds: z.number().int().nonnegative().max(86400).optional().nullable(), category_id: z.string().uuid().optional().nullable(), status: z.enum(["published", "draft", "archived"]),
  scheduled_for: z.string().datetime().optional().nullable(), campaign_id: z.string().uuid().optional().nullable(), productIds: z.array(z.string().uuid()).max(100).optional(), productRefs: z.array(z.discriminatedUnion("source_kind", [z.object({ source_kind: z.literal("marketplace_product"), product_id: z.string().uuid() }), z.object({ source_kind: z.literal("hub_product"), hub_product_id: z.string().uuid() })])).max(100).optional(),
  caption: z.string().trim().max(500).optional().nullable(), subtitle_url: z.string().url().max(2000).optional().nullable(), subtitle_text: z.string().trim().max(10000).optional().nullable()
});

const VIDEO_BUCKET = "videos";
const VIDEO_MAX_BYTES = 50 * 1024 * 1024;
const VIDEO_SIGNED_URL_SECONDS = 60 * 60 * 6;
const VIDEO_MIME_TYPES = ["video/mp4", "video/webm"] as const;

const videoSelect = `*, categories(name, slug), video_products(source_kind, product_id, hub_product_id, position, products(id, title, current_price, slug, images, affiliate_url, category_id, status), hub_products(id, title, retail_price, checkout_url, image_url, active, checkout_verified, supplier_id, hub_suppliers(active)))`;
const legacyVideoSelect = `*, categories(name, slug), video_products(position, product_id, products(id, title, current_price, slug, images, affiliate_url, category_id, status))`;

function isMissingPartnerCreatorSubmissionTable(error: unknown): boolean {
  const message = error && typeof error === "object" && "message" in error
    ? String((error as { message?: unknown }).message ?? "")
    : String(error ?? "");
  return /rubi_partner_creator_submissions/i.test(message)
    && /relation|schema cache|could not find|does not exist/i.test(message);
}

function isMissingMulticatalogVideoColumn(error: unknown): boolean {
  const message = error && typeof error === "object" && "message" in error
    ? String((error as { message?: unknown }).message ?? "")
    : String(error ?? "");
  return /(?:source_kind|hub_product_id)/i.test(message)
    && /(?:column|schema cache|could not find|does not exist)/i.test(message);
}

export const getVideos = createServerFn({ method: "GET" })
  .validator((data: unknown) => z.object({ status: z.enum(["published", "draft", "archived"]).optional(), categoryId: z.string().uuid().optional(), campaignId: z.string().uuid().optional(), limit: z.number().int().min(1).max(100).optional().default(20), includeScheduled: z.boolean().optional().default(false) }).parse(data))
  .handler(async ({ data: { status, categoryId, campaignId, limit, includeScheduled } }) => {
    if (status && status !== "published") throw new Error("Only published videos are available publicly");
    if (includeScheduled) throw new Error("Scheduled videos are not available through the public feed");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const fetchNativeVideos = async (select: string) => {
      let query = db.from("videos").select(select).eq("status", "published");
      if (categoryId) query = query.eq("category_id", categoryId);
      if (campaignId) query = query.eq("campaign_id", campaignId);
      query = query.or(`scheduled_for.is.null,scheduled_for.lte.${new Date().toISOString()}`);
      return query.order("created_at", { ascending: false }).limit(limit);
    };
    let nativeResult = await fetchNativeVideos(videoSelect);
    let usingLegacyMarketplaceCatalog = false;
    if (nativeResult.error && isMissingMulticatalogVideoColumn(nativeResult.error)) {
      nativeResult = await fetchNativeVideos(legacyVideoSelect);
      usingLegacyMarketplaceCatalog = true;
    }
    if (nativeResult.error) throw nativeResult.error;
    const nativeRows = (nativeResult.data ?? []).map((video: any) => usingLegacyMarketplaceCatalog
      ? {
          ...video,
          video_products: (video.video_products ?? []).map((entry: any) => ({
            ...entry,
            source_kind: "marketplace_product",
            hub_products: null,
          })),
        }
      : video);
    // Approved partner submissions retain their author identity through the existing
    // submission -> video link. Never expose emails or unapproved profile details.
    const creatorByVideo = new Map<string, { name: string; contentSource: string; sourcePlatform: string }>();
    if (nativeRows.length) {
      const creatorResult = await db.from("rubi_partner_creator_submissions")
        .select("video_id,commercial_profile_id,content_source,source_platform")
        .eq("status", "approved")
        .in("video_id", nativeRows.map((video: any) => video.id));
      if (creatorResult.error && !isMissingPartnerCreatorSubmissionTable(creatorResult.error)) {
        throw creatorResult.error;
      }
      const submissions = creatorResult.error ? [] : (creatorResult.data ?? []);
      const profileIds = [...new Set(submissions.map((item: any) => item.commercial_profile_id).filter(Boolean))];
      if (profileIds.length) {
        const { data: profiles, error: profilesError } = await db.from("commercial_profiles")
          .select("id,display_name")
          .in("id", profileIds)
          .eq("audience", "partner")
          .eq("status", "approved");
        if (profilesError) throw profilesError;
        const profileNames = new Map<string, string>((profiles ?? []).map((profile: any) => [String(profile.id), String(profile.display_name ?? "").trim()] as [string, string]));
        for (const submission of submissions) {
          const name = profileNames.get(String(submission.commercial_profile_id));
          creatorByVideo.set(submission.video_id, {
            name: name || "Parceiro aprovado",
            contentSource: submission.content_source,
            sourcePlatform: submission.source_platform,
          });
        }
      }
    }

    const nativeVideos = await Promise.all(nativeRows.map(async (video: any) => {
      const playbackUrl = video.storage_path
        ? await supabaseAdmin.storage.from(VIDEO_BUCKET).createSignedUrl(video.storage_path, VIDEO_SIGNED_URL_SECONDS)
        : null;
      if (playbackUrl?.error || (video.storage_path && !playbackUrl?.data?.signedUrl)) {
        throw new Error("Não foi possível gerar acesso temporário ao vídeo publicado.");
      }
      return {
        ...video,
        storage_path: undefined,
        playback_url: playbackUrl?.data?.signedUrl ?? video.external_url ?? video.video_url,
        content_source: "native" as const,
        creator: creatorByVideo.get(video.id) ?? null,
        video_products: (video.video_products ?? [])
          .filter((entry: any) => entry.source_kind === "hub_product"
            ? entry.hub_products?.active === true
              && entry.hub_products?.checkout_verified === true
              && Boolean(entry.hub_products?.checkout_url)
              && Number(entry.hub_products?.retail_price) > 0
              && entry.hub_products?.hub_suppliers?.active === true
            : ["active", "published"].includes(entry.products?.status))
          .map((entry: any) => {
            if (entry.source_kind !== "hub_product") return entry;
            const product = entry.hub_products;
            return {
              ...entry,
              hub_products: product ? {
                id: product.id,
                title: product.title,
                retail_price: product.retail_price,
                image_url: product.image_url,
              } : null,
            };
          }),
      };
    }));

    // Bridge records remain in bridge_videos; only unfiltered discovery mixes both sources.
    // Category/campaign filters are not inferred for bridge content because that schema has no such fields.
    if (categoryId || campaignId) return nativeVideos;

    const { data: bridgeRows, error: bridgeError } = await supabaseAdmin
      .from("bridge_videos")
      .select("id,product_id,title,subtitle,thumbnail,platform,link,created_at,products!inner(id,slug,title,current_price,images,status)")
      .eq("is_active", true)
      .in("products.status", ["active", "published"])
      .order("created_at", { ascending: false })
      .limit(limit);
    if (bridgeError) throw bridgeError;

    return mergeRubiVideoFeed(nativeVideos, (bridgeRows ?? []) as any[], limit);
  });


export const getHubProductVideos = createServerFn({ method: "GET" })
  .validator((input: unknown) => z.object({ productId: z.string().uuid(), limit: z.number().int().min(1).max(12).optional().default(6) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { data: rows, error } = await db
      .from("video_products")
      .select("position,hub_products!inner(active,checkout_verified,checkout_url,retail_price,hub_suppliers!inner(active)),videos!inner(id,title,status,storage_path,external_url,video_url,thumbnail_url,created_at,scheduled_for)")
      .eq("source_kind", "hub_product")
      .eq("hub_product_id", data.productId)
      .eq("hub_products.active", true)
      .eq("hub_products.checkout_verified", true)
      .not("hub_products.checkout_url", "is", null)
      .gt("hub_products.retail_price", 0)
      .eq("hub_products.hub_suppliers.active", true)
      .eq("videos.status", "published")
      .or(`scheduled_for.is.null,scheduled_for.lte.${new Date().toISOString()}`, { referencedTable: "videos" })
      .order("position", { ascending: true })
      .limit(data.limit);
    if (error) {
      if (isMissingMulticatalogVideoColumn(error)) return [];
      throw new Error(error.message);
    }
    return await Promise.all((rows ?? []).map(async (row: any) => {
      const video = Array.isArray(row.videos) ? row.videos[0] : row.videos;
      if (!video) return null;
      const signed = video.storage_path
        ? await supabaseAdmin.storage.from(VIDEO_BUCKET).createSignedUrl(video.storage_path, VIDEO_SIGNED_URL_SECONDS)
        : null;
      if (signed?.error || (video.storage_path && !signed?.data?.signedUrl)) {
        throw new Error("Não foi possível gerar acesso temporário ao vídeo publicado.");
      }
      return { ...video, playback_url: signed?.data?.signedUrl ?? video.external_url ?? video.video_url };
    })).then((items: any[]) => items.filter(Boolean));
  });

export const getAdminVideos = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .validator((data: unknown) => z.object({ status: z.enum(["published", "draft", "archived"]).optional(), limit: z.number().int().min(1).max(100).optional().default(50), includeScheduled: z.boolean().optional().default(true) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    let query = db.from("videos").select(videoSelect);
    if (data.status) query = query.eq("status", data.status);
    if (!data.includeScheduled) query = query.or(`scheduled_for.is.null,scheduled_for.lte.${new Date().toISOString()}`);
    const { data: rows, error } = await query.order("created_at", { ascending: false }).limit(data.limit);
    if (error) throw error;
    return await Promise.all((rows ?? []).map(async (video: any) => {
      if (video.storage_path) {
        const { data: signed, error: signedError } = await supabaseAdmin.storage
          .from(VIDEO_BUCKET)
          .createSignedUrl(video.storage_path, VIDEO_SIGNED_URL_SECONDS);
        return { ...video, playback_url: signedError ? null : signed?.signedUrl ?? null, preview_error: Boolean(signedError) };
      }
      const external = typeof video.external_url === "string" && video.external_url.startsWith("https://")
        ? video.external_url
        : null;
      let directVideo: string | null = null;
      if (external) {
        try {
          if (/\.(mp4|webm|ogg)$/i.test(new URL(external).pathname)) directVideo = external;
        } catch {
          directVideo = null;
        }
      }
      return { ...video, playback_url: directVideo, external_link: external };
    }));
  });

export const getAdminVideoFormOptions = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const [productsResult, hubProductsResult, categoriesResult, campaignsResult] = await Promise.all([
      db.from("products").select("id,title,status").in("status", ["active", "published"]).order("title"),
      db.from("hub_products").select("id,title,active,checkout_verified,checkout_url,retail_price,hub_suppliers!inner(active)").eq("active", true).eq("checkout_verified", true).not("checkout_url", "is", null).gt("retail_price", 0).eq("hub_suppliers.active", true).order("title"),
      db.from("categories").select("id,name,is_active").order("name"),
      db.from("campaigns").select("id,name,status,starts_at,ends_at").order("created_at", { ascending: false }),
    ]);
    const errors = [productsResult.error, hubProductsResult.error, categoriesResult.error, campaignsResult.error].filter(Boolean);
    if (errors.length) throw new Error(errors.map((error: any) => error.message).join(" | "));
    return { products: productsResult.data ?? [], hubProducts: hubProductsResult.data ?? [], categories: categoriesResult.data ?? [], campaigns: campaignsResult.data ?? [] };
  });

export const createVideoUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => z.object({
    fileName: z.string().trim().min(1).max(255),
    contentType: z.enum(VIDEO_MIME_TYPES),
    size: z.number().int().positive().max(VIDEO_MAX_BYTES),
  }).parse(input))
  .handler(async ({ data, context }) => {
    const extension = data.contentType === "video/mp4" ? "mp4" : "webm";
    const suppliedExtension = data.fileName.split(".").pop()?.toLowerCase();
    if (suppliedExtension !== extension) throw new Error("A extensão do arquivo não corresponde ao formato do vídeo.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const storage = supabaseAdmin.storage;
    const existing = await storage.getBucket(VIDEO_BUCKET);
    if (existing.error) {
      const missing = existing.error.statusCode === "404" || /not found|does not exist/i.test(existing.error.message);
      if (!missing) throw new Error(existing.error.message);
      const { error: createError } = await storage.createBucket(VIDEO_BUCKET, {
        public: false,
        fileSizeLimit: VIDEO_MAX_BYTES,
        allowedMimeTypes: [...VIDEO_MIME_TYPES],
      });
      if (createError) throw new Error(createError.message);
    } else if (
      existing.data.public ||
      existing.data.file_size_limit !== VIDEO_MAX_BYTES ||
      JSON.stringify([...(existing.data.allowed_mime_types ?? [])].sort()) !== JSON.stringify([...VIDEO_MIME_TYPES].sort())
    ) {
      const { error: updateError } = await storage.updateBucket(VIDEO_BUCKET, {
        public: false,
        fileSizeLimit: VIDEO_MAX_BYTES,
        allowedMimeTypes: [...VIDEO_MIME_TYPES],
      });
      if (updateError) throw new Error(updateError.message);
    }
    const path = `owner/${context.userId}/${crypto.randomUUID()}.${extension}`;
    const { data: signed, error } = await storage.from(VIDEO_BUCKET).createSignedUploadUrl(path);
    if (error || !signed?.token) throw new Error(error?.message ?? "Não foi possível emitir o upload temporário.");
    return { path, token: String(signed.token), expiresInSeconds: 7200, maxBytes: VIDEO_MAX_BYTES };
  });

export const discardVideoUpload = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => z.object({ path: z.string().trim().min(1).max(2000) }).parse(input))
  .handler(async ({ data, context }) => {
    if (!data.path.startsWith(`owner/${context.userId}/`)) throw new Error("O arquivo não pertence ao upload autorizado deste Owner.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage.from(VIDEO_BUCKET).remove([data.path]);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const saveVideo = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((data: unknown) => videoInput.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { productIds, productRefs, ...videoData } = data;
    if (!videoData.external_url && !videoData.storage_path) throw new Error("A video URL or storage path is required");
    if (videoData.external_url && videoData.storage_path) throw new Error("Use um vídeo enviado ou uma URL externa, não os dois.");
    if (videoData.storage_path && !videoData.storage_path.startsWith(`owner/${context.userId}/`)) {
      throw new Error("O arquivo de vídeo não pertence ao upload autorizado deste Owner.");
    }
    let previousStoragePath: string | null = null;
    if (videoData.id) {
      const { data: previous, error: previousError } = await supabaseAdmin.from("videos").select("storage_path").eq("id", videoData.id).maybeSingle();
      if (previousError) throw new Error(previousError.message);
      previousStoragePath = previous?.storage_path ?? null;
    }
    const payload = {
      title: videoData.title,
      status: videoData.status,
      storage_path: videoData.storage_path || null,
      external_url: videoData.external_url || null,
      duration_seconds: videoData.duration_seconds ?? null,
      category_id: videoData.category_id || null,
      scheduled_for: videoData.scheduled_for || null,
      campaign_id: videoData.campaign_id || null,
      caption: videoData.caption || null,
      subtitle_url: videoData.subtitle_url || null,
      subtitle_text: videoData.subtitle_text || null,
    };
    const { data: result, error } = await (supabaseAdmin as any).rpc("rubi_manage_video_multicatalog_audited", {
      p_action: "save",
      p_id: videoData.id ?? null,
      p_payload: payload,
      p_product_refs: productRefs ?? (productIds ? productIds.map((product_id) => ({ source_kind: "marketplace_product", product_id })) : null),
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    const saved = result as unknown as { id?: string } | null;
    if (!saved?.id) throw new Error("Vídeo, associações e auditoria não foram registrados.");
    let storageCleanupPending = false;
    if (previousStoragePath && previousStoragePath !== (videoData.storage_path ?? null)) {
      const { error: cleanupError } = await supabaseAdmin.storage.from(VIDEO_BUCKET).remove([previousStoragePath]);
      storageCleanupPending = Boolean(cleanupError);
    }
    return { success: true, id: saved.id, storageCleanupPending };
  });

export const setVideoStatus = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((data: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["published", "draft", "archived"]) }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("rubi_manage_video_audited", {
      p_action: "status",
      p_id: data.id,
      p_payload: { status: data.status },
      p_product_ids: null,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    const saved = result as unknown as { id?: string; status?: string } | null;
    if (saved?.id !== data.id || saved?.status !== data.status) throw new Error("Status e auditoria não foram registrados.");
    return { success: true, id: data.id, status: data.status };
  });

export const deleteVideo = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data: { id }, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: previous, error: previousError } = await supabaseAdmin.from("videos").select("storage_path").eq("id", id).maybeSingle();
    if (previousError) throw new Error(previousError.message);
    const { data: result, error } = await supabaseAdmin.rpc("rubi_manage_video_audited", {
      p_action: "delete",
      p_id: id,
      p_payload: null,
      p_product_ids: null,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    const deleted = result as unknown as { id?: string } | null;
    if (deleted?.id !== id) throw new Error("Exclusão e auditoria não foram registradas.");
    let storageCleanupPending = false;
    if (previous?.storage_path) {
      const { error: cleanupError } = await supabaseAdmin.storage.from(VIDEO_BUCKET).remove([previous.storage_path]);
      storageCleanupPending = Boolean(cleanupError);
    }
    return { success: true, storageCleanupPending };
  });
