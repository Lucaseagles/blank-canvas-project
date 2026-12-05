import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildMigrationInventory } from "../../scripts/rubi-migration-release-inventory.mjs";
import { createHash } from "node:crypto";

test("inventory calculates SHA-256 for timestamped SQL after the explicit baseline", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "rubi-migrations-"));
  try {
    const sql = "select 1;\n";
    await writeFile(path.join(directory, "20261118010100_example.sql"), sql);
    await writeFile(path.join(directory, "20261118001747_baseline.sql"), "select 0;\n");
    const result = await buildMigrationInventory({ migrationDirectory: directory });
    assert.equal(result.counts.candidatesAfterBaseline, 1);
    assert.equal(result.candidates[0].sha256, createHash("sha256").update(sql).digest("hex"));
    assert.equal(result.candidates[0].classification, "candidate_after_baseline_requires_history_and_catalog_equivalence_review");
    assert.equal(result.files.length, 2);
    assert.equal(result.files.find((entry) => entry.version === "20261118001747").sha256, createHash("sha256").update("select 0;\n").digest("hex"));
    assert.equal(result.files[1].relationToBaseline, "after");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("inventory exposes duplicate prefixes and never labels them as definitely pending", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "rubi-migrations-"));
  try {
    await writeFile(path.join(directory, "20261118010100_first.sql"), "select 1;");
    await writeFile(path.join(directory, "20261118010100_second.sql"), "select 2;");
    const result = await buildMigrationInventory({ migrationDirectory: directory });
    assert.equal(result.duplicateVersions.length, 1);
    assert.equal(result.safety.prefixIsNotProofOfPendingMigration, true);
    assert.equal(result.safety.noDatabaseConnection, true);
    assert.equal(result.safety.noMigrationExecution, true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("inventory rejects malformed baseline versions", async () => {
  await assert.rejects(
    () => buildMigrationInventory({ migrationDirectory: os.tmpdir(), baselineVersion: "latest" }),
    /14-digit migration version/,
  );
});

test("inventory reports malformed SQL names without hashing them as migrations", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "rubi-migrations-"));
  try {
    await writeFile(path.join(directory, "legacy_setup.sql"), "select 1;");
    await writeFile(path.join(directory, "README.md"), "not a migration");
    await writeFile(path.join(directory, "20261118010100_valid.sql"), "select 2;");
    const result = await buildMigrationInventory({ migrationDirectory: directory });
    assert.deepEqual(result.malformedSqlFiles, ["legacy_setup.sql"]);
    assert.equal(result.counts.sqlFiles, 2);
    assert.equal(result.counts.timestampedFiles, 1);
    assert.equal(result.files.length, 1);
    assert.equal(result.safety.requiresSchemaMigrationsAndCatalogComparison, true);
    assert.equal(result.safety.requiresDisposablePostgresRehearsal, true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
