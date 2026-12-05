import { readFile } from "node:fs/promises";

const ledgerPath = process.argv[2] ?? "docs/coverage/v1-score-ledger.json";
const ledger = JSON.parse(await readFile(ledgerPath, "utf8"));
const fail = (message) => { console.error(`SCORE LEDGER INVALID: ${message}`); process.exitCode = 1; };

if (ledger.schema !== "rubi-v1-score-ledger/v1") fail("unsupported schema");
if (ledger.denominator !== 48 || ledger.criteria?.length !== 48) fail("expected exactly 48 criteria");
const ids = new Set();
const evidenceKeys = new Set();
let reconciledSum = 0;
let unresolved = 0;
for (const row of ledger.criteria ?? []) {
  if (!row.id || ids.has(row.id)) fail(`missing or duplicate criterion id: ${row.id}`);
  ids.add(row.id);
  if (row.maximum !== 1) fail(`criterion ${row.id} maximum must be 1`);
  if (row.accepted === "n/d") { unresolved += 1; continue; }
  if (![0, 0.5, 1].includes(row.accepted)) { fail(`criterion ${row.id} accepted must be n/d, 0, 0.5 or 1`); continue; }
  reconciledSum += row.accepted;
  if (row.accepted > 0 && (!Array.isArray(row.evidence) || row.evidence.length === 0)) fail(`criterion ${row.id} has points without evidence`);
  for (const evidence of row.evidence ?? []) {
    for (const field of ["type", "headSha", "url"]) if (!evidence[field]) fail(`criterion ${row.id} evidence missing ${field}`);
    if (!Object.hasOwn(evidence, "pr") || !Object.hasOwn(evidence, "run")) fail(`criterion ${row.id} evidence must explicitly include pr and run (nullable allowed)`);
    const key = `${evidence.type}|PR:${evidence.pr ?? "none"}|${evidence.headSha}|RUN:${evidence.run ?? "none"}|${evidence.url}`;
    if (evidenceKeys.has(key)) fail(`duplicate evidence without explicit repartition: ${key}`);
    evidenceKeys.add(key);
  }
}
const aggregate = ledger.officialAggregate?.accepted;
const unallocated = ledger.reconciliation?.unallocatedAcceptedAggregate;
if (typeof aggregate !== "number" || !Number.isFinite(aggregate) || aggregate < 0 || aggregate > 48) fail("official aggregate must be a finite number between 0 and 48");
if (ledger.officialAggregate?.maximum !== 48) fail("official denominator must be 48");
if (typeof unallocated !== "number" || unallocated < 0) fail("unallocated aggregate must be a non-negative number");
if (Math.abs(reconciledSum + unallocated - aggregate) > 1e-9) fail(`reconciled rows (${reconciledSum}) + explicitly unallocated aggregate (${unallocated}) must equal official aggregate (${aggregate})`);
if (unresolved !== ledger.reconciliation?.unreconciledCriteria) fail("unreconciled criterion count does not match ledger rows");
if (unresolved === 0 && unallocated !== 0) fail("fully reconciled ledger cannot retain unallocated aggregate");
if (unresolved > 0 && ledger.reconciliation?.status !== "partial") fail("unreconciled rows require partial reconciliation status");
console.log(JSON.stringify({status:"valid-with-explicit-unallocated-history",officialAggregate:aggregate,denominator:48,reconciledRowSum:reconciledSum,unallocatedAggregate:unallocated,unreconciledCriteria:unresolved,evidenceRecords:evidenceKeys.size},null,2));
