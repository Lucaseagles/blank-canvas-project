import test from "node:test";
import assert from "node:assert/strict";
import { createIdentityRequestGuard } from "./rubi-identity-request-guard.ts";

test("a newer identity invalidates an older permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  const accountB = guard.begin();
  assert.equal(accountA(), false);
  assert.equal(accountB(), true);
});

test("logout invalidates an in-flight identity permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  guard.begin();
  assert.equal(accountA(), false);
});

test("unmount invalidates every pending permission response", () => {
  const guard = createIdentityRequestGuard();
  const accountA = guard.begin();
  guard.dispose();
  assert.equal(accountA(), false);
});

test("a newer request for the same identity also supersedes an older request", () => {
  const guard = createIdentityRequestGuard();
  const firstRefresh = guard.begin();
  const secondRefresh = guard.begin();
  assert.equal(firstRefresh(), false);
  assert.equal(secondRefresh(), true);
});

import { readFileSync } from "node:fs";

test("canonical Navbar protects identity-bound permissions and exposes consumer destinations", () => {
  const navbar = readFileSync(new URL("../components/layout/Navbar.tsx", import.meta.url), "utf8");
  assert.match(navbar, /createIdentityRequestGuard/);
  assert.match(navbar, /<Link to="\\/comprar"/);
  assert.match(navbar, /currentUserIdRef\.current !== nextUserId/);
  assert.match(navbar, /authEventSeen/);
  assert.match(navbar, /Promise\.all\(\[getNotifsFn\(\), getFavsFn/);
  for (const destination of ['"/hub-shop"', '"/history"', '"/search"']) assert.ok(navbar.includes(destination));
  assert.match(navbar, /label: "Meu perfil"/);
  assert.match(navbar, /to: "\/trending", label: "Seu interesse", icon: Heart/);
  for (const label of ["Comprar", "Feed", "Achadinhos", "RUBI Store", "Buscar", "Categorias", "Ofertas", "Seu interesse", "Vídeos", "Histórico", "Meus Cupons", "Meu perfil"]) assert.ok(navbar.includes(`label: "${label}"`), `missing consumer navigation item: ${label}`);
  assert.match(navbar, /label: `Alertas\$\{/);
  assert.match(navbar, /label: `Favoritos\$\{/);
  assert.doesNotMatch(navbar, /label: "Em Alta"/);
  assert.equal((navbar.match(/placeholder="Buscar produtos e ofertas\.\.\."/g) || []).length, 2);
  assert.doesNotMatch(navbar, /placeholder="[^"]*marcas/i);
  assert.doesNotMatch(navbar, /Perfil Neural|Operador|Desconectar/);
});


test("every destination exposed by the canonical consumer Navbar has a matching route definition", () => {
  const destinations = {
    "/comprar": "comprar.tsx",
    "/feed": "feed.tsx",
    "/products": "products.tsx",
    "/hub-shop": "hub-shop.tsx",
    "/search": "search.tsx",
    "/categories": "categories.tsx",
    "/deals": "deals.tsx",
    "/trending": "trending.tsx",
    "/videos": "videos.tsx",
    "/alerts": "alerts.tsx",
    "/favorites": "favorites.tsx",
    "/history": "history.tsx",
    "/my-coupons": "my-coupons.tsx",
    "/profile": "profile.tsx",
  };
  for (const [route, file] of Object.entries(destinations)) {
    const source = readFileSync(new URL(`../routes/${file}`, import.meta.url), "utf8");
    assert.ok(source.includes(`createFileRoute("${route}")`) || source.includes(`createFileRoute('${route}')`), `missing route definition for ${route}`);
  }
});


test("consumer Comprar entry reuses the existing Home implementation without duplicating its page", () => {
  const home = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
  const comprar = readFileSync(new URL("../routes/comprar.tsx", import.meta.url), "utf8");
  assert.match(home, /export function ConsumerHome\(\)/);
  assert.match(comprar, /import \{ ConsumerHome \} from "\.\/index"/);
  assert.match(comprar, /createFileRoute\("\/comprar"\)/);
});
