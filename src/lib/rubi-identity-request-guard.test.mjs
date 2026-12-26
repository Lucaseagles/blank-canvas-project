import test from "node:test";
import assert from "node:assert/strict";
import { createIdentityRequestGuard } from "./rubi-identity-request-guard.ts";

test("a newer identity invalidates an older permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  const accountB = guard.begin();
  assert.equal(accountA(), false);
  assert.equal(accountB(), true);
});

test("logout invalidates an in-flight identity permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  guard.begin();
  assert.equal(accountA(), false);
});

test("unmount invalidates every pending permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  guard.dispose();
  assert.equal(accountA(), false);
});

test("a newer request for the same identity also supersedes an older request", () => {
  const guard = createIdentityRequestGuard();
  const firstRefresh = guard.begin();
  const secondRefresh = guard.begin();
  assert.equal(firstRefresh(), false);
  assert.equal(secondRefresh(), true);
});
