import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Loads the signed-in consumer's own purchase declarations and resolves their
 * product context strictly against the HUB catalog. This is history context,
 * not order/payment evidence.
 */
export const getConsumerPurchaseFollowup = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({
    accessToken: z.string().min(1).max(8192),
  }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: authResult, error: authError } = await supabaseAdmin.auth.getUser(data.accessToken);
    const userId = authResult.user?.id;
    if (authError || !userId) {
      throw new Error("Sessão inválida. Entre novamente para consultar seu acompanhamento.");
    }

    const { data: declarations, error: declarationError } = await supabaseAdmin
      .from("analytics_events")
      .select("id, created_at, metadata")
      .eq("user_id", userId)
      .eq("event_type", "purchase_declaration_submitted")
      .order("created_at", { ascending: false })
      .limit(50);
    if (declarationError) throw declarationError;

    const rows = declarations ?? [];
    const productIds = [...new Set(rows.flatMap((row) => {
      const metadata = row.metadata && typeof row.metadata === "object" && !Array.isArray(row.metadata)
        ? row.metadata as Record<string, unknown>
        : {};
      const productId = metadata["product_id"];
      return typeof productId === "string" && z.string().uuid().safeParse(productId).success
        ? [productId]
        : [];
    }))];

    // HUB product IDs are never looked up in marketplace products.
    // Keep inactive products visible in history when the catalog row exists.
    const productsById = new Map<string, { id: string; title: string; image_url: string | null; category: string | null }>();
    if (productIds.length) {
      const { data: products, error: productError } = await (supabaseAdmin as any)
        .from("hub_products")
        .select("id,title,image_url,category")
        .in("id", productIds);
      if (productError) throw productError;
      for (const product of products ?? []) {
        productsById.set(String(product.id), {
          id: String(product.id),
          title: String(product.title),
          image_url: typeof product.image_url === "string" ? product.image_url : null,
          category: typeof product.category === "string" ? product.category : null,
        });
      }
    }

    return rows.map((row) => {
      const metadata = row.metadata && typeof row.metadata === "object" && !Array.isArray(row.metadata)
        ? row.metadata as Record<string, unknown>
        : {};
      const productId = typeof metadata["product_id"] === "string" ? metadata["product_id"] : null;
      return {
        id: row.id,
        created_at: row.created_at,
        origin: metadata["origin"] === "partner" ? "partner" as const : "store" as const,
        product: productId ? productsById.get(productId) ?? null : null,
      };
    });
  });
