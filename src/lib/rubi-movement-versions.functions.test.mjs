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
