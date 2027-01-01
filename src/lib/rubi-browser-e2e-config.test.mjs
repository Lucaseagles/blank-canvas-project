import test from "node:test";
import assert from "node:assert/strict";
import {browserTarget,RUBI_BROWSER_PATHS,sameOriginNavigation,externalCheckoutNotPermitted} from "../../scripts/rubi-browser-e2e-config.mjs";
import {readFileSync} from "node:fs";
import {RUBI_TEST_MATRIX,filterRubiBrowserEvidenceForScope,rubiBrowserEvidenceMarkdown} from "../../scripts/rubi-browser-evidence.mjs";

test("Live-browser target must be verified bare HTTPS origin",()=>{
 assert.equal(browserTarget("https://rubi.example.com/"),"https://rubi.example.com");
 assert.equal(browserTarget("http://127.0.0.1:4173"),"http://127.0.0.1:4173");
 assert.equal(browserTarget("http://localhost:4173"),"http://localhost:4173");
 for(const invalid of ["http://rubi.example.com/","https://localhost","https://rubi.example.com/admin","https://rubi.example.com:8080"]){
  assert.throws(()=>browserTarget(invalid));
 }
});
test("Public routes cannot navigate to another origin without explicit user action",()=>{
 assert.equal(sameOriginNavigation("https://rubi.example.com","https://rubi.example.com/hub-shop"),true);
 assert.equal(sameOriginNavigation("https://rubi.example.com","https://external.example.com"),false);
 assert.equal(externalCheckoutNotPermitted("https://supplier.example.com/checkout/1"),true);
});
test("Browser smoke covers guest role boundaries and responsive vitrine without purchases",()=>{
 const src=readFileSync(new URL("../../scripts/rubi-browser.e2e.spec.mjs",import.meta.url),"utf8");
 assert.match(src,/width:390/);
 assert.match(src,/width:1366/);
 for(const role of ["store","videos","wholesale","partner","master"])assert.match(src,new RegExp("RUBI_BROWSER_PATHS\\."+role));
 assert.doesNotMatch(src,/signInWithPassword|completePurchase|placeOrder|cardNumber/);
});


test("P08 branches use prefix-based notification-preference scope",()=>{
  const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
  assert.match(workflow,/startsWith\(github\.head_ref, 'feat\/copy3-p08-'\)/);
  assert.match(workflow,/startsWith\(github\.head_ref, 'fix\/copy3-p08-'\)/);
  assert.match(workflow,/p08_notification_preferences/);
  assert.match(workflow,/P08 notification preference and campaign changes have dedicated integrity/);
  assert.doesNotMatch(workflow,/github\.head_ref == 'fix\/copy3-p08-retention-explicit-choice-20261231'/);
});


test("P08 retention explicit-choice PR uses the notification-preference browser scope",()=>{
 const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
 assert.ok(workflow.includes("fix/copy3-p08-retention-explicit-choice-20261231"));
 assert.match(workflow,/p08_notification_preferences/);
 assert.match(workflow,/P08 Retention Pulse explicit-choice changes have dedicated notification integrity/);
});
test("P09 support admin branch remains mapped in the shared Browser QA workflow",()=>{
 const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
 assert.match(workflow,/p09_support_admin/);
 assert.match(workflow,/startsWith\(github\.head_ref, 'feat\/copy3-p09-'\)/);
 assert.match(workflow,/startsWith\(github\.head_ref, 'fix\/copy3-p09-'\)/);
 assert.match(workflow,/P09 support changes have dedicated integration and regression checks/);
 assert.doesNotMatch(workflow,/github\.head_ref == 'fix\/copy3-p09-owner-human-support-replies-20261231'/);
});

test("P09 public browser workflow reports authenticated support checks as not run, never as passed",()=>{
 const matrix=filterRubiBrowserEvidenceForScope(RUBI_TEST_MATRIX,"p09_support_admin");
 assert.equal(matrix.length,5);
 assert.ok(matrix.every(item=>item.kind==="authenticated_required"));
 const report=rubiBrowserEvidenceMarkdown(matrix,"https://blank-canvas-creator-8535.lovable.app");
 assert.match(report,/P09 ·/);
 assert.match(report,/não autentica consumidores, Owner ou Administrador de Suporte/);
});

test("Copy 3 P07 and P08 branch prefixes receive dedicated authenticated evidence scopes",()=>{
 const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
 assert.match(workflow,/startsWith\(github\.head_ref, 'audit\/copy3-p07-'\)/);
 assert.match(workflow,/startsWith\(github\.head_ref, 'feat\/copy3-p08-'\)/);
 assert.match(workflow,/startsWith\(github\.head_ref, 'fix\/copy3-p08-'\)/);
 assert.match(workflow,/audit\/copy3-p07-\* /);
 assert.match(workflow,/feat\/copy3-p08-\* /);
 assert.match(workflow,/fix\/copy3-p08-\* /);
 const p07=filterRubiBrowserEvidenceForScope(RUBI_TEST_MATRIX,"p07_privacy_transparency");
 const p08=filterRubiBrowserEvidenceForScope(RUBI_TEST_MATRIX,"p08_notification_preferences");
 assert.equal(p07.length,5);
 assert.equal(p08.length,5);
 assert.ok(p07.every(item=>item.kind==="authenticated_required"));
 assert.ok(p08.every(item=>item.kind==="authenticated_required"));
 assert.match(rubiBrowserEvidenceMarkdown(p07,"https://blank-canvas-creator-8535.lovable.app"),/P07 ·/);
 assert.match(rubiBrowserEvidenceMarkdown(p08,"https://blank-canvas-creator-8535.lovable.app"),/P08 ·/);
});


test("Copy 03/09 Sprint Mãe reports all P07-P09 authenticated scenarios as a combined evidence scope",()=>{
 const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
 const evidenceSource=readFileSync(new URL("../../scripts/rubi-browser-evidence.mjs",import.meta.url),"utf8");
 assert.match(workflow,/github\.head_ref == 'audit\/copy3-pilares-07-09-20261229' && 'copy3_all'/);
 assert.match(evidenceSource,/copy3_all:\["p07_","p08_","p09_support_"\]/);
 const matrix=filterRubiBrowserEvidenceForScope(RUBI_TEST_MATRIX,"copy3_all");
 assert.equal(matrix.length,15);
 assert.ok(matrix.every(item=>item.kind==="authenticated_required"));
 assert.ok(matrix.some(item=>item.id==="p07_owner_privacy_audit"));
 assert.ok(matrix.some(item=>item.id==="p08_owner_campaign_approval"));
 assert.ok(matrix.some(item=>item.id==="p09_support_commercial_admin_denied"));
 const report=rubiBrowserEvidenceMarkdown(matrix,"https://blank-canvas-creator-8535.lovable.app");
 assert.match(report,/Pilares 07, 08 e 09/);
 assert.match(report,/P07 ·/);
 assert.match(report,/P08 ·/);
 assert.match(report,/P09 ·/);
 assert.match(report,/15 cenários autenticados/);
 assert.match(report,/todos permanecem pendentes de E2E autenticado/);
 assert.doesNotMatch(report,/\| undefined \|/);
 assert.equal((report.match(/\| not_run \|/g)||[]).length,15);
});
