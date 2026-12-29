import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../admin/modules/HomeModulesConfig.tsx", import.meta.url), "utf8");
const route = readFileSync(new URL("../routes/admin/modules.tsx", import.meta.url), "utf8");
const sidebar = readFileSync(new URL("../components/admin/AdminSidebar.tsx", import.meta.url), "utf8");
const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");

test("Home modules administration preserves canonical enable and reorder operations", () => {
  assert.ok(component.includes("setHomeModuleEnabled"));
  assert.ok(component.includes("reorderHomeModules"));
  assert.ok(component.includes("expectedIds"));
  assert.ok(component.includes("Módulos da Home"));
});

test("Home modules expose a structural preview of enabled modules without invented content", () => {
  assert.ok(component.includes("Prévia estrutural da Home"));
  assert.ok(component.includes("modules.filter((module) => module.is_enabled)"));
  assert.ok(component.includes("não cria conteúdo, métricas ou produtos fictícios"));
  assert.ok(route.includes("HomeModulesConfig"));
  assert.ok(route.includes("BadgeConfig"));
  assert.ok(route.includes('createFileRoute("/admin/modules")'));
  assert.ok(sidebar.includes("/admin/modules"));
  assert.ok(!sidebar.includes("/admin/home-modules"));
  assert.ok(!route.includes("admin/home-modules"));
});

test("Home modules changes expose audited history for activation and ordering", () => {
  assert.ok(component.includes('entityTypes={["home_module"]}'));
  assert.ok(component.includes("Histórico dos módulos da Home"));
  assert.ok(history.includes("getAdminAuditLog"));
});

test("shared audit panel masks actor identifiers and summarizes safe before-after fields", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.ok(history.includes("maskAdminAuditActor"));
  assert.ok(history.includes("summarizeAdminAuditValue"));
  assert.ok(history.includes("Antes"));
  assert.ok(history.includes("Depois"));
});
