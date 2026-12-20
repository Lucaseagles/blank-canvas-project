import { createServerFn } from "@tanstack/react-start";

export type PublicSeasonalCollection = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  items: Array<{ id: string; slug: string; title: string; current_price: number; image_url: string | null }>;
};

/**
 * Public seasonal merchandising reads only active curated collections.
 * Admin approval and the existing collection RLS remain the source of truth.
 */
export const getPublicSeasonalCollections = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await (supabaseAdmin as any)
    .from("curated_collections")
    .select("id,slug,title,description,image_url,collection_items(position,products(id,slug,title,current_price,status,images))")
    .eq("collection_type", "seasonal")
    .eq("is_active", true)
    .order("updated_at", { ascending: false })
    .limit(4);
  if (error) throw new Error("Não foi possível carregar as coleções sazonais.");
  return (data ?? []).map((collection: any) => ({
    id: collection.id,
    slug: collection.slug,
    title: collection.title,
    description: collection.description ?? null,
    image_url: collection.image_url ?? null,
    items: (collection.collection_items ?? [])
      .filter((item: any) => item.products?.id && item.products?.slug && ["active", "published"].includes(String(item.products?.status)))
      .sort((a: any, b: any) => Number(a.position ?? 0) - Number(b.position ?? 0))
      .map((item: any) => ({
        id: item.products.id,
        slug: item.products.slug,
        title: item.products.title,
        current_price: Number(item.products.current_price ?? 0),
        image_url: Array.isArray(item.products.images) ? (item.products.images[0] ?? null) : (typeof item.products.images === "string" ? (() => { try { const parsed = JSON.parse(item.products.images); return Array.isArray(parsed) ? parsed[0] ?? null : null; } catch { return null; } })() : null),
      })),
  })).filter((collection: PublicSeasonalCollection) => collection.items.length > 0);
});
