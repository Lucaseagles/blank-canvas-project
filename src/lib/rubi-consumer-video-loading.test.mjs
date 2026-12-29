import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("public video feed has a finite loading deadline and recoverable timeout", () => {
  const videos = read("../routes/videos.tsx");
  assert.match(videos, /VIDEO_FEED_TIMEOUT_MS = 12_000/);
  assert.match(videos, /Promise\.race\(\[/);
  assert.match(videos, /A conexão demorou para carregar os vídeos/);
  assert.match(videos, /Não foi possível carregar o feed/);
  assert.match(videos, /Tentar novamente/);
});

test("video loading is announced and offers navigation instead of a silent black screen", () => {
  const videos = read("../routes/videos.tsx");
  assert.match(videos, /role="status" aria-label="Carregando vídeos"/);
  assert.match(videos, /Preparando suas descobertas em vídeo/);
  assert.match(videos, /Voltar ao início/);
});

test("category route does not depend on reveal-on-scroll to become visible", () => {
  const category = read("../routes/category/\$slug.tsx");
  assert.doesNotMatch(category, /reveal-on-scroll/);
});

test("global reveal observer also watches content mounted after route effects", () => {
  const root = read("../routes/__root.tsx");
  assert.match(root, /new MutationObserver/);
  assert.match(root, /mutations\.observe\(document\.body, \{ childList: true, subtree: true, attributes: true, attributeFilter: \["class"\] \}\)/);
  assert.match(root, /observer\.observe\(element\)/);
  assert.match(root, /mutations\.disconnect\(\)/);
});
