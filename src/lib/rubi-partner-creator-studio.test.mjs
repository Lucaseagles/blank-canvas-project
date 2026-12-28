import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL(p,import.meta.url),"utf8");

test("creator studio requires a real authenticated, approved partner profile",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 assert.match(server,/supabaseAdmin\.auth\.getUser/);
 assert.match(server,/eq\("audience","partner"\)/);
 assert.match(server,/eq\("status","approved"\)/);
 assert.match(server,/Somente parceiros aprovados/);
});

test("native uploads use a private bucket, bounded MIME types, size and user-scoped paths",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 assert.match(server,/VIDEO_MAX_BYTES=50\*1024\*1024/);
 assert.match(server,/video\/mp4/);
 assert.match(server,/video\/webm/);
 assert.match(server,/getBucket\(VIDEO_BUCKET\)/);
 assert.match(server,/configuração incompatível/);
 assert.doesNotMatch(server,/createBucket\(|updateBucket\(/);
 assert.match(server,/createSignedUploadUrl/);
 assert.ok(server.includes("partner/")&&server.includes("${userId}"));
 assert.match(server,/startsWith/);
});

test("social content accepts only HTTPS links from explicitly supported platforms",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 assert.match(server,/url\.protocol!=="https:"/);
 assert.match(server,/url\.username\|\|url\.password\|\|url\.port/);
 assert.match(server,/PLATFORM_HOSTS/);
 assert.match(server,/parseSocialUrl/);
});

test("partner submissions are private, bounded and never auto-published",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 const migration=read("../../supabase/migrations/20261126130000_rubi_partner_creator_submissions.sql");
 assert.match(server,/count\?\?0/);
 assert.match(server,/status:"pending"/);
 assert.match(migration,/enable row level security/);
 assert.match(migration,/revoke all on public\.rubi_partner_creator_submissions from public, anon, authenticated/);
 assert.match(migration,/status text not null default 'pending'/);
 assert.ok(migration.includes("null,null,'draft',submission.storage_path"));
 assert.match(migration,/RUBI_PARTNER_CREATOR_SUBMISSION_APPROVED/);
});

test("Owner moderation is audited and approval creates a draft, not a public video",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 const migration=read("../../supabase/migrations/20261126130000_rubi_partner_creator_submissions.sql");
 assert.match(server,/middleware\(\[requireOwnerRole\]\)/);
 assert.match(server,/rubi_review_partner_creator_submission/);
 assert.match(migration,/Owner authorization required/);
 assert.match(migration,/for update/);
 assert.ok(migration.includes("null,null,'draft',submission.storage_path"));
 assert.match(migration,/admin_audit_log/);
});

test("partner portal and Owner video workspace expose separate creator and moderation surfaces",()=>{
 const portal=read("../routes/partner/portal.tsx");
 const admin=read("../routes/admin/videos.tsx");
 assert.match(portal,/<RubiPartnerCreatorStudio \/>/);
 assert.match(admin,/<RubiPartnerCreatorReviewQueue \/>/);
});

test("partner upload never creates or changes the shared video bucket configuration",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 const upload=server.slice(server.indexOf("export const createPartnerCreatorUploadUrl"),server.indexOf("export const discardPartnerCreatorUpload"));
 assert.match(upload,/getBucket\(VIDEO_BUCKET\)/);
 assert.match(upload,/armazenamento de vídeos ainda não foi configurado/);
 assert.match(upload,/configuração incompatível/);
 assert.doesNotMatch(upload,/createBucket\(|updateBucket\(/);
});

test("partner Creator Studio lists only active granted HUB products and binds each submission to one",()=>{
 const server=read("./rubi-partner-creator-studio.functions.ts");
 const studio=read("../components/partner/RubiPartnerCreatorStudio.tsx");
 const productReader=server.slice(server.indexOf("export const getMyPartnerCreatorProducts"),server.indexOf("export const createPartnerCreatorUploadUrl"));
 const submit=server.slice(server.indexOf("export const submitPartnerCreatorContent"),server.indexOf("export const getMyPartnerCreatorSubmissions"));
 assert.match(productReader,/hub_partner_product_grants/);
 assert.match(productReader,/eq\("commercial_profile_id",profile\.id\)/);
 assert.match(productReader,/eq\("active",true\)/);
 assert.match(productReader,/hub_products\.checkout_verified/);
 assert.match(submit,/hubProductId:z\.string\(\)\.uuid\(\)/);
 assert.match(submit,/data\.hubProductId/);
 assert.match(submit,/hub_product_id:data\.hubProductId/);
 assert.match(studio,/Produto autorizado relacionado/);
 assert.match(studio,/getMyPartnerCreatorProducts/);
 assert.match(studio,/session\.user\.id!==userId/);
});
test("Owner approval revalidates the active grant and links the approved video to the exact HUB product",()=>{
 const migration=read("../../supabase/migrations/20261228180000_rubi_partner_creator_product_association.sql");
 const review=migration.slice(migration.indexOf("create or replace function public.rubi_review_partner_creator_submission"));
 assert.match(migration,/add column if not exists hub_product_id uuid/i);
 assert.match(review,/hub_partner_product_grants/);
 assert.match(review,/grant_row\.commercial_profile_id=submission\.commercial_profile_id/);
 assert.match(review,/grant_row\.product_id=submission\.hub_product_id/);
 assert.match(review,/p\.checkout_verified=true/);
 assert.match(review,/supplier\.active=true/);
 assert.match(review,/insert into public\.video_products\(video_id,source_kind,product_id,hub_product_id,position\)/);
 assert.match(review,/'hub_product',null,submission\.hub_product_id,0/);
 assert.match(review,/admin_audit_log/);
 assert.match(migration,/revoke all on function public\.rubi_review_partner_creator_submission[\s\S]*from public,anon,authenticated/);
 assert.match(migration,/grant execute on function public\.rubi_review_partner_creator_submission[\s\S]*to service_role/);
});
