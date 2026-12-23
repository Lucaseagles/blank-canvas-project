import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../components/support/SupportFloatingBubble.tsx", import.meta.url), "utf8");

test("WhatsApp handoff is persisted before navigating away", () => {
  const handler = component.match(/const handleWhatsApp = async \(\) => \{([\s\S]*?)\n  \};/)?.[1];
  assert.ok(handler, "WhatsApp handoff handler exists");
  assert.ok(handler.includes("await persistConversation(messages, true)"));
  assert.ok(handler.indexOf("await persistConversation(messages, true)") < handler.indexOf("window.location.assign(whatsappUrl)"));
  assert.match(handler, /catch \(error\)/);
});

test("WhatsApp handoff prevents duplicate attempts and exposes pending/error feedback", () => {
  assert.match(component, /if \(!whatsappNumber \|\| isHandoffPending\) return/);
  assert.match(component, /disabled=\{!whatsappNumber \|\| isHandoffPending\}/);
  assert.match(component, /Registrando seu encaminhamento/);
  assert.match(component, /role="alert"/);
  assert.match(component, /setIsHandoffPending\(false\)/);
});

test("support conversation writes surface Supabase errors instead of silently losing the handoff", () => {
  assert.match(component, /const \{ error \} = await \(supabase as any\)[\s\S]*?\.from\("support_conversations"\)[\s\S]*?\.update/);
  assert.match(component, /if \(error\) throw error/);
  assert.match(component, /const \{ data, error \} = await \(supabase as any\)[\s\S]*?\.from\("support_conversations"\)[\s\S]*?\.insert/);
});

test("anonymous users can still reach human support without implying that the chat history was saved", () => {
  assert.match(component, /if \(!user\) return false/);
  assert.match(component, /const persisted = await persistConversation\(messages, true\)/);
  assert.match(component, /Estou acessando sem login e meu histórico de conversa não foi salvo no RUBI/);
  assert.match(component, /const message = persisted/);
});

test("support conversation persistence serializes the first insert and subsequent updates", () => {
  assert.match(component, /const conversationIdRef = React\.useRef<string \| null>\(null\)/);
  assert.match(component, /const persistenceQueueRef = React\.useRef<Promise<boolean>>\(Promise\.resolve\(true\)\)/);
  assert.match(component, /const task = persistenceQueueRef\.current\.then\(async \(\) =>/);
  assert.match(component, /const currentConversationId = conversationIdRef\.current/);
  assert.match(component, /conversationIdRef\.current = data\.id/);
  assert.match(component, /persistenceQueueRef\.current = task\.catch\(\(\) => false\)/);
  assert.doesNotMatch(component, /const \[conversationId, setConversationId\]/);
});

test("consumer support exposes configured FAQ shortcuts and routes them through the same safe send flow", () => {
  assert.match(component, /const handleSendMessage = async \(suggestedQuestion\?: string\)/);
  assert.match(component, /suggestedQuestion \?\? input/);
  assert.match(component, /aria-label="Perguntas frequentes"/);
  assert.match(component, /faqs\.slice\(0, 4\)\.map/);
  assert.match(component, /onClick=\{\(\) => void handleSendMessage\(faq\.question\)\}/);
  assert.match(component, /disabled=\{!input\.trim\(\) \|\| isTyping\}/);
});
