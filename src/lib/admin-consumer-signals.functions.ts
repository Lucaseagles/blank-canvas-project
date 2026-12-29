import { createServerFn } from "@tanstack/react-start";
import { requireOwnerRole } from "./auth-guards.server";

export const getAdminConsumerSignalAggregates = createServerFn({ method: "GET" })
  .middleware([requireOwnerRole])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any).rpc("rubi_get_consumer_signal_aggregates", {
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    if (!data || typeof data !== "object") throw new Error("Indicadores agregados não foram retornados.");
    return data as {
      snapshot_at: string;
      favorites_total: number;
      favorites_30d: number;
      history_total: number;
      history_30d: number;
      searches_total: number;
      searches_30d: number;
      hidden_recent_total: number;
      interest_profiles_total: number;
      active_users_30d: number;
    };
  });
