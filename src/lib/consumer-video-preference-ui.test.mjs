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


test("consumer profile summary renders real favorites, notifications and activity counts", () => {
  const profile = readFileSync(new URL("../routes/profile.tsx", import.meta.url), "utf8");
  assert.match(profile, /<ActivityMetric icon=\{Heart\} label="Favoritos" table="favorites" userId=\{userId\}/);
  assert.match(profile, /<ActivityMetric icon=\{Bell\} label="Alertas" table="notifications" userId=\{userId\}/);
  assert.match(profile, /<ActivityMetric icon=\{Activity\} label="Atividade" table="analytics_events" userId=\{userId\}/);
  assert.match(profile, /if \(error\) throw error; return count \?\? 0/);
  assert.match(profile, /isPending \? "…" : isError \? "—"/);
});
