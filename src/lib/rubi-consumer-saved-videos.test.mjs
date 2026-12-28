import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const migration = read("../../supabase/migrations/20261221140000_rubi_consumer_saved_videos.sql");
const videoRoute = read("../routes/videos.tsx");
const favoritesRoute = read("../routes/favorites.tsx");
const library = read("../components/video/SavedVideosSection.tsx");

test("saved videos reuse the main migration and enforce private published-video bookmarks", () => {
  assert.match(migration, /create table if not exists public\.rubi_saved_videos/i);
  assert.match(migration, /primary key \(user_id, video_id\)/i);
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /user_id = \(select auth\.uid\(\)\)/i);
  assert.match(migration, /for insert to authenticated/i);
  assert.match(migration, /for delete to authenticated/i);
  assert.match(migration, /v\.status = 'published'/i);
  assert.match(migration, /has_table_privilege\('authenticated'/i);
  assert.doesNotMatch(migration, /grant all on table public\.rubi_saved_videos to authenticated/i);
});

test("video feed saves and unsaves explicit bookmarks separately from recommendation likes", () => {
  assert.match(videoRoute, /handleSaveVideo/);
  assert.match(videoRoute, /from\("rubi_saved_videos"\)/);
  assert.match(videoRoute, /Salvar vídeo na biblioteca/);
  assert.match(videoRoute, /Gostei deste vídeo/);
  assert.match(videoRoute, /updateInterestScore/);
});

test("consumer favorites page exposes a persistent saved-video library", () => {
  assert.match(favoritesRoute, /SavedVideosSection/);
  assert.match(library, /from\("rubi_saved_videos"\)/);
  assert.match(library, /select\("video_id, created_at, video:videos/);
  assert.match(library, /key=\{item\.video_id\}/);
  assert.doesNotMatch(library, /select\("id, video_id, created_at, video:videos/);
  assert.match(library, /Remover vídeo dos salvos/);
  assert.match(library, /Entre na sua conta/);
  assert.match(library, /text-primary/);
  assert.doesNotMatch(library, /#8a4268|text-pink|text-rose|animate-pulse/);
});
