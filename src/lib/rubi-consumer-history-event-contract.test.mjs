import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

 test("consumer history includes both uppercase product-detail and lowercase video-feed events", () => {
  for (const path of ["../routes/history.tsx", "../components/product/ContinueBrowsing.tsx"]) {
    const source = read(path);
    assert.match(source, /PRODUCT_VIEW/);
    assert.match(source, /VIDEO_START/);
    assert.match(source, /VIDEO_PROGRESS/);
    assert.match(source, /video_start/);
    assert.match(source, /video_complete/);
  }
});


test("video history cards resume the exact video in the vertical video feed", () => {
  const source = read("../routes/history.tsx");
  assert.match(source, /<Link to="\/videos" hash=\{item\.videoId\}/);
  assert.match(source, /videoIdFromMetadata/);
  assert.match(source, /VIDEO_PROGRESS/);
});


test("video feed resolves deep links from history, saved videos and shared hashes", () => {
  const source = read("../routes/videos.tsx");
  assert.match(source, /window\.location\.hash\.slice\(1\)/);
  assert.match(source, /document\.getElementById\(targetId\)/);
  assert.match(source, /target\.scrollIntoView/);
});


test("continue browsing video cards open the same clip and keep history removal separate", () => {
  const source = read("../components/product/ContinueBrowsing.tsx");
  assert.match(source, /<Link to="\/videos" hash=\{item\.videoId\}/);
  assert.match(source, /Retomar vídeo/);
  assert.match(source, /onClick=\{\(\) => void hide\(item\)\}/);
});

test("consumer history cache is scoped to the authenticated user and clears on session changes", () => {
  const source = read("../routes/history.tsx");
  assert.match(source, /queryKey: \['analytics-history', userId\]/);
  assert.match(source, /enabled: authReady && !!userId/);
  assert.match(source, /onAuthStateChange/);
  assert.match(source, /removeQueries\(\{ queryKey: \['analytics-history'\] \}\)/);
  assert.match(source, /auth\.user\.id !== expectedUserId/);
  assert.match(source, /auth\.user\.id !== userId/);
});

 
test("product reviews do not claim verification without a verifiable source contract", () => {
  const source = read("../components/product/ProductReviews.tsx");
  assert.match(source, /Nota e quantidade de avaliações informadas pelo marketplace/);
  assert.doesNotMatch(source, />Verificado</);
  assert.doesNotMatch(source, /Média baseada em dados reais do marketplace/);
});


test("Marketplace favorite toggle fails closed on lookup error and verifies removal", () => {
  const engagement = readFileSync(new URL("./engagement.functions.ts", import.meta.url), "utf8");
  const toggle = engagement.slice(engagement.indexOf("export const toggleFavorite"), engagement.indexOf("export const toggleHubFavorite"));
  assert.match(toggle, /data: existing, error: lookupError/);
  assert.match(toggle, /if \(lookupError\) throw lookupError/);
  assert.match(toggle, /\.delete\(\)[\s\S]*?\.select\("id"\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(toggle, /if \(!deleted\) throw new Error/);
});


test("consumer alerts use customer-facing language and avoid unsupported real-time claims", () => {
  const alerts = readFileSync(new URL("../routes/alerts.tsx", import.meta.url), "utf8");
  assert.match(alerts, /Entre na sua conta para acompanhar seus alertas de preço e notificações/);
  assert.match(alerts, /Acompanhe seus alertas/);
  assert.match(alerts, /Entrar ou criar conta/);
  assert.doesNotMatch(alerts, /perfil de operador|Sinal Negado|Iniciar Sincronização/);
  assert.match(alerts, /Acompanhe os alertas de preço que você configurou e as notificações da sua conta/);
  assert.doesNotMatch(alerts, /Rastreamento em tempo real|MONITOR DE PREÇO ATIVO|vigilância em tempo real|Vigilância Automática/);
  assert.match(alerts, /Alerta de preço excluído/);
  assert.doesNotMatch(alerts, /Monitor de preço desativado/);
  assert.match(alerts, /Alertas cadastrados/);
  assert.match(alerts, /alert\.triggered_at \? \(/);
  assert.match(alerts, /alert\.is_active \? \(/);
  assert.match(alerts, /Alerta disparado/);
  assert.match(alerts, />\s*Ativo\s*</);
  assert.match(alerts, />\s*Inativo\s*</);
  assert.match(alerts, /Você pode cadastrar um alerta de preço na página de um produto Marketplace/);
  assert.match(alerts, /aria-label="Excluir alerta de preço"/);
  assert.match(alerts, /Marcar como lida/);
});


test("global route errors are localized and do not expose raw internal exception messages", () => {
  const root = readFileSync(new URL("../routes/__root.tsx", import.meta.url), "utf8");
  const error = readFileSync(new URL("../components/ui/PremiumError.tsx", import.meta.url), "utf8");
  assert.match(root, /title="Algo deu errado"/);
  assert.match(root, /Ocorreu um problema inesperado ao abrir esta página/);
  assert.doesNotMatch(root, /message=\{error instanceof Error \? error\.message/);
  assert.match(root, /title="Página não encontrada"/);
  assert.match(root, /Não encontramos esta página/);
  assert.match(error, /Tentar novamente/);
  assert.match(error, /Voltar ao início/);
  assert.doesNotMatch(error, /System Anomaly|Recalibrate|Return to Base|Sentinel Active/);
});

 
test("price alert trigger compares OLD and NEW product prices instead of OLD on a history INSERT", () => {
  const migration = readFileSync(new URL("../../supabase/migrations/20261223194500_rubi_price_alert_product_update_trigger.sql", import.meta.url), "utf8");
  assert.match(migration, /DROP TRIGGER IF EXISTS on_price_drop ON public\.price_history/);
  assert.match(migration, /NEW\.current_price < OLD\.current_price/);
  assert.match(migration, /AFTER UPDATE OF current_price ON public\.products/);
  assert.match(migration, /NEW\.current_price <= pa\.target_price/);
  assert.match(migration, /INSERT INTO public\.notifications/);
  assert.match(migration, /SET triggered_at = now\(\),\s*is_active = false/);
  assert.doesNotMatch(migration, /NEW\.price < OLD\.price/);
});

 
test("consumer price alert notification type uses the price-drop visual treatment", () => {
  const alerts = readFileSync(new URL("../routes/alerts.tsx", import.meta.url), "utf8");
  assert.match(alerts, /notif\.type === 'price_drop' \|\| notif\.type === 'price_alert'/);
});

 
test("price alert repair preserves the existing price history writer and uses product price updates", () => {
  const historyMigration = readFileSync(new URL("../../supabase/migrations/20260820232333_6baef9b7-155b-4b1f-91d8-69c50597c369.sql", import.meta.url), "utf8");
  const alertMigration = readFileSync(new URL("../../supabase/migrations/20261223194500_rubi_price_alert_product_update_trigger.sql", import.meta.url), "utf8");
  assert.match(historyMigration, /CREATE OR REPLACE FUNCTION record_price_history\(\)/);
  assert.match(historyMigration, /AFTER INSERT OR UPDATE ON public\.products/);
  assert.match(historyMigration, /INSERT INTO public\.price_history \(product_id, price\)/);
  assert.match(alertMigration, /DROP TRIGGER IF EXISTS on_price_drop ON public\.price_history/);
  assert.match(alertMigration, /CREATE TRIGGER on_product_price_drop/);
  assert.match(alertMigration, /AFTER UPDATE OF current_price ON public\.products/);
  assert.doesNotMatch(alertMigration, /CREATE TABLE/i);
});


test("ContinueBrowsing cache and hide actions stay scoped to the current authenticated identity", () => {
  const source = read("../components/product/ContinueBrowsing.tsx");
  assert.match(source, /queryKey: \['recently-viewed', userId, limit\]/);
  assert.match(source, /enabled: authReady && !!userId/);
  assert.match(source, /onAuthStateChange/);
  assert.match(source, /authEventSeen/);
  assert.match(source, /getRecent\(userId!, limit\)/);
  assert.match(source, /auth\.user\.id !== expectedUserId/);
  assert.match(source, /\.eq\('user_id', expectedUserId\)/);
  assert.match(source, /auth\.user\.id !== userId/);
  assert.match(source, /removeQueries\(\{ queryKey: \['recently-viewed', previousUserId\] \}\)/);
  assert.match(source, /invalidateQueries\(\{ queryKey: \['recently-viewed', userId\] \}\)/);
  assert.doesNotMatch(source, /queryKey: \['recently-viewed', limit\]/);
});

test("ContinueBrowsing discards delayed history reads after the authenticated identity changes", () => {
  const source = read("../components/product/ContinueBrowsing.tsx");
  assert.match(source, /async function isCurrentHistoryUser\(expectedUserId: string\)/);
  assert.match(source, /supabase\.auth\.getSession\(\)/);
  assert.match(source, /if \(!\(await isCurrentHistoryUser\(expectedUserId\)\)\) return \[\]/);
  assert.match(source, /if \(!error && await isCurrentHistoryUser\(userId\)\)/);
  assert.match(source, /never refresh a stale[\s\S]*?query after an account switch/);
});


test("RUBI Store favorite removal verifies the row was deleted under the authenticated owner", () => {
  const engagement = readFileSync(new URL("./engagement.functions.ts", import.meta.url), "utf8");
  const toggle = engagement.slice(engagement.indexOf("export const toggleHubFavorite"), engagement.indexOf("export const removeHubFavorite"));
  assert.match(toggle, /\.delete\(\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.select\("id"\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(toggle, /if \(!deleted\) throw new Error\("Favorite not found or access denied\."\)/);
});

test("RUBI Store favorites can be removed directly from the consumer favorites list", () => {
  const favorites = readFileSync(new URL("../routes/favorites.tsx", import.meta.url), "utf8");
  const engagement = readFileSync(new URL("./engagement.functions.ts", import.meta.url), "utf8");
  assert.match(favorites, /removeHubFavorite/);
  assert.doesNotMatch(favorites, /toggleHubFavorite/);
  assert.match(favorites, /removeHubFavoriteFn\(\{ data: \{ hubProductId, expectedUserId: initiatingUserId \} \}\)/);
  assert.match(favorites, /Remover dos favoritos/);
  assert.match(favorites, /const refreshResult = await refetch\(\)/);
  assert.match(favorites, /refreshResult\.isError/);
  assert.match(favorites, /Favorito removido, mas não foi possível atualizar a lista/);
  assert.match(favorites, /Não foi possível remover este favorito/);
  assert.match(favorites, /disabled=\{removingHubId !== null\}/);
  assert.match(favorites, /aria-busy=\{removingHubId === product\.id\}/);
  assert.match(favorites, /removeError && <p role="alert"/);
  const remove = engagement.slice(engagement.indexOf("export const removeHubFavorite"), engagement.indexOf("export const getFavorites"));
  assert.match(remove, /requireSupabaseAuth/);
  assert.match(remove, /userId !== expectedUserId/);
  assert.match(remove, /\.eq\("user_id", userId\)/);
  assert.match(remove, /\.eq\("hub_product_id", hubProductId\)/);
  assert.match(remove, /\.delete\(\)[\s\S]*?\.select\("id"\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(remove, /if \(!deleted\) throw new Error\("Favorite not found or access denied\."\)/);
});

test("featured offers use the existing products catalog media and discount columns", () => {
  const source = readFileSync(new URL("../routes/offers.lazy.tsx", import.meta.url), "utf8");
  assert.match(source, /discount, images, marketplace_id/);
  assert.match(source, /p\.images\?\.\[0\]/);
  assert.match(source, /p\.marketplaces\?\.name/);
  assert.doesNotMatch(source, /discount_percentage|image_url/);
});

test("Marketplace favorites remain readable when the connected schema lacks RUBI Store favorite columns", () => {
  const engagement = readFileSync(new URL("./engagement.functions.ts", import.meta.url), "utf8");
  const favorites = engagement.slice(engagement.indexOf("export const getFavorites"));
  assert.match(favorites, /isMissingHubProductFavoriteColumn/);
  assert.match(favorites, /select\("product_id,products\(\*, marketplaces\(name\)\)"\)/);
  assert.match(favorites, /Older connected schemas can still serve Marketplace favorites/);
  assert.match(favorites, /\.eq\("user_id", userId\)/);
  assert.match(favorites, /if \(favoritesResult\.error\) throw favoritesResult\.error/);
});

test("featured offers do not expose raw database error messages to consumers", () => {
  const source = readFileSync(new URL("../routes/offers.lazy.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /error instanceof Error \? error\.message/);
  assert.match(source, /Tente novamente em instantes/);
});

test("personal history and RUBI Store favorites keep their existing scoped migrations", () => {
  const analyticsMigration = readFileSync(new URL("../../supabase/migrations/20261126020000_rubi_analytics_events_owner_scoped_read_and_least_privilege.sql", import.meta.url), "utf8");
  const favoritesMigration = readFileSync(new URL("../../supabase/migrations/20261221131500_rubi_hub_favorites_support.sql", import.meta.url), "utf8");
  const savedVideosMigration = readFileSync(new URL("../../supabase/migrations/20261221140000_rubi_consumer_saved_videos.sql", import.meta.url), "utf8");
  assert.match(analyticsMigration, /CREATE POLICY "Users can view their own events"[\s\S]*?USING \(auth\.uid\(\) = user_id\)/);
  assert.match(analyticsMigration, /GRANT SELECT, INSERT ON TABLE public\.analytics_events TO authenticated/);
  assert.match(favoritesMigration, /ADD COLUMN IF NOT EXISTS hub_product_id uuid/);
  assert.match(favoritesMigration, /favorites_exactly_one_catalog_target/);
  assert.match(savedVideosMigration, /CREATE TABLE IF NOT EXISTS public\.rubi_saved_videos/);
  assert.match(savedVideosMigration, /user_id = \(SELECT auth\.uid\(\)\)/);
});


test("RUBI Store favorite state follows the current auth session and never leaks a prior account's state", () => {
  const source = read("../routes/hub-product.$productId.tsx");
  assert.match(source, /supabase\.auth\.onAuthStateChange/);
  assert.match(source, /favoriteGeneration = useRef\(0\)/);
  assert.match(source, /favoriteUserId = useRef<string \| null>\(null\)/);
  assert.match(source, /generation !== favoriteGeneration\.current/);
  assert.match(source, /auth\.user\.id !== favoriteUserId\.current/);
  assert.match(source, /setIsFavorited\(false\)/);
  assert.match(source, /favoriteUnavailable/);
  assert.match(source, /invalidateQueries\(\{ queryKey: \["favorites", auth\.user\.id\] \}\)/);
  assert.match(source, /Favoritos da RUBI Store aguardam a atualização do banco de dados/);
});


test("favorites page guards initial session races and never caches one account under another account key", () => {
  const source = read("../routes/favorites.tsx");
  assert.match(source, /authEventSeen/);
  assert.match(source, /if \(mounted && !authEventSeen\)/);
  assert.match(source, /removeQueries\(\{ queryKey: \["favorites", previousUserId\] \}\)/);
  assert.match(source, /auth\.user\.id !== userId\) return \[\]/);
  assert.match(source, /auth\.user\.id !== initiatingUserId/);
  assert.match(source, /currentUserIdRef\.current === initiatingUserId/);
});


test("Marketplace favorite server mutations are bound to the initiating authenticated user", () => {
  const engagement = read("./engagement.functions.ts");
  const marketplaceToggle = engagement.slice(engagement.indexOf("export const toggleFavorite"), engagement.indexOf("export const toggleHubFavorite"));
  const hubToggle = engagement.slice(engagement.indexOf("export const toggleHubFavorite"), engagement.indexOf("export const removeHubFavorite"));
  const hubRemove = engagement.slice(engagement.indexOf("export const removeHubFavorite"), engagement.indexOf("function isMissingHubProductFavoriteColumn"));
  assert.match(marketplaceToggle, /expectedUserId/);
  assert.match(marketplaceToggle, /userId !== expectedUserId/);
  assert.match(hubToggle, /expectedUserId/);
  assert.match(hubToggle, /userId !== expectedUserId/);
  assert.match(hubRemove, /expectedUserId/);
  assert.match(hubRemove, /userId !== expectedUserId/);
  const favoritesRead = engagement.slice(engagement.indexOf("export const getFavorites"));
  assert.match(favoritesRead, /expectedUserId/);
  assert.match(favoritesRead, /userId !== expectedUserId/);
  const favoritesPage = read("../routes/favorites.tsx");
  const navbar = read("../components/layout/Navbar.tsx");
  assert.match(favoritesPage, /expectedUserId: userId/);
  assert.match(navbar, /expectedUserId: userId/);
  assert.match(navbar, /data\.session\.user\.id !== userId/);
  const hook = read("../hooks/useEngagement.tsx");
  assert.match(hook, /expectedUserId: userId/);
  assert.match(hook, /mutationGeneration/);
  assert.match(hook, /let initialized = false/);
  assert.match(hook, /generation !== mutationGeneration.current/);
});

test("Marketplace card and detail favorite state refresh safely when the account changes", () => {
  const card = read("../components/product/ProductCard.tsx");
  const detail = read("../routes/product/$slug.tsx");
  assert.match(card, /authEventSeen/);
  assert.match(card, /request === generation/); // request generation prevents stale card reads
  assert.match(detail, /supabase\.auth\.onAuthStateChange/);
  assert.match(detail, /authEventSeen/);
  assert.match(detail, /request === generation/);
});


test("history fails closed on hidden-item lookup errors and discards results after account changes", () => {
  const source = read("../routes/history.tsx");
  assert.match(source, /error: hiddenError/);
  assert.match(source, /if \(hiddenError\) throw hiddenError/);
  assert.match(source, /async function isCurrentHistoryUser/);
  assert.match(source, /if \(!\(await isCurrentHistoryUser\(expectedUserId\)\)\) return \[\]/);
  assert.match(source, /if \(!error && await isCurrentHistoryUser\(userId\)\)/);
  assert.match(source, /subscription\.unsubscribe\(\)/);
});


test("RUBI Story view events resolve to their linked HUB product in consumer history", () => {
  const history = read("../routes/history.tsx");
  assert.match(history, /RUBI_STORY_VIEWED/);
  assert.match(history, /metadataString\(event\.metadata, 'hub_product_id'\)/);
  assert.match(history, /catalog_type.*hub_product/);
});

test("Bundle, smart collection, referral and creator directory have bounded loading and recoverable errors", () => {
  const bundle = read("../routes/bundle/$slug.tsx");
  const collection = read("../routes/collections/$slug.tsx");
  const referral = read("../routes/r/$code.tsx");
  const creators = read("../routes/creators.tsx");
  for (const route of [bundle, collection, referral, creators]) {
    assert.match(route, /withConsumerRequestTimeout/);
    assert.ok(route.includes("retry:false") || route.includes("retry: false"));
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
