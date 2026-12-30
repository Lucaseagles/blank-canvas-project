import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("notification intelligence does not present send-log statuses as confirmed device delivery", () => {
  const page = read("../routes/admin/notification-intelligence.tsx");
  const query = read("./notification-intelligence.functions.ts");

  assert.match(page, /sendStatusRate/);
  assert.match(page, /Status de envio registrado/);
  assert.match(page, /O status do log não comprova entrega no dispositivo do usuário/);
  assert.doesNotMatch(page, /title="Entrega"/);
  assert.doesNotMatch(page, /deliveryRate/);

  // The underlying query intentionally remains unchanged in this UI-only correction.
  // The label now describes the actual log statuses rather than a provider delivery receipt.
  assert.match(query, /get_notification_intelligence/);
});
