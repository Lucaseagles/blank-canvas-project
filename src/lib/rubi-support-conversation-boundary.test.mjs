import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("consumer support can maintain only its own open conversation; resolution remains administrative", () => {
  const migration = read("../../supabase/migrations/20261229230000_harden_support_conversation_consumer_boundary.sql");
  const component = read("../components/support/SupportFloatingBubble.tsx");
  const schema = read("../../supabase/migrations/20260901015000_sprint27_part3_support.sql");
  const admin = read("./admin-support.functions.ts");
  const copy3 = read("../../supabase/migrations/20261231190000_copy3_p09_append_only_support_replies.sql");

  assert.match(migration, /REVOKE ALL ON TABLE public\.support_conversations FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /DROP POLICY IF EXISTS "Users can view own support conversations"/);
  assert.match(migration, /DROP POLICY IF EXISTS "Users can create own support conversations"/);
  assert.match(migration, /DROP POLICY IF EXISTS "Users can update own support conversations"/);
  assert.doesNotMatch(migration, /GRANT (?:INSERT|UPDATE) \([^)]*resolved/);
  assert.doesNotMatch(migration, /GRANT UPDATE ON TABLE public\.support_conversations/);
  assert.match(migration, /GRANT SELECT ON TABLE public\.support_conversations TO authenticated/);
  assert.match(migration, /GRANT INSERT \(user_id, messages, whatsapp_handoff\)/);
  assert.match(migration, /GRANT UPDATE \(messages, whatsapp_handoff\)/);
  assert.match(migration, /GRANT ALL ON TABLE public\.support_conversations TO service_role/);
  assert.match(migration, /FOR SELECT[\s\S]*?USING \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /FOR INSERT[\s\S]*?WITH CHECK \(auth\.uid\(\) = user_id AND resolved = false\)/);
  assert.match(migration, /FOR UPDATE[\s\S]*?USING \(auth\.uid\(\) = user_id AND resolved = false\)[\s\S]*?WITH CHECK \(auth\.uid\(\) = user_id AND resolved = false\)/);

  assert.match(schema, /resolved boolean not null default false/);
  assert.match(component, /\.insert\(\{ user_id: userId, messages: nextMessages, whatsapp_handoff: handoff \}\)/);
  assert.match(component, /\.update\(\{ messages: nextMessages, whatsapp_handoff: handoff \}\)/);
  assert.match(component, /\.eq\("id", conversationId\)[\s\S]*?\.eq\("user_id", userId\)/);
  assert.doesNotMatch(component, /resolved:\s*(?:true|false)/);
  assert.ok(admin.includes(".middleware([requireSupportRole])"));
  assert.ok(copy3.includes("REVOKE ALL PRIVILEGES ON TABLE public.support_conversations FROM PUBLIC, anon, authenticated;"));
  assert.ok(copy3.includes("GRANT SELECT (id, user_id, messages, resolved, whatsapp_handoff, created_at, updated_at)"));
  assert.ok(copy3.includes("GRANT INSERT (user_id, messages, whatsapp_handoff)"));
  assert.ok(copy3.includes("GRANT UPDATE (messages, whatsapp_handoff)"));
  assert.ok(!copy3.includes("GRANT UPDATE ON TABLE public.support_conversations TO authenticated"));
});



test("admin FAQ search normalizes accents and searches article keywords", () => {
  const knowledgeBase = read("../support/SupportKnowledgeBase.tsx");
  assert.ok(knowledgeBase.includes("export function normalizeSupportFaqSearch"));
  assert.ok(knowledgeBase.includes("const loadRequestId = useRef(0)"));
  assert.ok(knowledgeBase.includes("requestId === loadRequestId.current"));
  assert.ok(knowledgeBase.includes("return () => { loadRequestId.current += 1; }"));
  assert.ok(knowledgeBase.includes("\\u0300-\\u036f"));
  assert.ok(knowledgeBase.includes("normalizeSupportFaqSearch(item.question).includes(term)"));
  assert.ok(knowledgeBase.includes("normalizeSupportFaqSearch(item.answer).includes(term)"));
  assert.ok(knowledgeBase.includes("(item.keywords ?? []).some"));
  assert.ok(knowledgeBase.includes("const [loadError, setLoadError] = useState<string | null>(null)"));
  assert.ok(knowledgeBase.includes("role=\"alert\""));
  assert.ok(knowledgeBase.includes("onClick={() => void load()}>Tentar novamente</Button>"));
});
