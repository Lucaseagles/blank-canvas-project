export interface RubiBridgeFeedRow {
  id: string;
  product_id: string;
  title: string;
  subtitle: string | null;
  thumbnail: string | null;
  platform: string;
  link: string;
  created_at: string;
  products: {
    id: string;
    slug: string | null;
    title: string;
    current_price: number | null;
    images: string[] | null;
    status: string;
  } | null;
}

export interface RubiBridgeFeedItem {
  id: string;
  title: string;
  caption: string | null;
  external_url: string;
  playback_url: string;
  thumbnail_url: string | null;
  category_id: null;
  created_at: string;
  scheduled_for: null;
  is_favorited: false;
  content_source: "bridge";
  source_platform: string;
  video_products: Array<{
    source_kind: "marketplace_product";
    product_id: string;
    position: number;
    products: NonNullable<RubiBridgeFeedRow["products"]>;
  }>;
}

/** Formats a Marketplace price only when the catalog supplies a real positive numeric value. */
export function formatMarketplaceVideoPrice(value: unknown): string | null {
  if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) return null;
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return `R$ ${amount.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Adapts the existing bridge catalog to the public feed contract without copying its records. */
export function normalizeRubiBridgeFeed(rows: readonly RubiBridgeFeedRow[]): RubiBridgeFeedItem[] {
  return rows.flatMap((row) => {
    const product = row.products;
    if (!product || !["active", "published"].includes(product.status)) return [];
    return [{
      id: `bridge-${row.id}`,
      title: row.title,
      caption: row.subtitle,
      external_url: row.link,
      playback_url: row.link,
      thumbnail_url: row.thumbnail,
      category_id: null,
      created_at: row.created_at,
      scheduled_for: null,
      is_favorited: false,
      content_source: "bridge" as const,
      source_platform: row.platform,
      video_products: [{ source_kind: "marketplace_product", product_id: row.product_id, position: 0, products: product }],
    }];
  });
}

/** Combines native and bridge entries by publication time, preserving source identity. */
export function mergeRubiVideoFeed<T extends { created_at?: string | null }>(
  nativeVideos: readonly T[],
  bridgeRows: readonly RubiBridgeFeedRow[],
  limit: number,
): Array<T | RubiBridgeFeedItem> {
  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.min(100, Math.floor(limit))) : 20;
  return [...nativeVideos, ...normalizeRubiBridgeFeed(bridgeRows)]
    .sort((a, b) => Date.parse(b.created_at ?? "") - Date.parse(a.created_at ?? ""))
    .slice(0, safeLimit);
}
