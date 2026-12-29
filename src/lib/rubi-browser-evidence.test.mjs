import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {RUBI_TEST_MATRIX,summarizeRubiBrowserEvidence,rubiBrowserEvidenceMarkdown,filterRubiBrowserEvidenceForScope} from "../../scripts/rubi-browser-evidence.mjs";
const paths=(p)=>readFileSync(new URL(p,import.meta.url),"utf8");
test("Empty report must not claim a passed browser test",()=>{
 const result=summarizeRubiBrowserEvidence({suites:[]});
 assert.equal(result.length,RUBI_TEST_MATRIX.length);
 assert.ok(result.length >= 30);
 assert.equal(result.every(item=>item.state==="not_run"),true);
 assert.match(rubiBrowserEvidenceMarkdown(result,""),/não configurada/);
 assert.match(rubiBrowserEvidenceMarkdown(result,""),/NÃO podem ser consideradas aprovadas/);
});
test("Mobile and desktop results are classified independently",()=>{
 const report={suites:[{title:"RUBI loja pública — mobile",specs:[
  {title:"vitrine HTTPS renderiza e permite descobrir produtos sem pagamento",tests:[{results:[{status:"passed"}]}]},
  {title:"feed de vídeos pode ser aberto sem confirmar pedidos",tests:[{results:[{status:"failed"}]}]}
 ]},{title:"RUBI loja pública — desktop",specs:[
  {title:"vitrine HTTPS renderiza e permite descobrir produtos sem pagamento",tests:[{results:[{status:"passed"}]}]},
  {title:"feed de vídeos pode ser aberto sem confirmar pedidos",tests:[{results:[{status:"passed"}]}]}
 ]},{title:"RUBI — isolamento sem credenciais",specs:[
  {title:"área Master não libera painel para sessão anônima",tests:[{results:[{status:"passed"}]}]}
 ]}]};
 const x=summarizeRubiBrowserEvidence(report);
 assert.equal(x.find(i=>i.id==="store_mobile")?.state,"passed");
 assert.equal(x.find(i=>i.id==="store_desktop")?.state,"passed");
 assert.equal(x.find(i=>i.id==="video_mobile")?.state,"failed");
 assert.equal(x.find(i=>i.id==="video_desktop")?.state,"passed");
 assert.equal(x.find(i=>i.id==="guest_master")?.state,"passed");
 assert.equal(x.find(i=>i.id==="guest_partner")?.state,"not_run");
 assert.equal(x.find(i=>i.id==="guest_consumer")?.state,"not_run");
});
test("Workflow always uploads evidence even on browser failures",()=>{
 const wf=paths("../../.github/workflows/rubi-browser-qa.yml");
 const config=paths("../../rubi-playwright.config.mjs");
 assert.match(wf,/Generate per-profile evidence matrix/);
 assert.match(wf,/if: always\(\)/);
 assert.match(config,/rubi-browser-results\.json/);
 assert.equal(RUBI_TEST_MATRIX.filter(r=>r.kind==="guest_guard").length,3);
});

test("Nested Playwright JSON suites retain actual browser results",()=>{
 const report={suites:[{title:"scripts/rubi-browser.e2e.spec.mjs",suites:[
  {title:"RUBI loja pública — mobile",specs:[{title:"vitrine HTTPS renderiza e permite descobrir produtos sem pagamento",tests:[{results:[{status:"passed"}]}]}]}
 ]}]};
 assert.equal(summarizeRubiBrowserEvidence(report).find(x=>x.id==="store_mobile")?.state,"passed");
});

test("Pillars 01 to 03 are represented separately in the Preview evidence matrix",()=>{
 const ids=new Set(RUBI_TEST_MATRIX.map(item=>item.id));
 for(const id of ["home_mobile","home_desktop","feed_mobile","feed_desktop","search_mobile","search_desktop","categories_mobile","categories_desktop","categories_keyboard_mobile","categories_keyboard_desktop","products_spa_mobile","products_spa_desktop","products_direct_reload_mobile","products_direct_reload_desktop","products_terminal_mobile","products_terminal_desktop","products_empty_mobile","products_empty_desktop","products_error_mobile","products_error_desktop","products_filter_mobile","products_filter_desktop"]) {
  assert.ok(ids.has(id), `missing browser evidence item: ${id}`);
 }
 const spec=paths("../../scripts/rubi-browser.e2e.spec.mjs");
 assert.ok(spec.includes('main[data-rubi-hydrated="true"]'));
 const evidence=paths("../../scripts/rubi-browser-evidence.mjs");
 assert.match(evidence,/manual_accessibility_reviewed:false/);
 assert.match(rubiBrowserEvidenceMarkdown(summarizeRubiBrowserEvidence({suites:[]}),""),/Acessibilidade manual completa/);
});

 
test("Pull-request QA preserves History, Video Feed and Consumer Loading suites without mixing scopes", () => {
 const workflow=paths("../../.github/workflows/rubi-browser-qa.yml");
 const evidence=paths("../../scripts/rubi-browser-evidence.mjs");
 const config=paths("../../rubi-playwright.config.mjs");
 assert.match(workflow,/RUBI_QA_SCOPE:.*history_alerts/);
 assert.match(workflow,/RUBI_QA_SCOPE:.*consumer_loading/);
 assert.match(workflow,/RUBI_QA_SCOPE:.*video_feed/);
 assert.ok(workflow.includes('scripts/rubi-video-feed.e2e.spec.mjs --grep "Video feed loading"'));
 assert.ok(workflow.includes('scripts/rubi-consumer-loading.e2e.spec.mjs --grep "Consumer loading guards"'));
 assert.match(evidence,/history_alerts:/);
 assert.match(evidence,/consumer_loading:/);
 assert.match(evidence,/video_feed:/);
 assert.ok(RUBI_TEST_MATRIX.filter(item=>item.id.startsWith("video_loading_")).length >= 2);
 assert.ok(RUBI_TEST_MATRIX.some(item=>item.id==="video_dynamic_reveal_desktop"));
 assert.ok(RUBI_TEST_MATRIX.filter(item=>item.id.startsWith("history_alerts_")).length >= 8);
 assert.ok(RUBI_TEST_MATRIX.filter(item=>item.id.startsWith("consumer_loading_")).length >= 2);
 assert.match(config,/history-alerts/);
 assert.match(config,/consumer-loading/);
});

test("Combined consumer loading and video evidence reports both scopes accurately", () => {
 const matrix=RUBI_TEST_MATRIX.filter(item=>item.id.startsWith("consumer_loading_") || item.id.startsWith("video_loading_") || item.id.startsWith("video_dynamic_reveal_"));
 const markdown=rubiBrowserEvidenceMarkdown(matrix,"https://example.invalid");
 assert.match(markdown,/Pilar 04 · Vídeos/);
 assert.match(markdown,/carregamento\/sessão do consumidor/);
});

test("Playwright discovers the isolated History and Alerts regression suite", () => {
 const config=paths("../../rubi-playwright.config.mjs");
 assert.match(config,/testMatch:.*history-alerts/);
});

test("browser QA builds the exact PR revision and validates the published HTTPS deployment before browser tests", () => {
 const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
 const build=workflow.indexOf("name: Build the exact pull request revision");
 const smoke=workflow.indexOf("name: Validate published HTTPS origin and public DNS");
 const browser=workflow.indexOf("name: Execute browser tests against the published HTTPS storefront");
 assert.ok(build>=0&&smoke>build&&browser>smoke,"build, public HTTPS smoke and browser execution must run in order");
 assert.match(workflow,/RUBI_BROWSER_TEST_URL: \$\{\{ vars\.RUBI_STOREFRONT_URL \|\| 'https:\/\/blank-canvas-creator-8535\.lovable\.app' \}\}/);
 assert.match(workflow,/RUBI_STOREFRONT_URL: \$\{\{ vars\.RUBI_STOREFRONT_URL \|\| 'https:\/\/blank-canvas-creator-8535\.lovable\.app' \}\}/);
});

test("browser QA tests the published HTTPS origin and does not depend on local preview credentials", () => {
 const workflow=readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml",import.meta.url),"utf8");
 assert.match(workflow,/Execute browser tests against the published HTTPS storefront/);
 assert.doesNotMatch(workflow,/wrangler@4\.177\.0 dev|127\.0\.0\.1:4173|SUPABASE_SERVICE_ROLE_KEY/);
 assert.match(workflow,/node scripts\/rubi-live-storefront-smoke\.mjs/);
});


test("Public-entry evidence excludes Pillar 04 loading cases outside this browser scope",()=>{
 const scoped=filterRubiBrowserEvidenceForScope(RUBI_TEST_MATRIX,"public_entry");
 assert.equal(scoped.length,18);
 assert.ok(scoped.some(item=>item.id==="video_mobile"));
 assert.ok(scoped.some(item=>item.id==="video_desktop"));
 assert.ok(scoped.every(item=>!item.id.startsWith("video_loading_")&&!item.id.startsWith("video_dynamic_reveal_")));
 assert.ok(scoped.every(item=>item.id.startsWith("home_")||item.id.startsWith("feed_")||item.id.startsWith("search_")||item.id.startsWith("categories_")||item.id.startsWith("store_")||item.id==="video_mobile"||item.id==="video_desktop"||item.id.startsWith("guest_")));
});

test("Achadinhos pull-request gate is focused while full browser coverage remains available outside PRs", () => {
 const workflow=paths("../../.github/workflows/rubi-browser-qa.yml");
 const evidence=paths("../../scripts/rubi-browser-evidence.mjs");
 assert.match(workflow,/RUBI_QA_SCOPE:.*achadinhos/);
 assert.match(workflow,/--grep "Achadinhos SPA"/);
 assert.match(workflow,/else[\s\S]*test --config=rubi-playwright\.config\.mjs/);
 assert.match(evidence,/const prefixes=/);
 assert.match(evidence,/achadinhos:/);
 assert.match(evidence,/history_alerts:/);
 assert.ok(RUBI_TEST_MATRIX.filter(item=>item.id.startsWith("history_alerts_")).length >= 8);
});
