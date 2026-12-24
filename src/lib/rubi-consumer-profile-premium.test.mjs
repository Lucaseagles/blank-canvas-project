import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const profile = readFileSync(new URL("../routes/profile.tsx", import.meta.url), "utf8");

test("consumer profile uses consumer-friendly fallback copy and semantic heading hierarchy", () => {
  assert.match(profile, /const firstName = displayName \|\| "você"/);
  assert.doesNotMatch(profile, /displayName \|\| "Operator"/);
  assert.match(profile, /<h2 className="break-words text-xl font-black tracking-tight text-foreground">\{firstName\}<\/h2>/);
});

test("consumer profile presents interest signals without exposing internal raw ranking scores", () => {
  assert.match(profile, /Seus interesses/);
  assert.match(profile, /Categorias que ajudam a personalizar suas descobertas\./);
  assert.doesNotMatch(profile, /Number\(item\.score \|\| 0\)\.toFixed\(0\)/);
  assert.match(profile, /aria-hidden="true" className="h-1\.5 rounded-full bg-muted overflow-hidden"/);
});
