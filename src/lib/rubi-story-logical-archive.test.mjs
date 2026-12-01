import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=(name)=>readFileSync(new URL("./"+name,import.meta.url),"utf8");
const activeFilter=/\.is\("archived_at",\s*null\)/;

test("archived movements cannot be approved, published, or served as public Story content",()=>{
 for(const file of [
  "rubi-product-stories.functions.ts",
  "rubi-movement-publishing.functions.ts",
  "rubi-movement-feed.functions.ts",
  "rubi-movement-distribution.functions.ts"
 ]){
  assert.match(read(file),activeFilter,file+" must fail closed for archived movements");
 }
});

test("archived movements are excluded from creative, partner and campaign surfaces",()=>{
 for(const file of [
  "rubi-creative-library.functions.ts",
  "rubi-licensed-partner-assets.functions.ts",
  "rubi-partner-campaign-opportunities.functions.ts",
  "rubi-team-campaign-assignments.functions.ts",
  "rubi-movement-ab.functions.ts",
  "rubi-audience-movement-summary.functions.ts",
  "rubi-launch-readiness.functions.ts",
  "rubi-audience-review.functions.ts"
 ]){
  assert.match(read(file),activeFilter,file+" must exclude archived movements");
 }
});

test("the Owner interface offers archive, immutable history and explicit restore",()=>{
 const ui=read("../components/store/RubiMovementEngineAdmin.tsx");
 assert.match(ui,/Arquivar este movimento privado/);
 assert.match(ui,/restoreMutation\.mutate/);
 assert.match(ui,/RubiMovementVersionHistoryAdmin/);
});

test("database guards serialize Story, variant, page and partner writes against archive",()=>{
 const migration=readFileSync(new URL("../../supabase/migrations/20261130150000_rubi_story_logical_archive_restore.sql",import.meta.url),"utf8");
 for(const name of [
  "rubi_guard_active_movement_variant",
  "rubi_guard_active_movement_story_approval",
  "rubi_guard_active_movement_page_publication",
  "rubi_guard_active_movement_team_assignment"
 ]){
  assert.match(migration,new RegExp("create or replace function public\\."+name));
 }
 assert.match(migration,/for share of m/);
 assert.match(migration,/An active movement is required to approve a Story/);
 assert.match(migration,/An active movement is required to publish its page/);
 assert.match(migration,/An active movement is required for creator-team assignments/);
});

test("Master variant editor exposes its immutable snapshot history",()=>{
 const ui=read("../components/store/RubiMovementVariantsAdmin.tsx");
 const history=read("../components/store/RubiMovementVariantVersionHistoryAdmin.tsx");
 assert.match(ui,/RubiMovementVariantVersionHistoryAdmin/);
 assert.match(history,/listRubiMovementVariantVersionsAdmin/);
 assert.match(history,/creative_script/);
});

test("restore RPC qualifies identifiers that collide with its OUT parameters",()=>{
 const migration=read("../..//supabase/migrations/20261130150000_rubi_story_logical_archive_restore.sql");
 const start=migration.indexOf("create or replace function public.rubi_restore_movement_version");
 const end=migration.indexOf("$$;",start+10);
 const restore=migration.slice(start,end);
 assert.match(restore,/mv\.id=p_version_id/);
 assert.match(restore,/rm\.id=p_movement_id/);
 assert.match(restore,/max\(mvh\.revision\)/);
 assert.match(restore,/max\(vvh\.revision\)/);
 assert.match(restore,/vv\.id desc/);
 assert.match(restore,/on conflict on constraint rubi_movement_variants_pkey/);
 assert.doesNotMatch(restore,/on conflict\\s*\\(id\\)/i);
 assert.doesNotMatch(restore,/where id=p_version_id/);
});
