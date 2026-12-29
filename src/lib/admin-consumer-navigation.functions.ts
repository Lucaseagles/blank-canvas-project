import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOwnerRole } from "./auth-guards.server";

const itemSchema = z.object({
  itemKey: z.string().regex(/^[a-z_]+$/),
  label: z.string().trim().min(2).max(40),
  iconKey: z.enum(["shopping-bag","store","search","grid","heart","play","bell","history","tag","user"]),
  isEnabled: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
  showInQuickActions: z.boolean(),
  expectedUpdatedAt: z.string().datetime({ offset: true }),
});

export const getPublicConsumerNavigation = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await (supabaseAdmin as any).from("consumer_navigation_items")
    .select("item_key,label,href,icon_key,display_order,show_in_quick_actions")
    .eq("is_enabled", true)
    .order("display_order")
    .order("item_key")
    .limit(100);
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getAdminConsumerNavigation = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any).from("consumer_navigation_items")
      .select("id,item_key,label,href,icon_key,is_enabled,display_order,show_in_quick_actions,updated_at")
      .order("display_order")
      .order("item_key")
      .limit(100);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const updateAdminConsumerNavigation = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => itemSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await (supabaseAdmin as any).rpc("rubi_update_consumer_navigation_item_audited", {
      p_item_key: data.itemKey,
      p_label: data.label,
      p_icon_key: data.iconKey,
      p_is_enabled: data.isEnabled,
      p_display_order: data.displayOrder,
      p_show_in_quick_actions: data.showInQuickActions,
      p_actor: context.userId,
      p_expected_updated_at: data.expectedUpdatedAt,
    });
    if (error) throw new Error(error.message);
    if (!result?.row?.item_key) throw new Error("Menu e auditoria não foram confirmados.");
    return result.row;
  });

const reorderSchema = z.object({
  orderedItemKeys: z.array(z.string().regex(/^[a-z_]+$/)).min(1).max(100),
  expectedUpdatedAt: z.array(z.string().datetime({ offset: true })).min(1).max(100),
}).refine((value) => value.orderedItemKeys.length === value.expectedUpdatedAt.length, {
  message: "A ordem e os timestamps precisam ter o mesmo tamanho.",
}).refine((value) => new Set(value.orderedItemKeys).size === value.orderedItemKeys.length, {
  message: "A ordem não pode repetir itens.",
});

export const reorderAdminConsumerNavigation = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => reorderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await (supabaseAdmin as any).rpc("rubi_reorder_consumer_navigation_audited", {
      p_ordered_item_keys: data.orderedItemKeys,
      p_expected_updated_at: data.expectedUpdatedAt,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    const savedCount = Number(result?.saved_count);
    if (!Number.isInteger(savedCount) || savedCount < 0) {
      throw new Error("A ordenação e a auditoria não foram confirmadas.");
    }
    return { savedCount };
  });
