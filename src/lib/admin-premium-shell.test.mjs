import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layout = readFileSync(new URL("../routes/admin.tsx", import.meta.url), "utf8");
const sidebar = readFileSync(new URL("../components/admin/AdminSidebar.tsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../admin/admin-premium.css", import.meta.url), "utf8");

test("administrative shell applies one premium visual foundation", () => {
  assert.match(layout, /admin-shell/);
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
});

test("RUBI premium shell uses blue/cyan accents and avoids continuous motion", () => {
  assert.match(styles, /--admin-blue/);
  assert.match(styles, /--admin-cyan/);
  assert.doesNotMatch(styles, /animation:\s*[^;]*infinite/i);
  assert.doesNotMatch(styles, /pink|rose/i);
});
