import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const support = readFileSync(new URL("../components/support/SupportFloatingBubble.tsx", import.meta.url), "utf8");

test("support conversation exposes an accessible live message log", () => {
  assert.match(support, /role="log"/);
  assert.match(support, /aria-live="polite"/);
  assert.match(support, /aria-relevant="additions"/);
  assert.match(support, /aria-label="Mensagens da conversa"/);
});
