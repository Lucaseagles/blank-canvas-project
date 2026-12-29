import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createIdentityRequestGuard } from "./rubi-identity-request-guard.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a newer identity request invalidates an older permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  const accountB = guard.begin();
  assert.equal(accountA(), false);
  assert.equal(accountB(), true);
});

test("logout and unmount invalidate pending permission responses", () => {
  const guard = createIdentityRequestGuard();
  const pending = guard.begin();
  guard.begin();
  assert.equal(pending(), false);
  const afterLogout = guard.begin();
  guard.dispose();
  assert.equal(afterLogout(), false);
});

test("Navbar applies Owner permission only for the current authenticated identity", () => {
  const navbar = read("../components/layout/Navbar.tsx");
  assert.match(navbar, /createIdentityRequestGuard/);
  assert.match(navbar, /currentUserIdRef\.current !== nextUserId/);
  assert.match(navbar, /authEventSeen/);
  assert.match(navbar, /identityGuard\.dispose\(\)/);
  assert.match(navbar, /Promise\.all\(\[/);
  assert.match(navbar, /currentUserIdRef\.current !== userId/);
  assert.match(navbar, /expectedUserId: userId/);
});

test("consumer Navbar exposes canonical destinations with consumer-facing language", () => {
  const navbar = read("../components/layout/Navbar.tsx");
  for (const destination of ["/comprar", "/feed", "/products", "/hub-shop", "/search", "/categories", "/deals", "/trending", "/videos", "/alerts", "/favorites", "/history", "/my-coupons", "/profile"]) {
    assert.ok(navbar.includes(destination), `missing consumer destination: ${destination}`);
  }
  for (const label of ["Comprar", "Feed", "Achadinhos", "RUBI Store", "Buscar", "Categorias", "Ofertas", "Seu interesse", "Vídeos", "Histórico", "Meus Cupons", "Meu perfil"]) {
    assert.ok(navbar.includes(`label: "${label}"`), `missing consumer label: ${label}`);
  }
  assert.doesNotMatch(navbar, /Operador|Perfil Neural|Desconectar/);
});

test("Comprar route reuses the canonical Home component without duplicating the page", () => {
  const home = read("../routes/index.lazy.tsx");
  const comprar = read("../routes/comprar.tsx");
  assert.match(home, /export function ConsumerHome\(\)/);
  assert.match(comprar, /import \{ ConsumerHome \} from "\.\/index\.lazy"/);
  assert.match(comprar, /createFileRoute\("\/comprar"\)/);
});
