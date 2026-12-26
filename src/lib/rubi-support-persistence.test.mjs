import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSupportConversationPersister } from "./support-conversation-persistence.ts";

const message = (id, text = id) => ({ id, type: "user", text });

test("serializes concurrent first insert and following update for one conversation", async () => {
  let releaseInsert;
  const insertGate = new Promise((resolve) => { releaseInsert = resolve; });
  const operations = [];
  let insertCount = 0;

  const persister = createSupportConversationPersister({
    getUser: async () => ({ id: "user-1" }),
    insert: async (input) => {
      insertCount += 1;
      operations.push({ kind: "insert-start", input });
      await insertGate;
      operations.push({ kind: "insert-finish", input });
      return "conversation-1";
    },
    update: async (input) => {
      operations.push({ kind: "update", input });
    },
  });

  const first = persister.persist([message("first")], false, "user-1");
  const second = persister.persist([message("second")], true, "user-1");
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(insertCount, 1, "only one initial insert may start");
  assert.equal(operations.some((operation) => operation.kind === "update"), false,
    "the update must wait until the initial insert returns its id");

  releaseInsert();
  assert.deepEqual(await Promise.all([first, second]), [true, true]);
  assert.deepEqual(operations.map((operation) => operation.kind),
    ["insert-start", "insert-finish", "update"]);
  assert.equal(operations[2].input.conversationId, "conversation-1");
  assert.equal(operations[2].input.userId, "user-1");
  assert.equal(operations[2].input.handoff, true);
  assert.deepEqual(operations[2].input.messages, [message("second")]);
});

test("a failed first insert does not poison the queue and the next attempt can retry", async () => {
  let insertCount = 0;
  const updates = [];
  const persister = createSupportConversationPersister({
    getUser: async () => ({ id: "user-2" }),
    insert: async () => {
      insertCount += 1;
      if (insertCount === 1) throw new Error("temporary database failure");
      return "conversation-recovered";
    },
    update: async (input) => { updates.push(input); },
  });

  await assert.rejects(persister.persist([message("failed")], false, "user-2"), /temporary database failure/);
  assert.equal(await persister.persist([message("recovered")], false, "user-2"), true);
  assert.equal(insertCount, 2);
  assert.equal(updates.length, 0, "failed insert must not leave a stale conversation id");
});

test("anonymous sessions do not write a conversation", async () => {
  let writes = 0;
  const persister = createSupportConversationPersister({
    getUser: async () => null,
    insert: async () => { writes += 1; return "unexpected"; },
    update: async () => { writes += 1; },
  });

  assert.equal(await persister.persist([message("anonymous")], true, null), false);
  assert.equal(writes, 0);
});


test("resumes the latest unresolved conversation and appends future messages to that record", async () => {
  const operations = [];
  const persister = createSupportConversationPersister({
    getUser: async () => ({ id: "user-resume" }),
    loadLatest: async (userId) => {
      operations.push({ kind: "load", userId });
      return { id: "conversation-existing", messages: [message("saved", "Mensagem anterior")] };
    },
    insert: async (input) => {
      operations.push({ kind: "insert", input });
      return "unexpected-new-conversation";
    },
    update: async (input) => { operations.push({ kind: "update", input }); },
  });

  assert.deepEqual(await persister.resume(), [message("saved", "Mensagem anterior")]);
  assert.equal(await persister.persist([message("saved"), message("new")], false, "user-resume"), true);
  assert.deepEqual(operations.map((item) => item.kind), ["load", "update"]);
  assert.equal(operations[1].input.conversationId, "conversation-existing");
  assert.equal(operations[1].input.userId, "user-resume");
});

test("resume does not expose or load another user's conversation for an anonymous session", async () => {
  let loads = 0;
  const persister = createSupportConversationPersister({
    getUser: async () => null,
    loadLatest: async () => { loads += 1; return { id: "private", messages: [message("private")] }; },
    insert: async () => null,
    update: async () => {},
  });

  assert.equal(await persister.resume(), null);
  assert.equal(await persister.persist([message("anonymous")], false, null), false);
  assert.equal(loads, 0);
});

test("account switching never updates the previous owner's resumed support conversation", async () => {
  let currentUser = { id: "user-a" };
  const operations = [];
  const persister = createSupportConversationPersister({
    getUser: async () => currentUser,
    loadLatest: async (userId) => {
      operations.push({ kind: "load", userId });
      return { id: `conversation-${userId}`, messages: [message(`saved-${userId}`)] };
    },
    insert: async () => { throw new Error("unexpected insert"); },
    update: async (input) => { operations.push({ kind: "update", input }); },
  });

  assert.deepEqual(await persister.resume(), [message("saved-user-a")]);
  currentUser = { id: "user-b" };
  assert.equal(await persister.persist([message("message-user-b")], false, "user-b"), true);

  assert.deepEqual(operations.map((item) => item.kind === "load" ? `load:${item.userId}` : `update:${item.input.conversationId}`), [
    "load:user-a",
    "load:user-b",
    "update:conversation-user-b",
  ]);
  assert.equal(operations.at(-1).input.userId, "user-b");

  currentUser = null;
  assert.equal(await persister.resume(), null);
  currentUser = { id: "user-a" };
  assert.equal(await persister.persist([message("message-user-a")], false, "user-a"), true);
  assert.equal(operations.at(-1).input.conversationId, "conversation-user-a");
  assert.equal(operations.at(-1).input.userId, "user-a");
});

test("support bubble clears restored messages and invalidates stale resumes on auth changes", async () => {
  const source = readFileSync(new URL("../components/support/SupportFloatingBubble.tsx", import.meta.url), "utf8");
  assert.match(source, /supabase\.auth\.onAuthStateChange/);
  assert.match(source, /setMessages\(\[\{ id: "welcome"/);
  assert.match(source, /generation === authContextRef\.current\.generation/);
  assert.match(source, /isCurrentOperation\(\)/);
  assert.match(source, /operationContext\.userId/);
  assert.match(source, /subscription\.unsubscribe\(\)/);
});


test("does not persist stale work under another account or reset that account's active conversation", async () => {
  const currentUser = { id: "user-b" };
  const operations = [];
  const persister = createSupportConversationPersister({
    getUser: async () => currentUser,
    loadLatest: async (userId) => {
      operations.push({ kind: "load", userId });
      return { id: `conversation-${userId}`, messages: [] };
    },
    insert: async (input) => { operations.push({ kind: "insert", input }); return "new-conversation"; },
    update: async (input) => { operations.push({ kind: "update", input }); },
  });

  await persister.resume();
  assert.equal(await persister.persist([message("started-by-a")], false, "user-a"), false);
  assert.equal(operations.length, 1, "stale work must not be written under the newly active account");
  assert.equal(await persister.persist([message("message-user-b")], false, "user-b"), true);
  assert.deepEqual(operations.map((item) => item.kind), ["load", "update"]);
  assert.equal(operations[1].input.conversationId, "conversation-user-b", "stale work must not clear the active owner's conversation pointer");
  assert.equal(operations[1].input.userId, "user-b");
});
