import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const videoRoute = readFileSync(new URL("../routes/videos.tsx", import.meta.url), "utf8");

test("video heart is an honest preference signal, not a persistent saved-video claim", () => {
  assert.match(videoRoute, /Gostei deste vídeo/);
  assert.match(videoRoute, /Remover gostei deste vídeo/);
  assert.match(videoRoute, /is_liked/);
  assert.match(videoRoute, /updateInterestScore/);
  assert.match(videoRoute, /Preferência registrada para personalizar suas recomendações/);
  assert.doesNotMatch(videoRoute, /Favoritar vídeo/);
  assert.doesNotMatch(videoRoute, /is_favorited/);
});
