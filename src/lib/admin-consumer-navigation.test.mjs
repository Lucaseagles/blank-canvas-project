import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261229160000_admin_consumer_navigation_management.sql", import.meta.url), "utf8");
const reorderMigration = readFileSync(new URL("../../supabase/migrations/20261229160100_admin_consumer_navigation_reorder.sql", import.meta.url), "utf8");
const navbar = readFileSync(new URL("../components/layout/Navbar.tsx", import.meta.url), "utf8");
const page = readFileSync(new URL("../routes/admin/navigation.tsx", import.meta.url), "utf8");
const sidebar = readFileSync(new URL("../components/admin/AdminSidebar.tsx", import.meta.url), "utf8");

test("consumer menu uses one allowlisted, RLS-protected source", () => {
  assert.match(migration, /consumer_navigation_href_allowlist/i);
  assert.match(migration, /alter table public\.consumer_navigation_items enable row level security/i);
  assert.match(migration, /using \(is_enabled\)/i);
  assert.match(migration, /grant select on table public\.consumer_navigation_items to anon, authenticated/i);
  assert.match(migration, /revoke all privileges on table public\.consumer_navigation_items from public, anon, authenticated/i);
});

test("consumer Navbar renders database-managed menu and quick actions with a safe fallback", () => {
  assert.match(navbar, /getPublicConsumerNavigation/);
  assert.match(navbar, /navigationQuery\.data \?\? DEFAULT_NAVIGATION/);
  assert.match(navbar, /quickNavigation = navigation\.filter/);
  assert.match(navbar, /to=\{item\.href as any\}/);
  assert.match(navbar, /item\.show_in_quick_actions/);
});

test("admin manager edits labels, icons, visibility, order and shortcut placement with audit", () => {
  for (const feature of ["Rótulo", "Ícone", "Exibir no menu", "Atalho do cabeçalho", "Prévia do menu", "Histórico da navegação", "updated_at"]) {
    assert.ok(page.includes(feature), `missing navigation management feature: ${feature}`);
  }
  assert.match(page, /updateAdminConsumerNavigation/);
  assert.match(page, /reorderAdminConsumerNavigation/);
  assert.ok(page.includes("Salvar ordem"));
  assert.match(reorderMigration, /rubi_reorder_consumer_navigation_audited/i);
  assert.match(reorderMigration, /for update of nav/i);
  assert.match(reorderMigration, /RUBI_CONSUMER_NAVIGATION_REORDERED/i);
  assert.match(reorderMigration, /revoke all on function[\\s\\S]*from public, anon, authenticated/i);
  assert.match(sidebar, /\\/admin\\/navigation/);
});

test("navigation seed preserves the canonical route inventory", () => {
  assert.match(migration, /Consumer navigation seed must contain all 14 canonical destinations/i);
  assert.match(migration, /from public, anon, authenticated/i);
  assert.match(migration, /grant execute on function public\.rubi_update_consumer_navigation_item_audited[\s\S]*?to service_role/i);
});

test("navigation history masks authors and exposes safe before-after summaries", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.match(history, /maskAdminAuditActor/);
  assert.match(history, /summarizeAdminAuditValue/);
  assert.doesNotMatch(page, /actor_email|actor_user_id/);
});
