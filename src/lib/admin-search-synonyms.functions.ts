import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOwnerRole } from "./auth-guards.server";

const idSchema = z.string().uuid();
const pairSchema = z.object({
  id: idSchema.optional(),
  term: z.string().trim().min(2).max(120),
  synonym: z.string().trim().min(2).max(120),
  isActive: z.boolean(),
  expectedUpdatedAt: z.string().datetime({ offset: true }).optional(),
}).refine((value) => value.term.toLocaleLowerCase("pt-BR") !== value.synonym.toLocaleLowerCase("pt-BR"), {
  message: "O termo e o sinônimo precisam ser diferentes.",
  path: ["synonym"],
});

export const getPublicSearchSynonyms = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await (supabaseAdmin as any).from("search_synonyms")
    .select("term,synonym")
    .eq("is_active", true)
    .order("term")
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as Array<{ term: string; synonym: string }>;
});

export const getAdminSearchSynonyms = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any).from("search_synonyms")
      .select("id,term,synonym,is_active,created_at,updated_at")
      .order("term")
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const saveAdminSearchSynonym = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => pairSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await (supabaseAdmin as any).rpc("rubi_manage_search_synonym_audited", {
      p_action: data.id ? "update" : "create",
      p_id: data.id ?? null,
      p_term: data.term,
      p_synonym: data.synonym,
      p_is_active: data.isActive,
      p_actor: context.userId,
      p_expected_updated_at: data.id ? data.expectedUpdatedAt ?? null : null,
    });
    if (error) throw new Error(error.message);
    if (!result?.id) throw new Error("Sinônimo e auditoria não foram confirmados.");
    return result;
  });

export const deleteAdminSearchSynonym = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => z.object({ id: idSchema, expectedUpdatedAt: z.string().datetime({ offset: true }) }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await (supabaseAdmin as any).rpc("rubi_manage_search_synonym_audited", {
      p_action: "delete",
      p_id: data.id,
      p_term: null,
      p_synonym: null,
      p_is_active: null,
      p_actor: context.userId,
      p_expected_updated_at: data.expectedUpdatedAt,
    });
    if (error) throw new Error(error.message);
    if (!result?.id) throw new Error("Exclusão e auditoria não foram confirmadas.");
    return { success: true };
  });
