import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("./rubi-movement-versions.functions.ts",import.meta.url),"utf8");

test("movement history reads are Owner-only and scoped to the requested movement",()=>{
 assert.match(source,/listRubiMovementVersionsAdmin=createServerFn\(\{method:"POST"\}\)\s*\.middleware\(\[requireOwnerRole\]\)/);
 assert.match(source,/\.from\("rubi_movement_versions"\)[\s\S]*?\.eq\("movement_id",data\.movementId\)/);
 assert.match(source,/\.limit\(50\)/);
});

test("variant history reads are Owner-only and scoped to both variant and parent movement",()=>{
 assert.match(source,/listRubiMovementVariantVersionsAdmin=createServerFn\(\{method:"POST"\}\)\s*\.middleware\(\[requireOwnerRole\]\)/);
 assert.match(source,/\.from\("rubi_movement_variant_versions"\)[\s\S]*?\.eq\("variant_id",data\.variantId\)[\s\S]*?\.eq\("movement_id",data\.movementId\)/);
});

test("archived movement restore is Owner-only, revision-checked and exposes archived rows",()=>{
 assert.match(source,/listRubiArchivedMovementsAdmin=createServerFn\(\{method:"POST"\}\)\s*\.middleware\(\[requireOwnerRole\]\)/);
 assert.match(source,/restoreRubiMovementAdmin=createServerFn\(\{method:"POST"\}\)\s*\.middleware\(\[requireOwnerRole\]\)/);
 assert.match(source,/expectedRevision:z\.number\(\)\.int\(\)\.positive\(\)/);
 assert.match(source,/rubi_restore_movement_version/);
 assert.match(source,/\.eq\("operation","archive"\)/);
});

test("Master UI warns about reversible archive and offers explicit restore",()=>{
 const ui=readFileSync(new URL("../components/store/RubiMovementEngineAdmin.tsx",import.meta.url),"utf8");
 assert.match(ui,/Arquivar este movimento privado/);
 assert.match(ui,/preservados e poderão ser restaurados/);
 assert.match(ui,/restoreMutation\.mutate/);
 assert.match(ui,/RubiMovementVersionHistoryAdmin/);
});
