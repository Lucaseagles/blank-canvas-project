export interface SanitizedSupportMessage {
  id?: string;
  type?: string;
  text?: string;
  source?: string;
}

/**
 * Keep only the fields consumed by the Owner-only support inbox.
 * Treat legacy JSONB as untrusted input and discard malformed entries
 * before the server function serializes the response to the browser.
 */
export function sanitizeSupportMessages(value: unknown): SanitizedSupportMessage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((message): SanitizedSupportMessage[] => {
    if (typeof message !== "object" || message === null || Array.isArray(message)) return [];
    const candidate = message as Record<string, unknown>;
    const id = candidate["id"];
    const type = candidate["type"];
    const text = candidate["text"];
    const source = candidate["source"];
    return [{
      ...(typeof id === "string" ? { id } : {}),
      ...(typeof type === "string" ? { type } : {}),
      ...(typeof text === "string" ? { text } : {}),
      ...(typeof source === "string" ? { source } : {}),
    }];
  });
}
