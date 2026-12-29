import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const videos = readFileSync(new URL("../routes/admin/videos.tsx", import.meta.url), "utf8");
const videoFunctions = readFileSync(new URL("./video.functions.ts", import.meta.url), "utf8");
const bridge = readFileSync(new URL("../routes/admin/bridge-videos.tsx", import.meta.url), "utf8");
const stories = readFileSync(new URL("../components/store/RubiProductStoriesAdmin.tsx", import.meta.url), "utf8");
const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");

test("admin video preview uses a short-lived signed URL for private uploads", () => {
  assert.ok(videoFunctions.includes("createSignedUrl(video.storage_path"));
  assert.ok(videoFunctions.includes("playback_url"));
  assert.ok(videos.includes("Pré-visualizar vídeo"));
  assert.ok(videos.includes("previewVideo?.playback_url"));
});

test("audiovisual management exposes audit history for each canonical source", () => {
  assert.ok(videos.includes('entityTypes={["video"]}'));
  assert.ok(bridge.includes('entityTypes={["bridge_video"]}'));
  assert.ok(stories.includes('entityTypes={["rubi_product_story"]}'));
  assert.ok(history.includes("getAdminAuditLog"));
  assert.ok(history.includes("Promise.all"));
  assert.ok(history.includes("entityTypes"));
});

test("history avoids displaying actor personal details", () => {
  assert.ok(history.includes("ação registrada"));
  assert.ok(!history.includes("actor_email"));
  assert.ok(!history.includes("actor_user_id"));
});
