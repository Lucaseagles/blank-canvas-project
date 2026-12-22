import { getRequest } from "@tanstack/react-start/server";

export const DEFAULT_PERSONALIZATION_WEIGHTS = Object.freeze({
  view: 1,
  click: 3,
  favorite: 5,
  video_start: 2,
  video_complete: 4,
});

const MAX_PERSONALIZATION_WEIGHT = 100;

/**
 * Normalize persisted weights against the events the consumer engine actually emits.
 * Missing/invalid rows fall back per signal; zero is a valid intentional weight.
 */
export function normalizePersonalizationWeights(rows: unknown): Record<string, number> {
  const normalized: Record<string, number> = { ...DEFAULT_PERSONALIZATION_WEIGHTS };
  if (!Array.isArray(rows)) return normalized;

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const candidate = row as { signal_key?: unknown; weight?: unknown };
    if (typeof candidate.signal_key !== "string" || !(candidate.signal_key in DEFAULT_PERSONALIZATION_WEIGHTS)) continue;

    const value = typeof candidate.weight === "number"
      ? candidate.weight
      : typeof candidate.weight === "string" && candidate.weight.trim() !== ""
        ? Number(candidate.weight)
        : Number.NaN;

    if (Number.isFinite(value) && value >= 0 && value <= MAX_PERSONALIZATION_WEIGHT) {
      normalized[candidate.signal_key] = value;
    }
  }

  return normalized;
}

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