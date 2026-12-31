import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupportRole } from "./auth-guards.server";

export const getAdminRouteAccess = createServerFn({ method: "POST" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => z.object({ pathname: z.string().min(1).max(300) }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: isOwner, error: ownerError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "owner",
    });
    if (!ownerError && isOwner === true) return { role: "owner" as const };
    if (data.pathname !== "/admin/support") {
      throw new Error("Unauthorized: Support Admin may access only the support center");
    }
    return { role: "support_admin" as const };
  });
