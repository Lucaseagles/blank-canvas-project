import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const endpointSchema = z.string().url().max(4000);
const keySchema = z.string().trim().min(1).max(1000);

export const getPushPublicKey = createServerFn({ method: "GET" }).handler(async () => {
  const publicKey = process.env["VAPID_PUBLIC_KEY"];
  if (!publicKey) {
    console.error("VAPID_PUBLIC_KEY not set");
    return null;
  }
  return publicKey;
});

export const subscribeToPush = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ endpoint: endpointSchema, p256dh: keySchema, auth: keySchema }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { userId } = context;

    // The database has a global unique key on endpoint. Never transfer an
    // endpoint from another account or target a non-existent composite key.
    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("push_subscriptions")
      .select("id,user_id")
      .eq("endpoint", data.endpoint)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing && existing.user_id !== userId) {
      throw new Error("This push subscription is already linked to another account.");
    }

    if (existing) {
      const { error } = await supabaseAdmin
        .from("push_subscriptions")
        .update({ p256dh: data.p256dh, auth: data.auth, updated_at: new Date().toISOString() })
        .eq("id", existing.id)
        .eq("user_id", userId);
      if (error) throw error;
    } else {
      const { error } = await supabaseAdmin
        .from("push_subscriptions")
        .insert({ user_id: userId, endpoint: data.endpoint, p256dh: data.p256dh, auth: data.auth });
      if (error) throw error;
    }
    return { success: true };
  });

export const unsubscribeFromPush = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ endpoint: endpointSchema }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { userId } = context;
    const { error } = await supabaseAdmin
      .from("push_subscriptions")
      .delete()
      .eq("user_id", userId)
      .eq("endpoint", data.endpoint);
    if (error) throw error;
    return { success: true };
  });

export const updateNotificationPreferences = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({
    push_enabled: z.boolean().optional(),
    retention_enabled: z.boolean().optional(),
    frequency_cap_days: z.coerce.number().int().min(0).max(30).optional()
  }).refine((value) => Object.keys(value).length > 0, "At least one preference must be provided").parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: current, error: readError } = await supabase
      .from("notification_preferences")
      .select("push_enabled,retention_enabled,frequency_cap_days")
      .eq("user_id", userId)
      .maybeSingle();
    if (readError) throw readError;

    const { data: saved, error } = await supabase
      .from("notification_preferences")
      .upsert({
        user_id: userId,
        push_enabled: data.push_enabled ?? current?.push_enabled ?? true,
        retention_enabled: data.retention_enabled ?? current?.retention_enabled ?? true,
        frequency_cap_days: data.frequency_cap_days ?? current?.frequency_cap_days ?? 1,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" })
      .select("user_id")
      .maybeSingle();
    if (error) throw error;
    if (!saved) throw new Error("Notification preferences could not be saved.");
    return { success: true };
  });


export const getNotificationPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("notification_preferences")
      .select("push_enabled,retention_enabled,frequency_cap_days,updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data ?? {
      push_enabled: true,
      retention_enabled: true,
      frequency_cap_days: 1,
      updated_at: null
    };
  });
