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
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const updatedAt = new Date().toISOString();
    // retention_choice_at is server-owned evidence of an explicit choice.
    // Keep its write behind this authenticated server function instead of granting the column to browser clients.
    // Update only the fields supplied by this request. Reading and then
    // upserting the full row can overwrite a different field saved by a
    // concurrent tab or device.
    const updateProvidedFields = () => supabaseAdmin
      .from("notification_preferences")
      .update({
        ...(data.push_enabled !== undefined ? { push_enabled: data.push_enabled } : {}),
        ...(data.retention_enabled !== undefined ? { retention_enabled: data.retention_enabled, retention_choice_at: updatedAt } : {}),
        ...(data.frequency_cap_days !== undefined ? { frequency_cap_days: data.frequency_cap_days } : {}),
        updated_at: updatedAt,
      })
      .eq("user_id", userId)
      .select("user_id")
      .maybeSingle();

    const { data: updated, error: updateError } = await updateProvidedFields();
    if (updateError) throw updateError;
    if (updated) return { success: true };

    // First-write race: another request may insert the row after this UPDATE
    // found no row. Insert defaults only for the initial row; on a unique-key
    // collision, retry the partial UPDATE so unrelated fields remain intact.
    const { error: insertError } = await supabaseAdmin
      .from("notification_preferences")
      .insert({
        user_id: userId,
        push_enabled: data.push_enabled ?? true,
        retention_enabled: data.retention_enabled ?? false,
        ...(data.retention_enabled !== undefined ? { retention_choice_at: updatedAt } : {}),
        frequency_cap_days: data.frequency_cap_days ?? 1,
        updated_at: updatedAt,
      });
    if (!insertError) return { success: true };
    if (insertError.code !== "23505") throw insertError;

    const { data: concurrentUpdate, error: concurrentUpdateError } = await updateProvidedFields();
    if (concurrentUpdateError) throw concurrentUpdateError;
    if (!concurrentUpdate) throw new Error("Notification preferences could not be saved.");
    return { success: true };
  });


export const getNotificationPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("notification_preferences")
      .select("push_enabled,retention_enabled,retention_choice_at,frequency_cap_days,updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data
      ? { ...data, retention_enabled: data.retention_enabled === true && data.retention_choice_at !== null }
      : {
          push_enabled: true,
          retention_enabled: false,
          retention_choice_at: null,
          frequency_cap_days: 1,
          updated_at: null
        };
  });
