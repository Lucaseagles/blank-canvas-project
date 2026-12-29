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
  assert.ok(history.includes("Antes"));
  assert.ok(history.includes("Depois"));
  assert.ok(history.includes("maskAdminAuditActor"));
  assert.ok(history.includes("summarizeAdminAuditValue"));
  assert.ok(!history.includes("{entry.actor_email}"));
  assert.ok(!history.includes("{entry.actor_user_id}"));
});

test("external video URLs are not mistaken for embedded playback", () => {
  assert.ok(videoFunctions.includes("directVideo"));
  assert.ok(videoFunctions.includes("external_link: external"));
  assert.ok(videos.includes("Destino externo"));
  assert.ok(videos.includes("não é uma incorporação de player"));
  assert.ok(bridge.includes("redirecionado para a plataforma"));
  assert.ok(bridge.includes("Não representa reprodução incorporada"));
});
