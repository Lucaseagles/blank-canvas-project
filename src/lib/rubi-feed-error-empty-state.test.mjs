import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const feed = readFileSync(new URL("../routes/feed.lazy.tsx", import.meta.url), "utf8");

test("Feed transport failure shows retry without also claiming the catalog is empty", () => {
  assert.match(feed, /feedError && <div role="alert"/);
  assert.match(feed, /: !feedError \? <div className="rounded-xl border border-dashed/);
  assert.match(feed, /Nenhum produto disponível no momento/);
  assert.match(feed, /Tentar novamente/);
  assert.doesNotMatch(feed, /feedError \? "Não foi possível mostrar os produtos\." : "Nenhum produto disponível no momento"/);
});
