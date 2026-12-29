import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layout = readFileSync(new URL("../routes/admin.tsx", import.meta.url), "utf8");
const root = readFileSync(new URL("../routes/__root.tsx", import.meta.url), "utf8");
const sidebar = readFileSync(new URL("../components/admin/AdminSidebar.tsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../admin/admin-premium.css", import.meta.url), "utf8");
const campaigns = readFileSync(new URL("../routes/admin/campaigns.tsx", import.meta.url), "utf8");
const homologation = readFileSync(new URL("../routes/admin/consumer-homologation.tsx", import.meta.url), "utf8");
const videos = readFileSync(new URL("../routes/admin/videos.tsx", import.meta.url), "utf8");
const premiumStyles = styles.slice(styles.indexOf("/* RUBI Eagles — Administrative Premium 1 shell */"));

test("administrative shell applies one premium visual foundation", () => {
  assert.match(layout, /admin-shell/);
  assert.match(layout, /fixed inset-x-0 top-0 z-\[60\]/);
  assert.match(layout, /pointer-events-auto/);
  assert.match(layout, /aria-label="Abrir menu administrativo"/);
  assert.match(root, /const isAdminRoute = pathname === "\/admin" \|\| pathname\.startsWith\("\/admin\/"\)/);
  assert.match(root, /!isAdminRoute && <Navbar \/>/);
  assert.match(root, /!isAdminRoute && <Footer \/>/);
  assert.match(root, /!isAdminRoute && <BottomNav \/>/);
  assert.match(root, /!isAdminRoute && deferredChromeReady/);
  assert.match(layout, /admin-main/);
  assert.match(sidebar, /RUBI Eagles/);
  assert.match(sidebar, /Central administrativa/);
  assert.match(sidebar, /admin-sidebar hidden lg:block/);
});

test("premium navigation has accessible states and responsive surfaces", () => {
  assert.match(styles, /admin-sidebar-panel nav a:hover/);
  assert.match(styles, /admin-sidebar-panel nav a\.active/);
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /@media \(max-width: 1023px\)/);
  assert.match(styles, /@media \(max-width: 640px\)/);
  assert.match(styles, /prefers-reduced-motion/);
  const auditHistory = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  for (const field of ["term", "synonym", "item_key", "module_key", "badge_name", "role", "slug", "scheduled_for", "discount"]) assert.ok(auditHistory.includes(`"${field}"`));
});

test("RUBI premium shell uses blue/cyan accents and avoids continuous motion", () => {
  assert.match(premiumStyles, /--admin-blue/);
  assert.match(premiumStyles, /--admin-cyan/);
  assert.doesNotMatch(premiumStyles, /animation:\s*[^;]*infinite/i);
  assert.doesNotMatch(premiumStyles, /pink|rose/i);
});

test("administrative consumer-facing pages avoid the rejected pink accent palette", () => {
  assert.doesNotMatch(campaigns, /rose-|pink-|fuchsia-/i);
  assert.doesNotMatch(homologation, /rose-|pink-|fuchsia-/i);
  assert.doesNotMatch(videos, /rose-|pink-|fuchsia-/i);
});
