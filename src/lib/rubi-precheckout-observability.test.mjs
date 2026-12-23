import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../components/store/RubiPreCheckout.tsx", import.meta.url), "utf8");

test("checkout intent persistence failure is visible without falsely blocking a valid supplier checkout", () => {
  assert.match(component, /checkoutTrackingWarning/);
  assert.match(component, /else setCheckoutTrackingWarning\(true\)/);
  assert.match(component, /catch \{\s*setCheckoutTrackingWarning\(true\)/);
  assert.match(component, /não conseguimos registrar esta tentativa para acompanhamento no RUBI/);
  assert.match(component, /disabled=\{!ready \|\| redirecting\}/);
});

test("a browser-local fallback attempt is never represented as a server-recorded intent", () => {
  assert.match(component, /serverIntentRecorded: serverAttemptId !== null/);
  assert.match(component, /item\.serverIntentRecorded === true/);
  assert.match(component, /if \(!returnAttempt \|\| !authenticatedUserId/);
});
