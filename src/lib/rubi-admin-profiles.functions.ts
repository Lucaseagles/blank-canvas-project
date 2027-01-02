import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOwnerRole } from "./auth-guards.server";

const LimitedRoleSchema = z.enum(["commercial_admin", "support_admin"]);
const uuid = z.string().uuid();

export const listRubiAdminProfiles = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { data: primary, error: primaryError } = await db.rpc("rubi_primary_master_id");
    if (primaryError) throw primaryError;
    const { data, error } = await db.from("user_roles")
      .select("user_id,role")
      .in("role", ["commercial_admin", "support_admin"])
      .order("user_id")
      .limit(201);
    if (error) throw error;
    return {
      isFoundingMaster: context.userId === primary,
      assignments: (data ?? []).slice(0, 200).map((row: { user_id: string; role: string }) => ({
        userId: row.user_id,
        role: row.role,
      })),
      partial: (data ?? []).length > 200,
    };
  });

export const changeRubiAdminProfile = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .validator((input: unknown) => z.object({
    userId: uuid,
    role: LimitedRoleSchema,
    grant: z.boolean(),
  }).parse(input))
  .handler(async ({ data, context }) => {
    if (data.grant && data.role !== "support_admin") {
      throw new Error("Concessão Comercial permanece bloqueada até a matriz do módulo comercial ser implementada e homologada.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).rpc("rubi_manage_admin_profile", {
      p_actor: context.userId,
      p_target: data.userId,
      p_role: data.role,
      p_grant: data.grant,
    });
    if (error) throw error;
    return { success: true };
  });
