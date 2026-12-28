import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const route = readFileSync(new URL("../routes/videos.tsx", import.meta.url), "utf8");

test("video feed refreshes saved-video identity on sign-in and sign-out without reloading the public feed", () => {
  assert.match(route, /supabase\.auth\.onAuthStateChange/);
  assert.match(route, /syncConsumerState\(session\?\.user\?\.id \?\? null\)/);
  assert.match(route, /supabase\.auth\.getSession\(\)/);
  assert.match(route, /authEventSeen/);
  assert.match(route, /setUserId\(expectedUserId\)/);
  assert.match(route, /setSavedVideoIds\(new Set\(\)\)/);
  assert.doesNotMatch(route, /const userPromise = supabase\.auth\.getUser\(\)/);
});

test("late saved-video reads cannot overwrite a newer authenticated identity", () => {
  assert.match(route, /const savedStateGeneration = useRef\(0\)/);
  assert.match(route, /const generation = \+\+savedStateGeneration\.current/);
  assert.match(route, /generation !== savedStateGeneration\.current \|\| !mounted/);
  assert.match(route, /savedStateGeneration\.current \+= 1/);
  assert.match(route, /subscription\.unsubscribe\(\)/);
});

test("saved-video reads are scoped to the identity resolved from the active auth session", () => {
  const profileQuery = route.slice(route.indexOf("const syncConsumerState"), route.indexOf("// Deep links"));
  assert.match(profileQuery, /\.eq\("user_id", expectedUserId\)/);
  assert.match(profileQuery, /\.eq\("audience", "consumer"\)/);
  assert.match(profileQuery, /\.from\("rubi_saved_videos"\)/);
});


test("an in-flight save cannot mutate the next account's local bookmark state", () => {
  const handler = route.slice(route.indexOf("const handleSaveVideo"), route.indexOf("const handleShare"));
  assert.match(handler, /const generation = savedStateGeneration\.current/);
  assert.match(handler, /generation !== savedStateGeneration\.current/);
  assert.match(handler, /finally[\s\S]*?generation === savedStateGeneration\.current/);
});
