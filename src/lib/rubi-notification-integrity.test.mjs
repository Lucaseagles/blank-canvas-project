import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("push subscription persistence matches the live global endpoint uniqueness constraint", () => {
  const api = read("../lib/push.functions.ts");
  const hook = read("../hooks/useWebPush.ts");
  assert.match(api, /\.eq\("endpoint", data\.endpoint\)/);
  assert.match(api, /existing\.user_id !== userId/);
  assert.match(api, /\.eq\("id", existing\.id\)\s*\.eq\("user_id", userId\)/);
  assert.doesNotMatch(api, /onConflict:\s*["']user_id, endpoint["']/);
  assert.doesNotMatch(api, /context as any/);
  assert.match(hook, /subscribe: subscribeMutation\.mutateAsync/);
  assert.match(hook, /unsubscribe: unsubscribeMutation\.mutateAsync/);
  assert.match(hook, /existingSubscription \?\? await registration\.pushManager\.subscribe/);
  assert.match(hook, /if \(!existingSubscription\) await sub\.unsubscribe\(\)/);
});

test("notification preferences persist through the authenticated user's existing row", () => {
  const api = read("../lib/push.functions.ts");
  const consumer = read("../hooks/useNotificationPreferences.ts");
  assert.match(api, /const \{ supabaseAdmin \} = await import\("@\/integrations\/supabase\/client\.server"\)/);
  assert.match(api, /\.from\("notification_preferences"\)/);
  assert.match(api, /const updateProvidedFields = \(\) => supabaseAdmin[\s\S]*?\.update\(\{/);
  assert.match(api, /insertError\.code !== "23505"/);
  assert.match(api, /\.eq\("user_id", userId\)/);
  assert.match(consumer, /await webPush\.subscribe\(\)/);
  assert.match(consumer, /await webPush\.unsubscribe\(\)/);
  assert.match(consumer, /return updatePrefsFn\(\{ data: apiData \}\)/);
});

test("notification reads are scoped to the authenticated owner and missing rows are not reported as success", () => {
  const api = read("../lib/engagement.functions.ts");
  assert.match(api, /\.eq\("user_id", userId\)\s*\.order\("created_at", \{ ascending: false \}\)\s*\.limit\(100\)/);
  assert.match(api, /\.eq\("id", notificationId\)\s*\.eq\("user_id", userId\)\s*\.select\("id"\)\s*\.maybeSingle\(\)/);
  assert.match(api, /if \(!data\) throw new Error\("Notification not found or access denied\."\)/);
});


test("mark-all-read updates only unread notifications owned by the authenticated user and is exposed in the alert center", () => {
  const api = read("../lib/engagement.functions.ts");
  const route = read("../routes/alerts.tsx");
  assert.match(api, /export const markAllNotificationsRead = createServerFn/);
  assert.match(api, /\.from\("notifications"\)[\s\S]*?\.update\(\{ read: true \}\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("read", false\)[\s\S]*?\.select\("id"\)/);
  assert.match(route, /markAllNotificationsRead/);
  assert.match(route, /Marcar todas como lidas/);
  assert.match(route, /markAllReadMutation\.mutate\(\)/);
});

test("alert history filters and counters are derived from the authenticated notification result", () => {
  const route = read("../routes/alerts.tsx");
  assert.match(route, /useState<"all" \| "unread" \| "read">\("all"\)/);
  assert.match(route, /const unreadCount = notifications\?\.filter/);
  assert.match(route, /notificationFilter === "unread"/);
  assert.match(route, /notificationFilter === "read"/);
  assert.match(route, /filteredNotifications\.map\(/);
  assert.match(route, /Todas \(/);
  assert.match(route, /Não lidas \(/);
  assert.match(route, /Lidas \(/);
});

test("notification preferences are retrieved and cached for the authenticated user", () => {
  const api = read("../lib/push.functions.ts");
  const hook = read("../hooks/useNotificationPreferences.ts");
  assert.match(api, /export const getNotificationPreferences = createServerFn/);
  assert.match(api, /\.from\("notification_preferences"\)[\s\S]*?\.eq\("user_id", userId\)/);
  assert.match(api, /push_enabled: true,[\s\S]*?retention_enabled: false,[\s\S]*?retention_choice_at: null,[\s\S]*?frequency_cap_days: 1/);
  assert.match(hook, /queryKey: \["notification-preferences", userId\]/);
  assert.match(hook, /enabled: !!userId/);
  assert.match(hook, /preferences: preferencesQuery\.data \?\? DEFAULT_PREFERENCES/);
  assert.match(hook, /queryClient\.invalidateQueries\(\{ queryKey: \["notification-preferences", userId\] \}\)/);
});

test("profile discloses system defaults when notification preferences have no explicit update timestamp", () => {
  const profile = read("../routes/profile.tsx");
  const api = read("../lib/push.functions.ts");
  assert.match(api, /updated_at: null/);
  assert.match(profile, /!prefsLoading && !prefsError && !prefs\?\.updated_at/);
  assert.match(profile, /As opções de notificações exibidas estão nos padrões atuais do sistema/);
  assert.match(profile, /Ainda não há registro de uma alteração explícita dessas preferências nesta conta/);
  assert.match(profile, /!prefsLoading && !prefsError && !prefs\?\.retention_choice_at/);
  assert.match(profile, /O reengajamento automático permanece desativado até você ativar esta opção/);
});

test("consumer notification settings use the shared persisted preferences hook without a duplicate direct query", () => {
  const profile = read("../routes/profile.tsx");
  assert.match(profile, /preferences: prefs, isLoading: prefsLoading, error: prefsError, webPush, updatePreferences/);
  assert.doesNotMatch(profile, /supabase\.from\("notification_preferences"\)/);
  assert.match(profile, /prefsLoading \|\| !!prefsError/);
  assert.match(profile, /Não foi possível carregar suas preferências/);
});

test("push preference updates compensate when device subscription changes fail", () => {
  const hook = read("../hooks/useNotificationPreferences.ts");
  const device = read("../hooks/useWebPush.ts");
  const profile = read("../routes/profile.tsx");
  assert.match(hook, /await webPush\.subscribe\(\);[\s\S]*?return await updatePrefsFn\(\{ data: apiData \}\);[\s\S]*?await webPush\.unsubscribe\(\)/);
  assert.match(hook, /const hadSubscription = webPush\.isSubscribed;[\s\S]*?if \(!hadSubscription\)[\s\S]*?await webPush\.unsubscribe\(\)/);
  assert.match(hook, /const saved = await updatePrefsFn\(\{ data: apiData \}\);[\s\S]*?await webPush\.unsubscribe\(\);[\s\S]*?await webPush\.subscribe\(\)/);
  assert.match(device, /const \[isReady, setIsReady\] = useState\(false\)/);
  assert.match(device, /if \(active\) setIsReady\(true\)/);
  assert.match(profile, /!webPush\.isReady[\s\S]*?webPush\.isPending/);
});

test("consumer discovery preferences use the unique user key for an atomic upsert", () => {
  const profile = read("../routes/profile.tsx");
  assert.match(profile, /\.from\("user_preferences"\)\s*\.upsert\(\{\s*user_id: userId,\s*preferred_categories: selectedCategories,\s*preferred_marketplaces: selectedMarketplaces,?\s*\},\s*\{ onConflict: "user_id" \}\)\s*\.select\("user_id"\)\s*\.maybeSingle\(\)/);
  assert.doesNotMatch(profile, /\.from\("user_preferences"\)\.select\("id"\)/);
});

test("consumer signal analytics and interest score commit atomically", () => {
  const migration = read("../../supabase/migrations/20261220130000_atomic_consumer_interest_score.sql");
  const api = read("./personalization.functions.ts");
  const types = read("../integrations/supabase/types.ts");
  assert.match(migration, /function public\.record_consumer_interest_signal\([\s\S]*?insert into public\.analytics_events[\s\S]*?insert into public\.user_interests[\s\S]*?on conflict \(user_id, category_id\)/);
  assert.match(migration, /revoke all on function public\.record_consumer_interest_signal\(uuid, uuid, text, numeric, jsonb\) from anon, authenticated/);
  assert.match(migration, /grant execute on function public\.record_consumer_interest_signal\(uuid, uuid, text, numeric, jsonb\) to service_role/);
  assert.match(api, /categoryId: z\.string\(\)\.uuid\(\)/);
  assert.match(api, /await verifyOptionalUser\(userId, accessToken\)/);
  assert.match(api, /rpc\("record_consumer_interest_signal"/);
  assert.doesNotMatch(api, /from\("analytics_events"\)\.insert/);
  assert.doesNotMatch(api, /rpc\("increment_user_interest_score"/);
  assert.match(types, /record_consumer_interest_signal: \{[\s\S]*?p_event_type: string[\s\S]*?Returns: number/);
});


test("alert center serializes destructive and read-state actions and exposes pending state accessibly", () => {
  const route = read("../routes/alerts.tsx");
  assert.ok(route.includes("aria-busy={deleteAlertMutation.isPending || setAlertActiveMutation.isPending || updateAlertTargetMutation.isPending}"));
  assert.ok(route.includes("disabled={deleteAlertMutation.isPending || setAlertActiveMutation.isPending || updateAlertTargetMutation.isPending}"));
  assert.ok(route.includes("aria-busy={markAllReadMutation.isPending || markReadMutation.isPending}"));
  assert.ok(route.includes("disabled={markAllReadMutation.isPending || markReadMutation.isPending}"));
  assert.ok(route.includes("aria-busy={markReadMutation.isPending || markAllReadMutation.isPending}"));
  assert.ok(route.includes("disabled={markReadMutation.isPending || markAllReadMutation.isPending}"));
  assert.match(route, /Não foi possível carregar seus monitores de preço/);
  assert.match(route, /Não foi possível carregar suas notificações/);
  assert.match(route, /refetchAlerts\(\)/);
  assert.match(route, /refetchNotifications\(\)/);
});


test("consumer price alerts can be paused and resumed only by their owner before triggering", () => {
  const api = read("../lib/engagement.functions.ts");
  const route = read("../routes/alerts.tsx");
  const mutation = api.slice(api.indexOf("export const setPriceAlertActive"), api.indexOf("export const deletePriceAlert"));
  assert.match(mutation, /middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(mutation, /alertId: z\.string\(\)\.uuid\(\)/);
  assert.match(mutation, /isActive: z\.boolean\(\)/);
  assert.match(mutation, /\.from\("price_alerts"\)[\s\S]*?\.update\(\{ is_active: isActive \}\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("is_active", !isActive\)[\s\S]*?\.is\("triggered_at", null\)[\s\S]*?\.select\("id"\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(mutation, /if \(!updated\) throw new Error\("Price alert not found, already triggered, or access denied\."\)/);
  assert.match(route, /setPriceAlertActiveFn\(\{ data: \{ alertId, isActive \} \}\)/);
  assert.match(route, /alert\.is_active \? <><Pause/);
  assert.match(route, /: <><Play/);
  assert.match(route, /!alert\.triggered_at/);
  assert.match(route, /setAlertActiveMutation\.isPending/);
  assert.match(route, /disabled=\{setAlertActiveMutation\.isPending \|\| deleteAlertMutation\.isPending \|\| updateAlertTargetMutation\.isPending\}/);
  assert.match(route, /onError: \(\) => \{[\s\S]*?invalidateQueries\(\{ queryKey: \["price-alerts", userId\] \}\)/);
});

test("consumer price alert targets can be edited by their owner with stale-write protection, including no-op ownership checks", () => {
  const api = read("../lib/engagement.functions.ts");
  const route = read("../routes/alerts.tsx");
  const mutation = api.slice(api.indexOf("export const updatePriceAlertTarget"), api.indexOf("export const setPriceAlertActive"));
  assert.match(mutation, /middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(mutation, /targetPrice: z\.number\(\)\.finite\(\)\.positive\(\)/);
  assert.match(mutation, /expectedTargetPrice: z\.number\(\)\.finite\(\)\.positive\(\)/);
  assert.match(mutation, /if \(targetPrice === expectedTargetPrice\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("target_price", expectedTargetPrice\)[\s\S]*?\.is\("triggered_at", null\)[\s\S]*?if \(!existing\)/);
  assert.match(mutation, /\.update\(\{ target_price: targetPrice \}\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("target_price", expectedTargetPrice\)[\s\S]*?\.is\("triggered_at", null\)/);
  assert.match(route, /updatePriceAlertTargetFn\(\{ data: \{ alertId, targetPrice, expectedTargetPrice \} \}\)/);
  assert.match(route, /Editar alvo/);
  assert.match(route, /Novo preço-alvo/);
  assert.match(route, /Salvar/);
  assert.match(route, /Cancelar/);
});

test("consumer price alert creation handles existing and concurrent duplicate user/product alerts", () => {
  const api = read("../lib/engagement.functions.ts");
  const product = read("../routes/product/$slug.tsx");
  const mutation = api.slice(api.indexOf("export const createPriceAlert"), api.indexOf("export const getNotifications"));
  assert.ok(mutation.includes(".middleware([requireSupabaseAuth])"));
  assert.ok(mutation.includes('.eq("user_id", userId)'));
  assert.ok(mutation.includes('.eq("product_id", productId)'));
  assert.ok(mutation.includes("alreadyExists: true"));
  assert.ok(mutation.includes('error?.code === "23505"'));
  assert.ok(mutation.includes("retryLookupError"));
  assert.ok(product.includes("if (result.alreadyExists)"));
  assert.ok(product.includes("Você já acompanha este produto"));
  assert.ok(product.includes("disabled={!Number.isFinite(Number(targetPrice)) || Number(targetPrice) <= 0}"));
});

test("local activity notice visibility is distinguished from social-proof privacy preference", () => {
  const profile = read("../routes/profile.tsx");
  assert.match(profile, /Isso não altera a opção Prova social nem o compartilhamento anonimizado/);
  assert.match(profile, /updateSocialProofOptOut/);
  assert.match(profile, /setSocialProofNoticesEnabled/);
});

test("social-proof preference fails closed when its stored value is missing or unreadable", () => {
  const profile = read("../routes/profile.tsx");
  assert.match(profile, /isLoading: socialProofLoading, isError: socialProofError/);
  assert.match(profile, /if \(error\) throw error/);
  assert.match(profile, /return data \? \(data as any\)\.show_in_social_proof === true : null/);
  assert.match(profile, /checked: socialProof === true/);
  assert.match(profile, /disabled: socialProofLoading \|\| socialProofError \|\| socialProof === undefined \|\| privacy\.isPending/);
  assert.match(profile, /Não foi possível confirmar a configuração de prova social/);
  assert.match(profile, /Nenhuma escolha explícita foi registrada/);
});

test("consumer can configure the retention notification frequency cap with supported intervals", () => {
  const profile = read("../routes/profile.tsx");
  const api = read("../lib/push.functions.ts");
  assert.match(profile, /id="retention-frequency-cap"/);
  assert.match(profile, /aria-label="Intervalo entre avisos de reengajamento"/);
  assert.match(profile, /value=\{String\(prefs\?\.frequency_cap_days \?\? 1\)\}/);
  assert.match(profile, /frequency_cap_days: Number\(event\.target\.value\)/);
  assert.match(profile, /<option value="1">No mínimo 1 dia<\/option>/);
  assert.match(profile, /<option value="3">No mínimo 3 dias<\/option>/);
  assert.match(profile, /<option value="7">No mínimo 7 dias<\/option>/);
  assert.match(profile, /<option value="14">No mínimo 14 dias<\/option>/);
  assert.match(profile, /<option value="30">No mínimo 30 dias<\/option>/);
  assert.match(profile, /disabled=\{prefsLoading \|\| !!prefsError \|\| updatePreferences\.isPending\}/);
  assert.match(api, /frequency_cap_days: z\.coerce\.number\(\)\.int\(\)\.min\(0\)\.max\(30\)/);
});

test("notification preference writes patch only requested fields and recover concurrent first inserts", () => {
  const api = read("../lib/push.functions.ts");
  const update = api.slice(
    api.indexOf("export const updateNotificationPreferences"),
    api.indexOf("export const getNotificationPreferences"),
  );
  assert.match(update, /const updateProvidedFields = \(\) => supabase[\s\S]*?\.update\(\{/);
  assert.match(update, /data\.push_enabled !== undefined/);
  assert.match(update, /data\.retention_enabled !== undefined/);
  assert.match(update, /retention_choice_at: updatedAt/);
  assert.match(update, /retention_enabled: data\.retention_enabled \?\? false/);
  assert.match(update, /data\.frequency_cap_days !== undefined/);
  assert.doesNotMatch(update, /\.upsert\(/);
  assert.match(update, /\.insert\(\{[\s\S]*?push_enabled: data\.push_enabled \?\? true/);
  assert.match(update, /insertError\.code !== "23505"/);
  assert.match(update, /const \{ data: concurrentUpdate, error: concurrentUpdateError \} = await updateProvidedFields\(\)/);
  assert.match(update, /if \(!concurrentUpdate\) throw new Error\("Notification preferences could not be saved\."\)/);
});


test("Retention Pulse sends only after an explicit per-user choice and fails closed for legacy defaults", () => {
  const migration = read("../../supabase/migrations/20261231210000_copy3_p08_retention_explicit_choice.sql");
  const api = read("../lib/push.functions.ts");
  const hook = read("../hooks/useNotificationPreferences.ts");
  const profile = read("../routes/profile.tsx");
  const admin = read("../routes/admin/notification-intelligence.tsx");
  const adminApi = read("./notification-intelligence.functions.ts");
  assert.match(admin, /Reengajamento com escolha explícita/);
  assert.match(admin, /Status sent \/ success/);
  assert.match(admin, /Status delivered registrado/);
  assert.match(admin, /Lidas no aplicativo/);
  assert.match(admin, /Não lidas no aplicativo/);
  assert.match(admin, /Outros status \/ desconhecidos/);
  assert.match(admin, /Leitura sem estado informado/);
  assert.doesNotMatch(admin, /title="Outros status"/);
  assert.doesNotMatch(admin, /title="Leitura indisponível"/);

  assert.match(admin, /sem estado de leitura são mostrados separadamente/);
  assert.match(admin, /Sem callback\/recibo do provedor comprovado/);
  assert.match(adminApi, /middleware\(\[requireOwnerRole\]\)/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.get_notification_intelligence\(\)[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.get_notification_intelligence\(\)[\s\S]*TO service_role/);
  assert.doesNotMatch(migration, /has_role\(auth\.uid\(\)/);
  assert.match(migration, /ADD COLUMN IF NOT EXISTS retention_choice_at timestamptz/);
  assert.match(migration, /ALTER COLUMN retention_enabled SET DEFAULT false/);
  assert.ok(migration.includes("SET search_path = ''"));
  assert.match(migration, /coalesce\(np\.retention_enabled, false\) = true/);
  assert.match(migration, /np\.retention_choice_at IS NOT NULL/);
  assert.ok(migration.includes("WHERE np.user_id = v_user.user_id\n     FOR UPDATE"));
  assert.match(migration, /retention_enabled IS TRUE AND retention_choice_at IS NOT NULL/);
  assert.ok(migration.includes("status IN ('queued','pending')"));
  assert.ok(migration.includes("status IN ('sent','success')"));
  assert.ok(migration.includes("status = 'delivered'"));
  assert.ok(migration.includes("status NOT IN ('queued','pending','sent','success','delivered','failed','error')"));
  assert.ok(migration.includes("read_unknown_30d"));
  assert.ok(migration.includes("public.notifications WHERE created_at >= now()-interval '30 days' AND read IS TRUE"));
  assert.ok(migration.includes("public.notifications WHERE created_at >= now()-interval '30 days' AND read IS FALSE"));
  assert.doesNotMatch(migration, /UPDATE public\.notification_preferences/);
  assert.match(api, /retention_choice_at: updatedAt/);
  assert.match(api, /data\.retention_enabled === true && data\.retention_choice_at !== null/);
  assert.match(hook, /retention_enabled: false/);
  assert.match(hook, /retention_choice_at: null/);
  assert.match(profile, /O reengajamento automático permanece desativado até você ativar esta opção/);
});
