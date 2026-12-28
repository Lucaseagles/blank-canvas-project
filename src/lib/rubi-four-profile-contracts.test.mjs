import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRubiFeedRequestCoordinator} from "./rubi-feed-request-coordinator.mjs";
const read=(p)=>readFileSync(new URL(p,import.meta.url),"utf8");
test("Consumer feed sends session token to authenticated server function via POST",()=>{
 const feed=read("../routes/feed.lazy.tsx");
 const fn=read("./personalization.functions.ts");
 const server=read("./personalization.server.ts");
 assert.match(feed,/session\?\.access_token \?\? null/);
 assert.match(feed,/userId: nextUserId/);
 assert.match(fn,/getPersonalizedFeed = createServerFn\(\{ method: "POST" \}\)/);
 assert.match(fn,/await verifyOptionalUser\(userId, accessToken\)/);
 assert.match(server,/data\?\.claims\?\.sub !== userId/);
 assert.match(server,/client\.auth\.getClaims\(token\)/);
});
test("Consumer feed invalidates stale responses and clears only when identity changes",()=>{
 const feed=read("../routes/feed.lazy.tsx");
 assert.match(feed,/supabase\.auth\.onAuthStateChange/);
 assert.match(feed,/createRubiFeedRequestCoordinator/);
 assert.match(feed,/coordinator\.isCurrent\(ticket\.version\)/);
 assert.match(feed,/ticket\.identityChanged/);
 assert.match(feed,/setProducts\(\[\]\)/);
 assert.match(feed,/authSubscription\.subscription\.unsubscribe\(\)/);
});

test("Feed request coordinator rejects stale account responses and preserves same-user refreshes",async()=>{
 const coordinator=createRubiFeedRequestCoordinator();
 let displayed=null;
 let resolveA;
 let resolveB;
 const responseA=new Promise(resolve=>{resolveA=resolve;});
 const responseB=new Promise(resolve=>{resolveB=resolve;});
 const ticketA=coordinator.begin("consumer-a");
 const applyA=responseA.then(value=>{if(coordinator.isCurrent(ticketA.version))displayed=value;});
 const ticketB=coordinator.begin("consumer-b");
 const applyB=responseB.then(value=>{if(coordinator.isCurrent(ticketB.version))displayed=value;});
 assert.equal(ticketA.identityChanged,true);
 assert.equal(ticketB.identityChanged,true);
 resolveB("feed-b");
 await applyB;
 resolveA("feed-a");
 await applyA;
 assert.equal(displayed,"feed-b");
 const refresh=coordinator.begin("consumer-b");
 assert.equal(refresh.identityChanged,false);
 assert.equal(coordinator.isCurrent(refresh.version),true);
 const signedOut=coordinator.begin(null);
 assert.equal(signedOut.identityChanged,true);
 assert.equal(coordinator.isCurrent(refresh.version),false);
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

test("Feed same-user refresh preserves visible products and discards older concurrent response",async()=>{
 const coordinator=createRubiFeedRequestCoordinator();
 let displayed="feed-a";
 const staleTicket=coordinator.begin("consumer-a");
 let resolveStale;
 const staleResponse=new Promise(resolve=>{resolveStale=resolve;});
 const applyStale=staleResponse.then(value=>{if(coordinator.isCurrent(staleTicket.version))displayed=value;});
 const refreshTicket=coordinator.begin("consumer-a");
 assert.equal(refreshTicket.identityChanged,false);
 assert.equal(displayed,"feed-a");
 let resolveRefresh;
 const refreshResponse=new Promise(resolve=>{resolveRefresh=resolve;});
 const applyRefresh=refreshResponse.then(value=>{if(coordinator.isCurrent(refreshTicket.version))displayed=value;});
 resolveStale("stale-feed-a");
 await applyStale;
 assert.equal(displayed,"feed-a");
 resolveRefresh("fresh-feed-a");
 await applyRefresh;
 assert.equal(displayed,"fresh-feed-a");
});

test("Feed invalidates anonymous-to-account, account-to-logout and pending work on unmount",async()=>{
 const coordinator=createRubiFeedRequestCoordinator();
 const anonymous=coordinator.begin(null);
 const signedIn=coordinator.begin("consumer-a");
 assert.equal(anonymous.identityChanged,true);
 assert.equal(signedIn.identityChanged,true);
 const signedOut=coordinator.begin(null);
 assert.equal(signedOut.identityChanged,true);
 assert.equal(coordinator.isCurrent(signedIn.version),false);
 const pending=coordinator.begin(null);
 let mounted=true;
 let displayed="current-feed";
 let resolvePending;
 const response=new Promise(resolve=>{resolvePending=resolve;});
 const apply=response.then(value=>{if(mounted&&coordinator.isCurrent(pending.version))displayed=value;});
 mounted=false;
 coordinator.invalidate();
 resolvePending("late-feed");
 await apply;
 assert.equal(displayed,"current-feed");
 assert.equal(coordinator.isCurrent(pending.version),false);
});

test("Feed retry reuses the auth lifecycle instead of recreating its identity coordinator",()=>{
 const feed=read("../routes/feed.lazy.tsx");
 assert.match(feed,/const retryFeedRef = useRef/);
 assert.match(feed,/const currentSessionRef = useRef/);
 assert.match(feed,/const hasFeedProductsRef = useRef/);
 assert.match(feed,/retryFeedRef.current = \(\) =>/);
 assert.match(feed,/if \(retryCount > 0\) retryFeedRef.current/);
 assert.match(feed,/\}, \[fetchFeed\]\);/);
 assert.doesNotMatch(feed,/\}, \[fetchFeed, retryCount\]\);/);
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
 const home=read("../routes/index.lazy.tsx");
 assert.match(home,/productsPending/);
 assert.match(home,/productsFailed/);
 assert.match(home,/retryProducts/);
 assert.match(home,/Novas descobertas estarão disponíveis em breve/);
});
test("Feed fallback excludes recently shown products before intentional recycle",()=>{
 const fn=read("./personalization.functions.ts");
 const fallbackStart=fn.indexOf("// Search the full active catalog for unseen products first.");
 const recycleStart=fn.indexOf("// Only recycle a previously shown item",fallbackStart);
 assert.ok(fallbackStart>=0 && recycleStart>fallbackStart);
 const unseenPass=fn.slice(fallbackStart,recycleStart);
 assert.match(unseenPass,/fallbackQuery = fallbackQuery\.not\("id", "in"/);
 assert.match(unseenPass,/fallbackQuery\.limit\(limit\)/);
 assert.match(unseenPass,/if \(!used\.has\(product\.id\)\)/);
 assert.match(unseenPass,/used\.add\(product\.id\)/);
});


test("Zod 3 server validators reject oversized raw arrays before parsing",()=>{
 const licenses=read("./rubi-creative-licenses.functions.ts");
 const publishing=read("./admin-publishing.functions.ts");
 assert.match(licenses,/const validateLicenseDraftInput=\(input:unknown\)=>/);
 assert.match(licenses,/candidate\[['"]channels['"]\]\.length>6/);
 assert.match(licenses,/candidate\[['"]audiences['"]\]\.length>3/);
 assert.match(licenses,/return licenseDraftSchema\.parse\(input\)/);
 assert.ok(licenses.indexOf("candidate['channels'].length>6")<licenses.indexOf("return licenseDraftSchema.parse(input)"));
 assert.ok(licenses.indexOf("candidate['audiences'].length>3")<licenses.indexOf("return licenseDraftSchema.parse(input)"));
 assert.match(publishing,/const validatePostInput = \(input: unknown\) =>/);
 assert.match(publishing,/candidate\[['"]channels['"]\]\.length > 1/);
 assert.match(publishing,/return postSchema\.parse\(input\)/);
 assert.ok(publishing.indexOf("candidate['channels'].length > 1")<publishing.indexOf("return postSchema.parse(input)"));
});