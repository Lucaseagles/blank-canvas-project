import test from "node:test";
import assert from "node:assert/strict";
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

  const first = persister.persist([message("first")]);
  const second = persister.persist([message("second")], true);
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

  await assert.rejects(persister.persist([message("failed")]), /temporary database failure/);
  assert.equal(await persister.persist([message("recovered")]), true);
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

  assert.equal(await persister.persist([message("anonymous")], true), false);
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
  assert.equal(await persister.persist([message("saved"), message("new")]), true);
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
  assert.equal(await persister.persist([message("anonymous")]), false);
  assert.equal(loads, 0);
});
