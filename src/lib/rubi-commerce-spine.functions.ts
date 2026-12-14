import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { approvedRubiCheckout } from "./rubi-checkout-validation";

const addSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(100).default(1),
});
const cartSchema = z.object({ cartId: z.string().uuid() });
const orderSchema = z.object({
  cartId: z.string().uuid(),
  idempotencyKey: z.string().trim().min(8).max(200),
});
const redirectSchema = z.object({
  orderId: z.string().uuid(),
  idempotencyKey: z.string().trim().min(8).max(200),
});

function toMinorUnits(value: unknown): number {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 9_000_000_000) {
    throw new Error("Preço atual inválido.");
  }
  const minor = Math.round((amount + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(minor) || minor <= 0) throw new Error("Preço fora do limite.");
  return minor;
}

async function getDb() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

/** Read the authenticated consumer's active BRL cart. */
export const getRubiPersistentCart = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await getDb();
    const { data: cart, error } = await db.from("rubi_carts").select("id,status,currency,revision,updated_at")
      .eq("user_id", context.userId).eq("status", "active").eq("currency", "BRL").maybeSingle();
    if (error) throw error;
    if (!cart) return { cart: null, items: [] };
    const { data: items, error: itemError } = await db.from("rubi_cart_items")
      .select("id,source_kind,hub_product_id,marketplace_product_id,quantity,title_snapshot,image_snapshot,unit_price_minor,currency")
      .eq("cart_id", cart.id).order("created_at", { ascending: true });
    if (itemError) throw itemError;
    return { cart, items: items ?? [] };
  });

/**
 * PR B deliberately enables only the verified hub_products source.
 * Marketplace products remain a separate catalog and are not guessed/mapped.
 */
export const addRubiCartItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => addSchema.parse(input))
  .handler(async ({ data, context }) => {
    const db = await getDb();
    const { data: product, error: productError } = await db.from("hub_products")
      .select("id,title,image_url,retail_price,checkout_url,checkout_verified,active,hub_suppliers!inner(active,checkout_host)")
      .eq("id", data.productId).eq("active", true).eq("checkout_verified", true)
      .eq("hub_suppliers.active", true).gt("retail_price", 0).maybeSingle();
    if (productError) throw productError;
    if (!product || !approvedRubiCheckout(product)) throw new Error("Produto sem checkout oficial aprovado.");
    const price = toMinorUnits(product.retail_price);
    const { data: existingCart, error: cartError } = await db.from("rubi_carts")
      .select("id").eq("user_id", context.userId).eq("status", "active").eq("currency", "BRL").maybeSingle();
    if (cartError) throw cartError;
    let cartId = existingCart?.id;
    if (!cartId) {
      const { data: created, error } = await db.from("rubi_carts")
        .insert({ user_id: context.userId, currency: "BRL" }).select("id").single();
      if (error) {
        // A concurrent request may have won the one-active-cart unique index.
        if (error.code !== "23505") throw error;
        const retry = await db.from("rubi_carts").select("id")
          .eq("user_id", context.userId).eq("status", "active").eq("currency", "BRL").single();
        if (retry.error) throw retry.error;
        cartId = retry.data.id;
      } else cartId = created.id;
    }
    const { data: prior, error: priorError } = await db.from("rubi_cart_items")
      .select("id,quantity").eq("cart_id", cartId).eq("source_kind", "hub_product")
      .eq("hub_product_id", product.id).maybeSingle();
    if (priorError) throw priorError;
    const quantity = Math.min(100, (prior?.quantity ?? 0) + data.quantity);
    const write = prior
      ? await db.from("rubi_cart_items").update({
          quantity, title_snapshot: product.title, image_snapshot: product.image_url ?? null,
          unit_price_minor: price, currency: "BRL", updated_at: new Date().toISOString(),
        }).eq("id", prior.id).eq("cart_id", cartId).select("id").single()
      : await db.from("rubi_cart_items").insert({
          cart_id: cartId, source_kind: "hub_product", hub_product_id: product.id,
          quantity, title_snapshot: product.title, image_snapshot: product.image_url ?? null,
          unit_price_minor: price, currency: "BRL",
        }).select("id").single();
    if (write.error) throw write.error;
    const { error: revisionError } = await db.from("rubi_carts")
      .update({ revision: (await db.from("rubi_carts").select("revision").eq("id", cartId).single()).data.revision + 1,
        updated_at: new Date().toISOString() }).eq("id", cartId).eq("user_id", context.userId);
    if (revisionError) throw revisionError;
    return { cartId, itemId: write.data.id };
  });

export const removeRubiCartItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ itemId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const db = await getDb();
    const { data: item, error: lookupError } = await db.from("rubi_cart_items")
      .select("id,cart_id,rubi_carts!inner(user_id,status)")
      .eq("id", data.itemId).eq("rubi_carts.user_id", context.userId)
      .eq("rubi_carts.status", "active").maybeSingle();
    if (lookupError) throw lookupError;
    if (!item) return { removed: false };
    const { error } = await db.from("rubi_cart_items").delete().eq("id", item.id).eq("cart_id", item.cart_id);
    if (error) throw error;
    return { removed: true };
  });

/**
 * Create a persistent order from exactly one currently valid provider SKU.
 * We intentionally reject mixed/multi-SKU carts until a real provider basket API exists.
 */
export const createRubiOrderFromCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => orderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const db = await getDb();
    const { data: existing, error: existingError } = await db.from("rubi_orders")
      .select("id,status,total_minor,currency").eq("user_id", context.userId)
      .eq("idempotency_key", data.idempotencyKey).maybeSingle();
    if (existingError) throw existingError;
    if (existing) return { order: existing, replayed: true };
    const { data: cart, error: cartError } = await db.from("rubi_carts")
      .select("id,status,currency").eq("id", data.cartId).eq("user_id", context.userId)
      .eq("status", "active").single();
    if (cartError || !cart) throw new Error("Carrinho indisponível.");
    const { data: items, error: itemsError } = await db.from("rubi_cart_items")
      .select("id,source_kind,hub_product_id,marketplace_product_id,quantity,title_snapshot,image_snapshot")
      .eq("cart_id", cart.id);
    if (itemsError) throw itemsError;
    if (!items?.length) throw new Error("Adicione um produto antes de continuar.");
    if (items.length !== 1 || items[0].source_kind !== "hub_product" || !items[0].hub_product_id) {
      throw new Error("Este checkout externo aceita somente um produto por pedido nesta etapa. Separe os itens para continuar.");
    }
    const item = items[0];
    const { data: product, error: productError } = await db.from("hub_products")
      .select("id,title,image_url,retail_price,checkout_url,checkout_verified,active,hub_suppliers!inner(active,checkout_host)")
      .eq("id", item.hub_product_id).eq("active", true).eq("checkout_verified", true)
      .eq("hub_suppliers.active", true).gt("retail_price", 0).maybeSingle();
    if (productError) throw productError;
    const destination = product && approvedRubiCheckout(product);
    if (!product || !destination) throw new Error("Produto ou checkout oficial indisponível.");
    const unitPrice = toMinorUnits(product.retail_price);
    const lineTotal = unitPrice * item.quantity;
    if (!Number.isSafeInteger(lineTotal)) throw new Error("Total do pedido fora do limite.");
    const { data: order, error: orderError } = await db.from("rubi_orders").insert({
      user_id: context.userId, cart_id: cart.id, status: "draft", currency: "BRL",
      subtotal_minor: lineTotal, discount_minor: 0, shipping_minor: 0, tax_minor: 0,
      total_minor: lineTotal, idempotency_key: data.idempotencyKey,
    }).select("id,status,total_minor,currency").single();
    if (orderError) {
      if (orderError.code === "23505") {
        const replay = await db.from("rubi_orders").select("id,status,total_minor,currency")
          .eq("user_id", context.userId).eq("idempotency_key", data.idempotencyKey).single();
        if (replay.error) throw replay.error;
        return { order: replay.data, replayed: true };
      }
      throw orderError;
    }
    const { error: lineError } = await db.from("rubi_order_items").insert({
      order_id: order.id, source_kind: "hub_product", hub_product_id: product.id,
      quantity: item.quantity, title_snapshot: product.title,
      image_snapshot: product.image_url ?? null, unit_price_minor: unitPrice,
      line_total_minor: lineTotal, currency: "BRL",
      destination_host_snapshot: new URL(destination).host,
    });
    if (lineError) throw lineError;
    const transition = await db.rpc("rubi_transition_order_audited", {
      p_order_id: order.id, p_expected_status: "draft", p_next_status: "pending_payment",
      p_actor: context.userId, p_event_idempotency_key: data.idempotencyKey + ":pending",
      p_source: "rubi",
    });
    if (transition.error) throw transition.error;
    return { order: { ...order, status: "pending_payment" }, replayed: false };
  });

/**
 * Revalidate the supplier URL and order ownership immediately before navigation.
 * A successful response means only that the browser may redirect, never that payment occurred.
 */
export const getRubiOrderCheckoutRedirect = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => redirectSchema.parse(input))
  .handler(async ({ data, context }) => {
    const db = await getDb();
    const { data: order, error: orderError } = await db.from("rubi_orders")
      .select("id,status,user_id,idempotency_key").eq("id", data.orderId)
      .eq("user_id", context.userId).eq("idempotency_key", data.idempotencyKey).single();
    if (orderError || !order) throw new Error("Pedido não encontrado.");
    if (order.status !== "pending_payment") throw new Error("Pedido não está aguardando pagamento.");
    const { data: line, error: lineError } = await db.from("rubi_order_items")
      .select("hub_product_id,source_kind").eq("order_id", order.id).single();
    if (lineError || !line || line.source_kind !== "hub_product" || !line.hub_product_id) {
      throw new Error("Itens do pedido não podem ser enviados a este checkout.");
    }
    const { data: product, error: productError } = await db.from("hub_products")
      .select("id,checkout_url,checkout_verified,active,hub_suppliers!inner(active,checkout_host)")
      .eq("id", line.hub_product_id).eq("active", true).eq("checkout_verified", true)
      .eq("hub_suppliers.active", true).maybeSingle();
    if (productError) throw productError;
    const destination = product && approvedRubiCheckout(product);
    if (!destination) throw new Error("Checkout oficial não está mais aprovado.");
    const reference = "rubi-order:" + order.id;
    const { error: transitionError } = await db.rpc("rubi_transition_order_audited", {
      p_order_id: order.id, p_expected_status: "pending_payment", p_next_status: "redirected",
      p_actor: context.userId, p_event_idempotency_key: data.idempotencyKey + ":redirect",
      p_checkout_reference: reference, p_source: "rubi",
    });
    if (transitionError) throw transitionError;
    return { destination, orderId: order.id, status: "redirected" as const,
      message: "Aguardando confirmação de pagamento no fornecedor." };
  });
