import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {canServeVersionedRubiStory,validRubiStoryMediaUrl} from "./rubi-product-stories.ts";
const source=(path)=>readFileSync(new URL(path,import.meta.url),"utf8");

test("published Story -> same-product official precheckout is connected",()=>{
 const stories=source("../components/store/RubiProductStories.tsx");
 const product=source("../routes/hub-product.$productId.tsx");
 const checkout=source("./rubi-precheckout.functions.ts");
 assert.match(product,/<RubiProductStories productId=\{product\.id/);
 assert.match(product,/id="rubi-purchase"/);
 assert.match(product,/<RubiPreCheckout product=\{product/);
 assert.match(stories,/href="#rubi-purchase"/);
 assert.match(stories,/RUBI_STORY_OFFER_INTEREST/);
 assert.match(stories,/sales_status:"interest_only"/);
 assert.match(checkout,/approvedRubiCheckout\(product as any\)/);
 assert.doesNotMatch(stories,/checkout_url|window\.location\.href|confirmPaidOrder/);
});

test("Story failure cannot silently erase the purchase path",()=>{
 const stories=source("../components/store/RubiProductStories.tsx");
 const product=source("../routes/hub-product.$productId.tsx");
 assert.match(stories,/query\.isLoading/);
 assert.match(stories,/query\.isError/);
 assert.match(stories,/query\.refetch\(\)/);
 assert.match(product,/Consultar compra e disponibilidade/);
 assert.match(product,/getRetailHubProduct/);
});

test("public Story listing fails closed unless product, supplier, checkout and Story are eligible",()=>{
 const server=source("./rubi-product-stories.functions.ts");
 assert.match(server,/canServeVersionedRubiStory\(/);
 assert.match(server,/approvedRubiCheckout\(product\)/);
 assert.match(server,/\.eq\("status","approved"\)/);
 assert.match(server,/\.eq\("rights_confirmed",true\)/);
 assert.match(server,/\.not\("movement_id","is",null\)/);
 assert.match(server,/if\(\(rows\?\?\[\]\)\.length>50\)return \[\]/);
});

test("Story approval requires rights, active official supplier checkout and consumer movement for the same product",()=>{
 const server=source("./rubi-product-stories.functions.ts");
 assert.match(server,/data\.confirmedEvidence/);
 assert.match(server,/canApproveRubiProductStory\(story as RubiProductStory\)/);
 assert.match(server,/if\(!product\?\.active\|\|Number\(product\.retail_price\)<=0\|\|!approvedRubiCheckout\(product\)\)/);
 assert.match(server,/if\(!movement\|\|movement\.status!=="review"\|\|movement\.audience!=="consumer"\)/);
 assert.match(server,/\.eq\("product_id",data\.productId\)/);
 assert.match(server,/p_expected_revision:data\.revision/);
 assert.match(server,/rubi_set_story_approval_audited/);
});

test("partner checkout never falls back to a direct product URL without verified attribution",()=>{
 const checkout=source("./rubi-precheckout.functions.ts");
 const partnerBranch=checkout.slice(checkout.indexOf("if (partnerCode)"),checkout.indexOf("const destination = approvedRubiCheckout(product as any)"));
 assert.match(partnerBranch,/hub_partner_referral_links/);
 assert.match(partnerBranch,/hub_partner_product_grants/);
 assert.match(partnerBranch,/return \{/);
 assert.match(partnerBranch,/Checkout do parceiro aguardando link oficial e atribuição confirmada/);
 assert.doesNotMatch(partnerBranch,/destination:\s*approvedRubiCheckout|return \{\s*ready:\s*true/);
});

test("Story interest analytics is never treated as a paid order",()=>{
 const stories=source("../components/store/RubiProductStories.tsx");
 const checkout=source("./rubi-precheckout.functions.ts");
 assert.match(stories,/sales_status:"interest_only"/);
 assert.match(checkout,/No request creates a payment\/order or confirms a conversion/);
 assert.match(checkout,/Partner checkout remains closed until a verified attribution mechanism exists/);
});

test("Story persistence is private by default and has no client-role table grants",()=>{
 const migration=source("../../supabase/migrations/20261111110000_rubi_product_stories.sql");
 assert.match(migration,/alter table public\.rubi_product_stories enable row level security/);
 assert.match(migration,/revoke all on public\.rubi_product_stories from public,anon,authenticated/);
 assert.doesNotMatch(migration,/grant .* on public\.rubi_product_stories to (public|anon|authenticated)/i);
});

test("Story approval and audit RPC is service-role-only and transactionally guarded",()=>{
 const migration=source("../../supabase/migrations/20261113055000_rubi_story_atomic_audit.sql");
 assert.match(migration,/create or replace function public\.rubi_set_story_approval_audited/);
 assert.match(migration,/for update/i);
 assert.match(migration,/for share/);
 assert.match(migration,/insert into public\.admin_audit_log/);
 assert.match(migration,/revoke all on function public\.rubi_set_story_approval_audited[\s\S]*from public,anon,authenticated/);
 assert.match(migration,/grant execute on function public\.rubi_set_story_approval_audited[\s\S]*to service_role/);
});

test("Story approval pin must reference a positive revision of its linked movement",()=>{
 const migration=source("../../supabase/migrations/20261113040000_rubi_story_movement_revision.sql");
 assert.match(migration,/add column if not exists movement_id uuid references public\.rubi_movements\(id\) on delete restrict/);
 assert.match(migration,/add column if not exists approved_movement_revision integer/);
 assert.match(migration,/approved_movement_revision is null or \(movement_id is not null and approved_movement_revision>0\)/);
});

test("saving a Story draft is owner-only, revision-checked and clears prior approval pin",()=>{
 const migration=source("../../supabase/migrations/20261114020000_rubi_story_storefront_writes_atomic_audit.sql");
 assert.match(migration,/create or replace function public\.rubi_save_story_draft_audited/);
 assert.match(migration,/p_actor is null or not exists\(select 1 from public\.user_roles r where r\.user_id=p_actor and r\.role='owner'\)/);
 assert.match(migration,/prior\.revision is distinct from p_expected_revision/);
 assert.match(migration,/status='draft',approved_movement_revision=null/);
 assert.match(migration,/RUBI_STORY_DRAFT_CREATED/);
 assert.match(migration,/RUBI_STORY_DRAFT_UPDATED/);
 assert.match(migration,/revoke all on function public\.rubi_save_story_draft_audited[\s\S]*from public,anon,authenticated/);
 assert.match(migration,/grant execute on function public\.rubi_save_story_draft_audited[\s\S]*to service_role/);
});

test("versioned Story eligibility accepts only the exact reviewed consumer movement revision",()=>{
 const story={movement_id:"movement-1",approved_movement_revision:7,status:"approved",rights_confirmed:true};
 const movement={id:"movement-1",product_id:"product-1",status:"review",audience:"consumer",revision:7};
 assert.equal(canServeVersionedRubiStory(story,movement,"product-1"),true);
 assert.equal(canServeVersionedRubiStory(story,{...movement,revision:8},"product-1"),false);
 assert.equal(canServeVersionedRubiStory(story,{...movement,product_id:"product-2"},"product-1"),false);
 assert.equal(canServeVersionedRubiStory(story,{...movement,audience:"merchant"},"product-1"),false);
 assert.equal(canServeVersionedRubiStory(story,{...movement,status:"published"},"product-1"),false);
 assert.equal(canServeVersionedRubiStory({...story,rights_confirmed:false},movement,"product-1"),false);
 assert.equal(canServeVersionedRubiStory({...story,movement_id:null},movement,"product-1"),false);
 assert.equal(canServeVersionedRubiStory(story,null,"product-1"),false);
});

test("Story media URLs reject non-HTTPS, credentials, fragments and wrong file extensions",()=>{
 assert.equal(validRubiStoryMediaUrl("https://cdn.example.test/story.mp4","video"),true);
 assert.equal(validRubiStoryMediaUrl("https://cdn.example.test/story.webm","video"),true);
 assert.equal(validRubiStoryMediaUrl("https://cdn.example.test/poster.webp","poster"),true);
 assert.equal(validRubiStoryMediaUrl("http://cdn.example.test/story.mp4","video"),false);
 assert.equal(validRubiStoryMediaUrl("https://user:pass@cdn.example.test/story.mp4","video"),false);
 assert.equal(validRubiStoryMediaUrl("https://cdn.example.test/story.mp4#fragment","video"),false);
 assert.equal(validRubiStoryMediaUrl("https://cdn.example.test/story.mov","video"),false);
 assert.equal(validRubiStoryMediaUrl("https://cdn.example.test/poster.gif","poster"),false);
});

test("public Story response is minimized and capped without leaking editorial evidence",()=>{
 const server=source("./rubi-product-stories.functions.ts");
 const publicHandler=server.slice(server.indexOf("export const listRubiApprovedProductStories"));
 assert.match(publicHandler,/publicFields="id,title,description,video_url,poster_url,movement_id,approved_movement_revision,status,rights_confirmed,expires_at"/);
 assert.match(publicHandler,/expires_at\.is\.null,expires_at\.gt/);
 assert.match(publicHandler,/isMissingStoryExpiryColumn/);
 assert.match(publicHandler,/legacyPublicFields/);
 assert.match(publicHandler,/\.slice\(0,6\)\.map/);
 assert.match(publicHandler,/id:story\.id,title:story\.title,description:story\.description,video_url:story\.video_url,poster_url:story\.poster_url/);
 assert.doesNotMatch(publicHandler,/\.select\(storyFields\)/);
 assert.doesNotMatch(publicHandler,/evidence_notes:story\.evidence_notes|rights_confirmed:story\.rights_confirmed/);
});
test("public Story query binds every Story to the requested active product and current movement",()=>{
 const server=source("./rubi-product-stories.functions.ts");
 const publicHandler=server.slice(server.indexOf("export const listRubiApprovedProductStories"));
 assert.match(publicHandler,/\.eq\("id",data\.productId\)/);
 assert.match(publicHandler,/if\(!product\?\.active/);
 assert.match(publicHandler,/Number\(product\.retail_price\)<=0/);
 assert.match(publicHandler,/approvedRubiCheckout\(product\)/);
 assert.match(publicHandler,/\.eq\("product_id",data\.productId\)/);
 assert.match(publicHandler,/canServeVersionedRubiStory\(story,byId\.get\(story\.movement_id\)\?\?null,data\.productId\)/);
});

test("admin audit schema includes optional actor email metadata required by audited RPCs without changing identity or access controls",()=>{
 const base=source("../../supabase/migrations/20260901000000_sprint32_admin_audit.sql");
 const migration=source("../../supabase/migrations/20261124010000_sprint306_admin_audit_actor_email.sql");
 assert.match(base,/actor_user_id uuid not null references auth\.users\(id\)/);
 assert.match(migration,/add column if not exists actor_email text/);
 assert.match(migration,/actor_email[\s\S]*Never used for authorization/);
 assert.doesNotMatch(migration,/enable row level security|grant |revoke |create policy/i);
});

test("Story browser E2E consumes the configured provider checkout allowlist instead of a hardcoded host",()=>{
 const e2e=source("../../scripts/rubi-local-story-offer.e2e.spec.mjs");
 assert.match(e2e,/resolveRubiCheckoutAllowedHosts\(\)/);
 assert.doesNotMatch(e2e,/checkout\.example\.test/);
});


test("expired product Stories are excluded from both public discovery endpoints",()=>{
 const productStories=source("./rubi-product-stories.functions.ts");
 const storefrontStories=source("./rubi-storefront-stories.functions.ts");
 assert.match(productStories,/expires_at\.is\.null,expires_at\.gt/);
 assert.match(productStories,/isMissingStoryExpiryColumn/);
 assert.match(productStories,/storyFieldsWithoutExpiry/);
 assert.match(storefrontStories,/expires_at\.is\.null,expires_at\.gt/);
 assert.match(storefrontStories,/expiryMissing/);
 assert.match(storefrontStories,/selectStories\(false\)/);
 assert.match(productStories,/expires_at/);
 assert.match(storefrontStories,/expires_at/);
});

test("Owner expiry changes are future-only, revision-checked and atomically audited",()=>{
 const server=source("./rubi-product-stories.functions.ts");
 const migration=source("../../supabase/migrations/20261228170000_rubi_product_story_expiry.sql");
 assert.match(server,/setRubiProductStoryExpiryAdmin=createServerFn/);
 assert.match(server,/requireOwnerRole/);
 assert.match(server,/rubi_set_story_expiry_audited/);
 assert.match(migration,/add column if not exists expires_at timestamptz/i);
 assert.match(migration,/p_expires_at <= clock_timestamp\(\)/);
 assert.match(migration,/for update/i);
 assert.match(migration,/revision is distinct from p_expected_revision/i);
 assert.match(migration,/RUBI_STORY_EXPIRY_SET/);
 assert.match(migration,/RUBI_STORY_EXPIRY_CLEARED/);
 assert.match(migration,/revoke all on function public\.rubi_set_story_expiry_audited[\s\S]*from public, anon, authenticated/i);
 assert.match(migration,/grant execute on function public\.rubi_set_story_expiry_audited[\s\S]*to service_role/i);
});

test("Story expiry helper hides expired content and preserves explicit non-expiring legacy content",()=>{
 const story={movement_id:"movement-1",approved_movement_revision:7,status:"approved",rights_confirmed:true};
 const movement={id:"movement-1",product_id:"product-1",status:"review",audience:"consumer",revision:7};
 const now=new Date("2026-12-28T12:00:00.000Z");
 assert.equal(canServeVersionedRubiStory({...story,expires_at:"2026-12-28T11:59:59.000Z"},movement,"product-1",now),false);
 assert.equal(canServeVersionedRubiStory({...story,expires_at:"2026-12-28T12:00:01.000Z"},movement,"product-1",now),true);
 assert.equal(canServeVersionedRubiStory({...story,expires_at:null},movement,"product-1",now),true);
});

test("consumer Stories open in an accessible viewer with previous/next navigation and a real product CTA", () => {
 const component=source("../components/store/RubiProductStories.tsx");
 const history=source("../routes/history.tsx");
 const continueBrowsing=source("../components/product/ContinueBrowsing.tsx");
 assert.match(component,/Dialog open=\{activeStoryIndex!==null\}/);
 assert.match(component,/aria-label="Story anterior"/);
 assert.match(component,/aria-label="Próximo Story"/);
 assert.match(component,/aria-label="Compartilhar Story"/);
 assert.match(component,/navigator\.share/);
 assert.match(component,/navigator\.clipboard\.writeText/);
 assert.match(component,/id="rubi-stories"/);
 assert.match(component,/role="progressbar"/);
 assert.match(component,/autoPlay loop=\{false\}/);
 assert.match(component,/RUBI_STORY_VIEWED/);
 assert.match(component,/Ainda não há histórias publicadas para este produto/);
 assert.match(component,/RUBI_STORY_OFFER_INTEREST/);
 assert.match(component,/href="#rubi-purchase"/);
 assert.match(component,/setActiveStoryIndex\(null\)/);
 assert.doesNotMatch(component,/animate-pulse/);
 assert.match(history,/RUBI_STORY_VIEWED/);
 assert.match(continueBrowsing,/RUBI_STORY_VIEWED/);
 assert.match(continueBrowsing,/RUBI_STORE_PRODUCT_VIEW/);
});


test("native Story player exposes controls, respects reduced motion and prevents simultaneous playback",()=>{
 const playback=source("../components/video/VideoPlayback.tsx");
 const player=source("../components/video/VideoPlayer.tsx");
 assert.match(playback,/<VideoPlayer/);
 assert.match(playback,/autoPlay=\{autoPlay\}/);
 assert.match(playback,/loop=\{loop\}/);
 assert.match(player,/prefers-reduced-motion: reduce/);
 assert.match(player,/if \(isVisible && autoPlay && !prefersReducedMotion\)/);
 assert.match(player,/document\.querySelectorAll\("video"\)\.forEach/);
 assert.match(player,/video\.pause\(\)/);
 assert.match(player,/toggleMute/);
 assert.match(player,/toggleFullscreen/);
 assert.match(player,/aria-label=\{isFullscreen \? "Sair da tela cheia" : "Abrir tela cheia"\}/);
 assert.match(player,/togglePlay/);
});
