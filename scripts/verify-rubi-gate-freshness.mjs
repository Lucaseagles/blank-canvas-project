import { readFile } from "node:fs/promises";

const path = process.argv[2] ?? "docs/coverage/sprint-381-gate-freshness-snapshot.json";
const snapshot = JSON.parse(await readFile(path, "utf8"));
const expected = ["Hub V1 integration QA", "RUBI Local Authenticated E2E — Four Profiles"];
const fail = (message) => { console.error(`GATE FRESHNESS INVALID: ${message}`); process.exitCode = 1; };
const seenRuns = new Set();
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
console.log(JSON.stringify({status:"fresh",checkedAt:snapshot.checkedAt,prs:snapshot.prs?.length ?? 0,gateRuns:seenRuns.size,documentationOnly:snapshot.prs?.filter(p=>p.requirement==="documentation-only").map(p=>p.number) ?? []},null,2));
