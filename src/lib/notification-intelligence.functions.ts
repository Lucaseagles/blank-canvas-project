import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOwnerRole } from "./auth-guards.server";

export type AdminNotificationTemplate = {
  id: string;
  type: string;
  template: string;
  is_active: boolean;
  updated_at: string;
};

export type AdminNotificationLog = {
  id: string;
  type: string | null;
  status: string | null;
  sent_at: string | null;
};

export const getNotificationIntelligence = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // The service-role RPC has no end-user auth.uid(); pass the Owner identity
    // established by requireOwnerRole and re-check it inside the database function.
    const { data, error } = await (supabaseAdmin as any).rpc("get_notification_intelligence", {
      p_actor: context.userId,
    });
    if (error) throw error;
    return data ?? {};
  });

export const listNotificationTemplatesAdmin = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any)
      .from("notification_templates")
      .select("id,type,template,is_active,updated_at")
      .order("type", { ascending: true })
      .limit(200);
    if (error) throw new Error(error.message);
    return (data ?? []) as AdminNotificationTemplate[];
  });

export const listNotificationHistoryAdmin = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any)
      .from("notification_logs")
      .select("id,type,status,sent_at")
      .order("sent_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []) as AdminNotificationLog[];
  });

export const updateNotificationTemplateAdmin = createServerFn({ method: "POST" })
  .middleware([requireOwnerRole])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid(), template: z.string().trim().min(1).max(5000), is_active: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: changed, error } = await (supabaseAdmin as any).rpc("rubi_update_notification_template_audited", {
      p_template_id: data.id, p_template: data.template,
      p_active: data.is_active, p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    if (!changed?.id) throw new Error("Template e auditoria não registrados.");
    return changed as AdminNotificationTemplate;
  });
