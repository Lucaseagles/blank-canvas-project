import { getRequest } from "@tanstack/react-start/server";
import { DEFAULT_PERSONALIZATION_WEIGHTS, normalizePersonalizationWeights } from "./personalization-weights";

export { DEFAULT_PERSONALIZATION_WEIGHTS, normalizePersonalizationWeights };

export async function loadWeights(): Promise<Record<string, number>> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("personalization_weights")
      .select("signal_key, weight");
    if (error) return { ...DEFAULT_PERSONALIZATION_WEIGHTS };
    return normalizePersonalizationWeights(data);
  } catch {
    return { ...DEFAULT_PERSONALIZATION_WEIGHTS };
  }
}

export async function verifyOptionalUser(userId: string | null, providedToken?: string | null): Promise<void> {
  if (!userId) return;

  const request = getRequest();
  const token = providedToken ?? request?.headers.get("authorization")?.replace(/^Bearer\\s+/, "");
  if (!token || token.split(".").length !== 3) {
    throw new Error("Unauthorized: authenticated feed requires a valid session");
  }

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Supabase configuration unavailable");

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getClaims(token);
  if (error || data?.claims?.sub !== userId) {
    throw new Error("Unauthorized: user identity mismatch");
  }
}