import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("consumer request guard bounds waits and clears its timer", () => {
  const guard = read("./consumer-request-guard.ts");
  assert.match(guard, /DEFAULT_CONSUMER_REQUEST_TIMEOUT_MS = 12_000/);
  assert.match(guard, /Promise\.race\(\[request, timeout\]\)/);
  assert.match(guard, /clearTimeout\(timeoutId\)/);
});

test("Feed has a public-session fallback and a finite personalized request", () => {
  const feed = read("../routes/feed.lazy.tsx");
  assert.match(feed, /withConsumerRequestTimeout\(fetchFeed/);
  assert.match(feed, /O Feed demorou para responder/);
  assert.match(feed, /authFallback/);
  assert.match(feed, /void load\(null\)/);
});

test("Home can continue as anonymous when session lookup stalls and bounds discovery", () => {
  const home = read("../routes/index.lazy.tsx");
  assert.match(home, /withConsumerRequestTimeout\(\s*supabase\.auth\.getSession\(\)/);
  assert.match(home, /withConsumerRequestTimeout\(getPersonalizedFeed/);
  assert.match(home, /As oportunidades demoraram para responder/);
  assert.match(home, /retry: false/);
});

test("Favorites distinguishes session failure from signed-out and bounds list retrieval", () => {
  const favorites = read("../routes/favorites.tsx");
  assert.match(favorites, /sessionError/);
  assert.match(favorites, /withConsumerRequestTimeout\(\s*supabase\.auth\.getSession\(\)/);
  assert.match(favorites, /withConsumerRequestTimeout\(\(async \(\) =>/);
  assert.match(favorites, /Seus favoritos demoraram para responder/);
  assert.match(favorites, /Não foi possível verificar sua conta/);
});

test("Profile never leaves a rejected or stalled identity lookup as an endless loading label", () => {
  const profile = read("../routes/profile.tsx");
  assert.match(profile, /withConsumerRequestTimeout\(\s*supabase\.auth\.getUser\(\)/);
  assert.match(profile, /authError/);
  assert.match(profile, /Não foi possível verificar sua sessão/);
  assert.match(profile, /Verificando sua conta/);
});

test("Product detail, RUBI Store, offers and recent interest have bounded loading states", () => {
  const product = read("../routes/product/$slug.tsx");
  const hubShop = read("../routes/hub-shop.tsx");
  const offers = read("../routes/offers.lazy.tsx");
  const hubProduct = read("../routes/hub-product.$productId.tsx");
  const trending = read("../routes/trending.tsx");
  assert.match(product, /withConsumerRequestTimeout\(\(async \(\) =>/);
  assert.match(product, /aria-label="Carregando produto"/);
  assert.match(hubShop, /withConsumerRequestTimeout\(load\(\)/);
  assert.match(hubShop, /aria-label="Carregando catálogo RUBI Store"/);
  assert.match(offers, /withConsumerRequestTimeout\(\(async \(\) =>/);
  assert.match(offers, /aria-label="Carregando ofertas"/);
  assert.match(hubProduct, /withConsumerRequestTimeout\(getProduct/);
  assert.match(hubProduct, /withConsumerRequestTimeout\(fetchProductVideos/);
  assert.match(trending, /withConsumerRequestTimeout\(\s*supabase\.auth\.getSession\(\)/);
  assert.match(trending, /Seu interesse recente demorou para responder/);
});

test("saved video library bounds auth, profile and list queries", () => {
  const savedVideos = read("../components/video/SavedVideosSection.tsx");
  assert.match(savedVideos, /withConsumerRequestTimeout\(\s*supabase\.auth\.getUser\(\)/);
  assert.match(savedVideos, /A verificação do perfil consumidor demorou/);
  assert.match(savedVideos, /Seus vídeos salvos demoraram/);
  assert.match(savedVideos, /Carregando vídeos salvos/);
  assert.match(savedVideos, /authError \? \(/);
});

test("InstantSearch bounds auth, categories, suggestions and both catalogs", () => {
  const search = read("../components/search/InstantSearch.tsx");
  assert.match(search, /withConsumerRequestTimeout\(\s*supabase\.auth\.getUser\(\)/);
  assert.match(search, /As categorias demoraram para responder/);
  assert.match(search, /As sugestões demoraram para responder/);
  assert.match(search, /A busca do Marketplace demorou para responder/);
  assert.match(search, /A busca da RUBI Store demorou para responder/);
  assert.match(search, /aria-label="Carregando resultados da busca"/);
});

test("Category detail bounds category, subcategory and breadcrumb requests", () => {
  const category = read("../routes/category/$slug.tsx");
  assert.match(category, /withConsumerRequestTimeout\(\(async/);
  assert.match(category, /As subcategorias demoraram para responder/);
  assert.match(category, /A navegação da categoria demorou para responder/);
  assert.match(category, /aria-label="Carregando categoria"/);
});

test("Deals page bounds the public offers query", () => {
  const deals = read("../routes/deals.lazy.tsx");
  assert.match(deals, /withConsumerRequestTimeout\(\(async \(\) =>/);
  assert.match(deals, /As ofertas do catálogo demoraram para responder/);
  assert.match(deals, /aria-label="Carregando ofertas do catálogo"/);
});

test("Categories directory, coupon wallet and bridge videos have bounded requests", () => {
  const categories = read("../categories/CategoriesPage.tsx");
  const coupons = read("../routes/my-coupons.tsx");
  const bridgeVideos = read("../routes/bridge-videos.tsx");
  const onboarding = read("../routes/onboarding.tsx");
  assert.match(categories, /withConsumerRequestTimeout\(getMainCategories\(\)/);
  assert.match(categories, /aria-label="Carregando categorias"/);
  assert.match(coupons, /withConsumerRequestTimeout\(/);
  assert.match(coupons, /Seus cupons demoraram para responder/);
  assert.match(coupons, /aria-label="Carregando seus cupons"/);
  assert.match(bridgeVideos, /withConsumerRequestTimeout\(\(async/);
  assert.match(bridgeVideos, /Os vídeos ponte demoraram para responder/);
  assert.match(bridgeVideos, /aria-label="Carregando vídeos ponte"/);
  assert.match(onboarding, /withConsumerRequestTimeout\(supabase\.auth\.getUser\(\)/);
  assert.match(onboarding, /withConsumerRequestTimeout\(supabase\.auth\.getSession\(\)/);
});

test("consumer authentication bounds session, login and profile lookup requests", () => {
  const auth = read("../routes/auth.tsx");
  assert.match(auth, /withConsumerRequestTimeout\(supabase\.auth\.getSession\(\)/);
  assert.match(auth, /supabase\.auth\.signInWithPassword\(\{ email, password \}\)/);
  assert.match(auth, /O acesso demorou para responder/);
  assert.match(auth, /supabase\.auth\.signInWithOAuth/);
  assert.match(auth, /A confirmação do seu perfil demorou para responder/);
  assert.match(auth, /aria-busy=\{isLoading\}/);
});

test("Bundle, smart collection, referral and creator directory have bounded loading and recoverable errors", () => {
  const bundle = read("../routes/bundle/$slug.tsx");
  const collection = read("../routes/collections/$slug.tsx");
  const referral = read("../routes/r/$code.tsx");
  const creators = read("../routes/creators.tsx");
  for (const route of [bundle, collection, referral, creators]) {
    assert.match(route, /withConsumerRequestTimeout/);
    assert.match(route, /retry:\s*false/);
  }
  assert.match(bundle, /Não foi possível carregar este combo/);
  assert.match(bundle, /Este combo ainda não possui produtos disponíveis/);
  assert.match(bundle, /Tentar novamente/);
  assert.match(collection, /Não foi possível carregar esta coleção/);
  assert.match(collection, /Esta coleção ainda não possui produtos publicados/);
  assert.match(referral, /Não foi possível verificar esta indicação/);
  assert.match(referral, /Indicação indisponível/);
  assert.match(referral, /query\.refetch/);
  assert.match(referral, /A consulta não foi concluída/);
  assert.match(creators, /Não foi possível carregar os perfis agora/);
  assert.match(creators, /directory\.refetch/);
});
