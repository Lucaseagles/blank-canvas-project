import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../components/support/SupportFloatingBubble.tsx", import.meta.url), "utf8");

test("WhatsApp handoff is persisted before navigating away", () => {
  const handler = component.match(/const handleWhatsApp = async \(\) => \{([\s\S]*?)\n  \};/)?.[1];
  assert.ok(handler, "WhatsApp handoff handler exists");
  assert.match(handler, /await persistConversation\(messages, true, operationContext\.userId\)/);
  assert.ok(handler.indexOf("await persistConversation(messages, true, operationContext.userId)") < handler.indexOf("window.location.assign(whatsappUrl)"));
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
  assert.match(component, /const \{ data, error \} = await \(supabase as any\)[\s\S]*?\.from\("support_conversations"\)[\s\S]*?\.update/);
  assert.match(component, /\.eq\("id", conversationId\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.select\("id"\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(component, /if \(error\) throw error/);
  assert.match(component, /if \(!data\?\.id\) throw new Error\("Support conversation was not updated or access was denied"\)/);
  assert.match(component, /const \{ data, error \} = await \(supabase as any\)[\s\S]*?\.from\("support_conversations"\)[\s\S]*?\.insert/);
});

test("anonymous users can still reach human support without implying that the chat history was saved", () => {
  assert.match(component, /getUser: async \(\) => \{/);
  assert.match(component, /return user \? \{ id: user\.id \} : null/);
  assert.match(component, /const persisted = await persistConversation\(messages, true, operationContext\.userId\)/);
  assert.match(component, /const message = persisted/);
  assert.match(component, /Estou acessando sem login e meu histórico de conversa não foi salvo no RUBI/);
});

test("support component delegates conversation writes to the serialized persistence helper", () => {
  assert.match(component, /createSupportConversationPersister/);
  assert.match(component, /conversationPersister\.persist\(nextMessages, handoff, expectedUserId\)/);
  assert.match(component, /\.eq\("user_id", userId\)/);
  assert.match(component, /whatsapp_handoff: handoff/);
});

test("consumer support exposes configured FAQ shortcuts and routes them through the same safe send flow", () => {
  assert.match(component, /const handleSendMessage = async \(suggestedQuestion\?: string\)/);
  assert.match(component, /suggestedQuestion \?\? input/);
  assert.match(component, /aria-label="Perguntas frequentes"/);
  assert.match(component, /faqs\.slice\(0, 4\)\.map/);
  assert.match(component, /onClick=\{\(\) => void handleSendMessage\(faq\.question\)\}/);
  assert.match(component, /disabled=\{!input\.trim\(\) \|\| isTyping\}/);
});

test("consumer support loads active FAQ and WhatsApp configuration from Supabase", () => {
  assert.match(component, /from\("support_faq"\)[\s\S]*?\.eq\("is_active", true\)[\s\S]*?\.order\("priority", \{ ascending: false \}\)/);
  assert.match(component, /from\("whatsapp_config"\)[\s\S]*?\.eq\("is_active", true\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(component, /VITE_SUPPORT_WHATSAPP_NUMBER/);
  assert.match(component, /let cancelled = false/);
  assert.match(component, /if \(cancelled\) return/);
});

test("consumer support keeps the newest message visible as the conversation changes", () => {
  assert.match(component, /messagesEndRef\.current\?\.scrollIntoView\(\{ behavior: "smooth" \}\)/);
  assert.match(component, /\}, \[messages, isTyping\]\)/);
});


test("authenticated consumer support resumes the latest unresolved conversation after reload", () => {
  const helper = readFileSync(new URL("./support-conversation-persistence.ts", import.meta.url), "utf8");
  assert.match(component, /loadLatest: async \(userId\) =>/);
  assert.match(component, /\.eq\("user_id", userId\)/);
  assert.match(component, /\.eq\("resolved", false\)/);
  assert.match(component, /\.order\("updated_at", \{ ascending: false \}\)/);
  assert.match(component, /conversationPersister\.resume\(\)/);
  assert.match(component, /setMessages\(savedMessages\)/);
  assert.match(helper, /const resume = \(\): Promise<SupportConversationMessage\[\] \| null>/);
  assert.match(helper, /conversationId = existing\.id/);
  assert.match(helper, /queue = task\.catch\(\(\) => undefined\)/);
});

test("support resume remains owner-scoped and anonymous sessions are not falsely restored", () => {
  const helper = readFileSync(new URL("./support-conversation-persistence.ts", import.meta.url), "utf8");
  assert.match(helper, /const user = await dependencies\.getUser\(\)/);
  assert.match(helper, /if \(!user\) \{\s*conversationId = null;\s*conversationOwnerId = null;\s*return null;/);
  assert.match(component, /\.eq\("user_id", userId\)/);
  assert.match(component, /return user \? \{ id: user\.id \} : null/);
});


test("support configuration failures keep safe FAQ defaults and isolate FAQ from WhatsApp fallback", () => {
  assert.ok(component.includes("Promise.allSettled(["));
  assert.ok(component.includes('faqResult.status === "fulfilled" && !faqResult.value.error'));
  assert.ok(component.includes('configResult.status === "fulfilled" && !configResult.value.error'));
  assert.ok(component.includes("keeping built-in FAQ"));
  assert.ok(component.includes("using environment fallback"));
  assert.ok(component.includes("FALLBACK_FAQS"));
});

test("WhatsApp phone normalization strips every non-digit character", () => {
  assert.equal(" +55 (81) 99573-4813 ".replace(/\D/g, ""), "5581995734813");
  assert.ok(component.includes(String.raw`String(number).replace(/\D/g, "")`));
});


test("FAQ and WhatsApp configuration failures are isolated so one successful source is preserved", () => {
  assert.match(component, /Promise\.allSettled\(\[/);
  assert.match(component, /faqResult\.status === "fulfilled" && !faqResult\.value\.error/);
  assert.match(component, /configResult\.status === "fulfilled" && !configResult\.value\.error/);
  assert.match(component, /keeping built-in FAQ/);
  assert.match(component, /using environment fallback/);
});


test("WhatsApp handoff discards a completion after the initiating account changes", () => {
  const handler = component.match(/const handleWhatsApp = async \(\) => \{([\s\S]*?)\n  \};/)?.[1];
  assert.ok(handler);
  assert.match(handler, /const operationContext = \{ \.\.\.authContextRef\.current \}/);
  assert.match(handler, /operationContext\.generation !== authContextRef\.current\.generation/);
  assert.match(handler, /operationContext\.userId !== authContextRef\.current\.userId/);
});
