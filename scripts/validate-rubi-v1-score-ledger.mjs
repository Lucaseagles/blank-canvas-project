import { readFile } from "node:fs/promises";

const ledgerPath = process.argv[2] ?? "docs/coverage/v1-score-ledger.json";
const ledger = JSON.parse(await readFile(ledgerPath, "utf8"));
const fail = (message) => { console.error(`SCORE LEDGER INVALID: ${message}`); process.exitCode = 1; };
const isSha = (value) => typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
const expectedIds = Array.from({ length: 12 }, (_, group) =>
  Array.from({ length: 4 }, (_, item) => `${String(group + 1).padStart(2, "0")}.${item + 1}`),
).flat();

if (ledger.schema !== "rubi-v1-score-ledger/v1") fail("unsupported schema");
if (ledger.denominator !== 48 || !Array.isArray(ledger.criteria) || ledger.criteria.length !== 48) fail("expected exactly 48 criteria");
if (ledger.officialAggregate?.maximum !== 48) fail("official denominator must be 48");

const ids = new Set();
const evidenceKeys = new Set();
let reconciledSum = 0;
let unresolved = 0;
for (const row of ledger.criteria ?? []) {
  if (!row || typeof row !== "object") { fail("criterion row must be an object"); continue; }
  if (!row.id || ids.has(row.id)) fail(`missing or duplicate criterion id: ${row.id}`);
  ids.add(row.id);
  if (row.maximum !== 1) fail(`criterion ${row.id} maximum must be 1`);
  if (!Array.isArray(row.evidence)) fail(`criterion ${row.id} evidence must be an array`);
  if (row.accepted === "n/d") {
    unresolved += 1;
    if (row.state !== "unreconciled") fail(`criterion ${row.id} with n/d must remain unreconciled`);
    if ((row.evidence ?? []).length !== 0) fail(`criterion ${row.id} cannot attach score evidence before reconciliation`);
    continue;
  }
  if (![0, 0.5, 1].includes(row.accepted)) { fail(`criterion ${row.id} accepted must be n/d, 0, 0.5 or 1`); continue; }
  reconciledSum += row.accepted;
  if (row.accepted > 0 && (row.evidence ?? []).length === 0) fail(`criterion ${row.id} has points without evidence`);
  for (const evidence of row.evidence ?? []) {
    if (!evidence || typeof evidence !== "object") { fail(`criterion ${row.id} evidence entry must be an object`); continue; }
    for (const field of ["type", "url"]) if (typeof evidence[field] !== "string" || evidence[field].trim() === "") fail(`criterion ${row.id} evidence missing ${field}`);
    if (!isSha(evidence.headSha)) fail(`criterion ${row.id} evidence headSha must be a full 40-character commit SHA`);
    if (typeof evidence.url === "string" && !evidence.url.startsWith("https://github.com/")) fail(`criterion ${row.id} evidence URL must be a GitHub HTTPS URL`);
    if (!Object.hasOwn(evidence, "pr") || !Object.hasOwn(evidence, "run")) fail(`criterion ${row.id} evidence must explicitly include pr and run (nullable allowed)`);
    if (evidence.pr !== null && (!Number.isInteger(evidence.pr) || evidence.pr < 1)) fail(`criterion ${row.id} evidence PR must be a positive integer or null`);
    if (evidence.run !== null && (!Number.isSafeInteger(evidence.run) || evidence.run < 1)) fail(`criterion ${row.id} evidence run must be a positive safe integer or null`);
    const key = `${evidence.type}|PR:${evidence.pr ?? "none"}|${evidence.headSha}|RUN:${evidence.run ?? "none"}|${evidence.url}`;
    if (evidenceKeys.has(key)) fail(`duplicate evidence without explicit repartition: ${key}`);
    evidenceKeys.add(key);
  }
}
for (const id of expectedIds) if (!ids.has(id)) fail(`missing canonical criterion id: ${id}`);
if (ids.size !== expectedIds.length) fail("criterion IDs must match the canonical 01.1–12.4 matrix");

const aggregate = ledger.officialAggregate?.accepted;
const percent = ledger.officialAggregate?.percent;
const unallocated = ledger.reconciliation?.unallocatedAcceptedAggregate;
if (typeof aggregate !== "number" || !Number.isFinite(aggregate) || aggregate < 0 || aggregate > 48) fail("official aggregate must be a finite number between 0 and 48");
if (typeof percent !== "number" || !Number.isFinite(percent) || Math.abs(percent - (aggregate / 48) * 100) > 1e-9) fail("official aggregate percent must reconcile to accepted / 48");
if (typeof unallocated !== "number" || !Number.isFinite(unallocated) || unallocated < 0 || unallocated > 48) fail("unallocated aggregate must be a finite number between 0 and 48");
if (typeof ledger.reconciliation?.reconciledAcceptedRows !== "number" || Math.abs(ledger.reconciliation.reconciledAcceptedRows - reconciledSum) > 1e-9) fail("reconciledAcceptedRows must match the criterion row sum");
if (Math.abs(reconciledSum + unallocated - aggregate) > 1e-9) fail(`reconciled rows (${reconciledSum}) + explicitly unallocated aggregate (${unallocated}) must equal official aggregate (${aggregate})`);
if (unresolved !== ledger.reconciliation?.unreconciledCriteria) fail("unreconciled criterion count does not match ledger rows");
if (unresolved === 0 && unallocated !== 0) fail("fully reconciled ledger cannot retain unallocated aggregate");
if (unresolved > 0 && ledger.reconciliation?.status !== "partial") fail("unreconciled rows require partial reconciliation status");
console.log(JSON.stringify({status:"valid-with-explicit-unallocated-history",officialAggregate:aggregate,denominator:48,reconciledRowSum:reconciledSum,unallocatedAggregate:unallocated,unreconciledCriteria:unresolved,evidenceRecords:evidenceKeys.size},null,2));
