import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(new URL("../..", import.meta.url).pathname);
const validator = path.join(root, "scripts/validate-rubi-v1-score-ledger.mjs");
const freshness = path.join(root, "scripts/verify-rubi-gate-freshness.mjs");
const ledgerSource = path.join(root, "docs/coverage/v1-score-ledger.json");
const gateSource = path.join(root, "docs/coverage/sprint-381-gate-freshness-snapshot.json");

async function runWithTempJson(source, mutate, script) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "rubi-score-ledger-"));
  try {
    const value = JSON.parse(await readFile(source, "utf8"));
    mutate(value);
    const file = path.join(dir, "input.json");
    await writeFile(file, JSON.stringify(value));
    return spawnSync(process.execPath, [script, file], { encoding: "utf8" });
  } finally { await rm(dir, { recursive: true, force: true }); }
}

test("score ledger preserves 39 aggregate without distributing unreconciled history", async () => {
  const result = spawnSync(process.execPath, [validator, ledgerSource], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.officialAggregate, 39);
  assert.equal(parsed.reconciledRowSum, 4.5);
  assert.equal(parsed.unallocatedAggregate, 34.5);
  assert.equal(parsed.unreconciledCriteria, 43);
});

test("score ledger rejects positive points without evidence", async () => {
  const result = await runWithTempJson(ledgerSource, data => { const row=data.criteria.find(x=>x.accepted==="n/d"); row.accepted=0.5; }, validator);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /points without evidence/);
});

test("score ledger rejects duplicated evidence without explicit repartition", async () => {
  const result = await runWithTempJson(ledgerSource, data => { data.criteria.find(x=>x.id==="08.3").evidence.push({...data.criteria.find(x=>x.id==="07.4").evidence[1]}); }, validator);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /duplicate evidence/);
});

test("gate verifier accepts only evidence on the exact PR HEAD", async () => {
  const result = spawnSync(process.execPath, [freshness, gateSource], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
});

test("gate verifier rejects a stale integration HEAD run", async () => {
  const result = await runWithTempJson(gateSource, data => { data.integrationHead.gates[0].headSha="0".repeat(40); }, freshness);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /integration HEAD: stale/);
});

test("gate verifier rejects a stale workflow run", async () => {
  const result = await runWithTempJson(gateSource, data => { data.prs.find(x=>x.number===421).gates[0].headSha="0".repeat(40); }, freshness);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /stale/);
});
