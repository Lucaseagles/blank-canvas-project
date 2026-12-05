import { readFile } from "node:fs/promises";

const path = process.argv[2] ?? "docs/coverage/sprint-381-gate-freshness-snapshot.json";
const snapshot = JSON.parse(await readFile(path, "utf8"));
const expected = ["Hub V1 integration QA", "RUBI Local Authenticated E2E — Four Profiles"];
const fail = (message) => { console.error(`GATE FRESHNESS INVALID: ${message}`); process.exitCode = 1; };
const seenRuns = new Set();
const integrationHead = snapshot.integrationHead;
if (!integrationHead || !/^[0-9a-f]{40}$/.test(integrationHead.headSha ?? "") || !Array.isArray(integrationHead.gates)) fail("integrationHead requires a full HEAD SHA and gate list");
for (const name of ["Hub V1 integration QA", "RUBI Local Authenticated E2E — Four Profiles", "Sprint 33 QA", "RUBI V1 score ledger integrity"]) {
  const matches = (integrationHead?.gates ?? []).filter(g => g.name === name);
  if (matches.length !== 1) { fail(`integration HEAD: expected exactly one ${name} run`); continue; }
  const gate = matches[0];
  if (gate.headSha !== integrationHead.headSha) fail(`integration HEAD: stale ${name} run HEAD ${gate.headSha}; integration HEAD is ${integrationHead.headSha}`);
  if (gate.conclusion !== "success") fail(`integration HEAD: ${name} conclusion is ${gate.conclusion}`);
  if (!Number.isInteger(gate.run) || !gate.url) fail(`integration HEAD: ${name} requires run id and URL`);
  if (seenRuns.has(gate.run)) fail(`duplicate workflow run id ${gate.run}`);
  seenRuns.add(gate.run);
}
for (const pr of snapshot.prs ?? []) {
  if (!Number.isInteger(pr.number) || !/^[0-9a-f]{40}$/.test(pr.headSha ?? "")) { fail("PR snapshot requires number and full HEAD SHA"); continue; }
  if (pr.requirement === "documentation-only") {
    if ((pr.gates ?? []).length !== 0) fail(`PR #${pr.number}: documentation-only entry unexpectedly contains gates`);
    continue;
  }
  const gates = pr.gates ?? [];
  for (const name of expected) {
    const matches = gates.filter(g => g.name === name);
    if (matches.length !== 1) { fail(`PR #${pr.number}: expected exactly one ${name} run`); continue; }
    const gate = matches[0];
    if (gate.headSha !== pr.headSha) fail(`PR #${pr.number}: stale ${name} run HEAD ${gate.headSha}; PR HEAD is ${pr.headSha}`);
    if (gate.conclusion !== "success") fail(`PR #${pr.number}: ${name} conclusion is ${gate.conclusion}`);
    if (!Number.isInteger(gate.run) || !gate.url) fail(`PR #${pr.number}: ${name} requires run id and URL`);
    if (seenRuns.has(gate.run)) fail(`duplicate workflow run id ${gate.run}`);
    seenRuns.add(gate.run);
  }
}
if (process.exitCode) process.exit(process.exitCode);
console.log(JSON.stringify({status:"fresh",checkedAt:snapshot.checkedAt,prs:snapshot.prs?.length ?? 0,gateRuns:seenRuns.size,integrationHead:integrationHead.headSha,documentationOnly:snapshot.prs?.filter(p=>p.requirement==="documentation-only").map(p=>p.number) ?? []},null,2));
