import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=(p)=>readFileSync(new URL(p,import.meta.url),"utf8");
test("Consumer feed sends session token to authenticated server function via POST",()=>{
 const feed=read("../routes/feed.tsx");
 const fn=read("./personalization.functions.ts");
 const server=read("./personalization.server.ts");
 assert.match(feed,/session\?\.access_token \?\? null/);
 assert.match(feed,/userId: nextUserId/);
 assert.match(fn,/getPersonalizedFeed = createServerFn\(\{ method: "POST" \}\)/);
 assert.match(fn,/await verifyOptionalUser\(userId, accessToken\)/);
 assert.match(server,/data\?\.claims\?\.sub !== userId/);
 assert.match(server,/client\.auth\.getClaims\(token\)/);
});
test("Consumer feed invalidates stale responses and reloads on account changes",()=>{
 const feed=read("../routes/feed.tsx");
 assert.match(feed,/supabase\.auth\.onAuthStateChange/);
 assert.match(feed,/let requestVersion = 0/);
 assert.match(feed,/version !== requestVersion/);
 assert.match(feed,/setProducts\(\[\]\)/);
 assert.match(feed,/authSubscription\.subscription\.unsubscribe\(\)/);
});
test("Merchant wholesale prices require verified token and approved merchant profile",()=>{
 const fn=read("./hub-catalog.functions.ts");
 assert.match(fn,/getMerchantHubCatalog[\s\S]*?supabaseAdmin\.auth\.getUser\(data\.accessToken\)/);
 assert.match(fn,/\.eq\("audience","merchant"\)\.eq\("status","approved"\)/);
});
test("Partner grants are filtered to verified and approved partner account",()=>{
 const fn=read("./partner-portal.functions.ts");
 assert.match(fn,/supabaseAdmin\.auth\.getUser\(input\.accessToken\)/);
 assert.match(fn,/\.eq\("user_id", userId\)\.eq\("audience", "partner"\)/);
 assert.match(fn,/profile\.status !== "approved"/);
 assert.match(fn,/\.eq\("commercial_profile_id", profile\.id\)/);
});
test("Master is authorized server-side by verified database role, not by email",()=>{
 const guard=read("./auth-guards.server.ts");
 const layout=read("../routes/admin.tsx");
 const sidebar=read("../components/admin/AdminSidebar.tsx");
 assert.doesNotMatch(guard,/OWNER_EMAIL|userEmail/);
 assert.match(guard,/_role: "owner"/);
 assert.match(guard,/requireSupabaseAuth/);
 assert.match(guard,/hasRole !== true/);
 assert.doesNotMatch(layout,/OWNER_EMAIL/);
 assert.doesNotMatch(sidebar,/OWNER_EMAIL/);
 assert.match(layout,/_role: "owner"/);
 assert.match(sidebar,/_role:"owner"/);
});


test("Personalized feed distinguishes catalog failures from auxiliary degradation",()=>{
 const fn=read("./personalization.functions.ts");
 assert.match(fn,/error: preferencesError[\s\S]*?using non-personalized discovery/);
 assert.match(fn,/error: shownError[\s\S]*?anti-repeat is temporarily degraded/);
 assert.match(fn,/const \{ data, error \} = await query;[\s\S]*?if \(error\) throw error/);
 assert.match(fn,/error: historyWriteError[\s\S]*?anti-repeat is temporarily degraded/);
 assert.match(fn,/error: affinityError[\s\S]*?products will render without affinity labels/);
 assert.match(fn,/affinityThreshold = Number\(proofConfig\?\.content_affinity_threshold \?\? 70\)/);
 assert.match(fn,/Unable to load personalized consumer feed:[\s\S]*?throw error/);
 assert.doesNotMatch(fn,/return \[\];/);
});
test("Consumer home distinguishes feed loading, failure, empty and populated states",()=>{
 const home=read("../routes/index.tsx");
 assert.match(home,/productsPending/);
 assert.match(home,/productsFailed/);
 assert.match(home,/retryProducts/);
 assert.match(home,/Novas descobertas estarão disponíveis em breve/);
});
test("Auxiliary feed failures degrade safely while catalog query failures remain explicit",()=>{
 const fn=read("./personalization.functions.ts");
 assert.match(fn,/if \(error\) throw error/);
 assert.match(fn,/Feed mix config unavailable; using safe default distribution/);
 assert.match(fn,/Recently shown history was not persisted/);
 assert.match(fn,/products will render without affinity labels/);
});

test("Feed fallback excludes recently shown products before intentional recycle",()=>{
 const fn=read("./personalization.functions.ts");
 const fallbackStart=fn.indexOf("// Search the full active catalog for unseen products first.");
 const recycleStart=fn.indexOf("// Only recycle a previously shown item",fallbackStart);
 assert.ok(fallbackStart >= 0 && recycleStart > fallbackStart);
 const unseenPass=fn.slice(fallbackStart,recycleStart);
 assert.match(unseenPass,/fallbackQuery = fallbackQuery\.not\("id", "in"/);
 assert.match(unseenPass,/fallbackQuery\.limit\(limit\)/);
 assert.match(unseenPass,/if \(!used\.has\(product\.id\)\)/);
 assert.match(unseenPass,/used\.add\(product\.id\)/);
 assert.match(fn.slice(recycleStart),/if \(discoveryProducts\.length < discoveryCount \+ missing && recentlyShownIds\.length\)/);
});
