import test from "node:test";
import assert from "node:assert/strict";
import {correlateMovementTraffic,percentOfIntentToView,summarizeMovementVariants,assessRubiVariantDecisionReadiness,preflightRubiExperimentTraffic,summarizeRubiTrackingCoverage,compareRubiMovementPeriods} from "./rubi-movement-performance.ts";
const product="00000000-0000-4000-8000-000000000001";
test("never converts absence of traffic into a success rate",()=>{
 assert.equal(percentOfIntentToView(0,0),null);
 assert.equal(percentOfIntentToView(5,20),25);
 assert.equal(percentOfIntentToView(1,3),33.3);
});
test("matches only correct product, channel and campaign",()=>{
 const plans=[{id:"p1",variant_id:"v1",channel:"instagram",campaign:"a",status:"planned"}];
 const traffic=[
  {productId:"other",channel:"instagram",campaign:"a",viewEvents:999,viewSessions:500,checkoutIntents:50},
  {productId:product,channel:"tiktok",campaign:"a",viewEvents:999,viewSessions:500,checkoutIntents:50},
  {productId:product,channel:"instagram",campaign:"a",viewEvents:10,viewSessions:8,checkoutIntents:2}
 ];
 const row=correlateMovementTraffic(product,plans,traffic)[0];
 assert.equal(row?.viewEvents,10);assert.equal(row?.checkoutIntents,2);assert.equal(row?.intentPerViewPercent,20);
});
test("campaign duplicates do not claim variant attribution",()=>{
 const plans=[
  {id:"p1",variant_id:"v1",channel:"instagram",campaign:"same",status:"planned"},
  {id:"p2",variant_id:"v2",channel:"instagram",campaign:"same",status:"planned"}
 ];
 const rows=correlateMovementTraffic(product,plans,[{productId:product,channel:"instagram",campaign:"same",viewEvents:100,viewSessions:50,checkoutIntents:10}]);
 assert.equal(rows[0]?.ambiguousAttribution,true);
 assert.equal(rows[1]?.intentPerViewPercent,null);
});

test("variant summaries exclude ambiguous and unobserved campaigns from totals",()=>{
 const plans=[
  {id:"p1",variant_id:"v1",channel:"instagram",campaign:"unique",status:"manually_published"},
  {id:"p2",variant_id:"v1",channel:"tiktok",campaign:"missing",status:"planned"},
  {id:"p3",variant_id:"v1",channel:"instagram",campaign:"shared",status:"planned"},
  {id:"p4",variant_id:"v2",channel:"instagram",campaign:"shared",status:"planned"},
  {id:"p5",variant_id:"v2",channel:"tiktok",campaign:"second",status:"manually_published"}
 ];
 const traffic=[
  {productId:product,channel:"instagram",campaign:"unique",viewEvents:20,viewSessions:15,checkoutIntents:4},
  {productId:product,channel:"instagram",campaign:"shared",viewEvents:100,viewSessions:50,checkoutIntents:40},
  {productId:product,channel:"tiktok",campaign:"second",viewEvents:10,viewSessions:8,checkoutIntents:2}
 ];
 const result=summarizeMovementVariants(correlateMovementTraffic(product,plans,traffic));
 const first=result.find(row=>row.variantId==="v1");
 const second=result.find(row=>row.variantId==="v2");
 assert.equal(first?.observedCampaigns,1);
 assert.equal(first?.unobservedCampaigns,1);
 assert.equal(first?.ambiguousCampaigns,1);
 assert.equal(first?.viewEvents,20);
 assert.equal(first?.checkoutIntents,4);
 assert.equal(first?.intentPerViewPercent,20);
 assert.equal(second?.viewEvents,10);
 assert.equal(second?.ambiguousCampaigns,1);
 assert.equal(second?.intentPerViewPercent,20);
});
test("variant with no trustworthy observations has no conversion ratio",()=>{
 const result=summarizeMovementVariants(correlateMovementTraffic(product,
  [{id:"p0",variant_id:"v3",channel:"instagram",campaign:"absent",status:"planned"}],[]));
 assert.equal(result[0]?.unobservedCampaigns,1);
 assert.equal(result[0]?.intentPerViewPercent,null);
});

test("decision support never declares A/B winner from observational or partial traffic",()=>{
 const summaries=[
 {variantId:"v0",observedCampaigns:0,ambiguousCampaigns:0,unobservedCampaigns:1,viewEvents:0,checkoutIntents:0,intentPerViewPercent:null},
 {variantId:"v1",observedCampaigns:1,ambiguousCampaigns:0,unobservedCampaigns:0,viewEvents:50,checkoutIntents:5,intentPerViewPercent:10},
 {variantId:"v2",observedCampaigns:1,ambiguousCampaigns:1,unobservedCampaigns:0,viewEvents:100,checkoutIntents:20,intentPerViewPercent:20}
 ];
 const complete=assessRubiVariantDecisionReadiness(summaries,false);
 assert.deepEqual(complete.map(x=>x.status),["no_observations","observational_only","incomplete_attribution"]);
 assert.match(complete[1].reason,/não há vencedor A\/B/);
 const partial=assessRubiVariantDecisionReadiness(summaries,true);
 assert.equal(partial[1].status,"incomplete_attribution");
 assert.equal(partial[0].intentPerViewPercent,null);
});

test("future A/B traffic preflight rejects ambiguous, partial and implausible events",()=>{
 const clean=[
 {variantId:"a",observedCampaigns:1,ambiguousCampaigns:0,unobservedCampaigns:0,viewEvents:30,checkoutIntents:4,intentPerViewPercent:13.3},
 {variantId:"b",observedCampaigns:1,ambiguousCampaigns:0,unobservedCampaigns:0,viewEvents:40,checkoutIntents:5,intentPerViewPercent:12.5}
 ];
 const accepted=preflightRubiExperimentTraffic(clean,false);
 assert.equal(accepted.readyForDesign,true);
 assert.match(accepted.blockers.join(" "),/alocação controlada/);
 assert.equal(preflightRubiExperimentTraffic(clean,true).readyForDesign,false);
 assert.equal(preflightRubiExperimentTraffic([{...clean[0],ambiguousCampaigns:1},clean[1]],false).readyForDesign,false);
 assert.equal(preflightRubiExperimentTraffic([{...clean[0],unobservedCampaigns:1},clean[1]],false).readyForDesign,false);
 assert.equal(preflightRubiExperimentTraffic([{...clean[0],checkoutIntents:999},clean[1]],false).readyForDesign,false);
 assert.equal(preflightRubiExperimentTraffic([clean[0]],false).readyForDesign,false);
});

test("tracking coverage excludes ambiguous and missing campaigns; partial remains unknown",()=>{
 const summaries=[{variantId:"a",observedCampaigns:2,ambiguousCampaigns:1,unobservedCampaigns:1,viewEvents:10,checkoutIntents:2,intentPerViewPercent:20}];
 assert.equal(summarizeRubiTrackingCoverage(summaries,false).coveragePercent,50);
 assert.equal(summarizeRubiTrackingCoverage(summaries,true).coveragePercent,null);
 assert.equal(summarizeRubiTrackingCoverage([],false).coveragePercent,null);
 assert.equal(summarizeRubiTrackingCoverage(summaries,false).status,"needs_attention");
});

test("7-day versus preceding 23-day event comparison never invents a growth rate",()=>{
 const old={productId:product,channel:"instagram",campaign:"test",viewEvents:100,viewSessions:70,checkoutIntents:20};
 const week={...old,viewEvents:30,viewSessions:20,checkoutIntents:6};
 const result=compareRubiMovementPeriods([old],[week],product,false)[0];
 assert.equal(result.quality,"comparable");
 assert.equal(result.recentViews,30);
 assert.equal(result.priorViews,70);
 assert.equal(result.recentRate,20);
 assert.equal(result.priorRate,20);
 assert.equal(compareRubiMovementPeriods([old],[week],product,true)[0].quality,"invalid");
 assert.equal(compareRubiMovementPeriods([old],[{...week,viewEvents:101}],product,false)[0].quality,"invalid");
 const recentOnly=compareRubiMovementPeriods([{...old,productId:"other"}],[week],product,false);
 assert.equal(recentOnly.length,1);
 assert.equal(recentOnly[0].quality,"unobserved");
 assert.equal(recentOnly[0].recentRate,null);
 assert.equal(recentOnly[0].priorRate,null);
});

test("duplicate aggregate rows for one product/channel/campaign fail closed",()=>{
 const plans=[{id:"p1",variant_id:"v1",channel:"instagram",campaign:"dup",status:"manually_published"}];
 const duplicateRows=[
  {productId:product,channel:"instagram",campaign:"dup",viewEvents:10,viewSessions:8,checkoutIntents:1},
  {productId:product,channel:"instagram",campaign:"dup",viewEvents:999,viewSessions:700,checkoutIntents:600}
 ];
 const row=correlateMovementTraffic(product,plans,duplicateRows)[0];
 assert.equal(row.ambiguousAttribution,true);
 assert.equal(row.viewEvents,0);
 assert.equal(row.viewSessions,0);
 assert.equal(row.checkoutIntents,0);
 assert.equal(row.intentPerViewPercent,null);
});
test("duplicate aggregate rows are never selected by return order",()=>{
 const plans=[{id:"p1",variant_id:"v1",channel:"instagram",campaign:"dup",status:"manually_published"}];
 const first={productId:product,channel:"instagram",campaign:"dup",viewEvents:10,viewSessions:8,checkoutIntents:1};
 const second={...first,viewEvents:999,viewSessions:700,checkoutIntents:600};
 const forward=correlateMovementTraffic(product,plans,[first,second])[0];
 const reverse=correlateMovementTraffic(product,plans,[second,first])[0];
 assert.equal(forward.ambiguousAttribution,true);
 assert.equal(reverse.ambiguousAttribution,true);
 assert.equal(forward.intentPerViewPercent,null);
 assert.equal(reverse.intentPerViewPercent,null);
 assert.equal(forward.viewEvents,reverse.viewEvents);
});

test("period comparison rejects duplicate aggregate keys in either window",()=>{
 const base={productId:product,channel:"instagram",campaign:"duplicate-period",viewEvents:100,viewSessions:70,checkoutIntents:20};
 const recent={...base,viewEvents:30,viewSessions:20,checkoutIntents:6};
 const duplicatedMonth=compareRubiMovementPeriods([base,{...base,viewEvents:999}],[recent],product,false)[0];
 const duplicatedWeek=compareRubiMovementPeriods([base],[recent,{...recent,viewEvents:999}],product,false)[0];
 assert.equal(duplicatedMonth.quality,"invalid");
 assert.equal(duplicatedMonth.recentRate,null);
 assert.equal(duplicatedMonth.priorRate,null);
 assert.equal(duplicatedWeek.quality,"invalid");
 assert.equal(duplicatedWeek.recentRate,null);
 assert.equal(duplicatedWeek.priorRate,null);
});

test("period comparison treats a missing recent aggregate as unobserved, not zero",()=>{
 const month={productId:product,channel:"instagram",campaign:"missing-recent",viewEvents:100,viewSessions:70,checkoutIntents:20};
 const result=compareRubiMovementPeriods([month],[],product,false)[0];
 assert.equal(result.quality,"unobserved");
 assert.equal(result.recentRate,null);
 assert.equal(result.priorRate,null);
});

test("period comparison surfaces recent-only campaigns as unobserved",()=>{
 const recent={productId:product,channel:"tiktok",campaign:"recent-only",viewEvents:30,viewSessions:20,checkoutIntents:6};
 const result=compareRubiMovementPeriods([], [recent], product, false)[0];
 assert.equal(result.quality,"unobserved");
 assert.equal(result.recentRate,null);
 assert.equal(result.priorRate,null);
});

test("period comparison preserves comparable results when both windows contain the campaign",()=>{
 const month={productId:product,channel:"instagram",campaign:"fully-observed",viewEvents:100,viewSessions:70,checkoutIntents:20};
 const recent={...month,viewEvents:30,viewSessions:20,checkoutIntents:6};
 const result=compareRubiMovementPeriods([month],[recent],product,false)[0];
 assert.equal(result.quality,"comparable");
 assert.equal(result.recentRate,20);
 assert.equal(result.priorRate,20);
});
