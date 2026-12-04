import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const DEFAULT_BASELINE = "20261118001747";
const MIGRATION_PATTERN = /^(\d{14})_(.+)\.sql$/;

export async function buildMigrationInventory({
  migrationDirectory = path.resolve("supabase/migrations"),
  baselineVersion = DEFAULT_BASELINE,
  gitHead = process.env.GITHUB_SHA ?? null,
} = {}) {
  if (!/^\d{14}$/.test(baselineVersion)) {
    throw new TypeError("baselineVersion must be a 14-digit migration version");
  }

  const directoryEntries = await readdir(migrationDirectory, { withFileTypes: true });
  const sqlNames = directoryEntries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort();

  const candidates = [];
  const malformed = [];
  const versions = new Map();

  for (const file of sqlNames) {
    const match = MIGRATION_PATTERN.exec(file);
    if (!match) {
      malformed.push(file);
      continue;
    }

    const [, version] = match;
    const group = versions.get(version) ?? [];
    group.push(file);
    versions.set(version, group);

    if (version <= baselineVersion) continue;

    const fullPath = path.join(migrationDirectory, file);
    const [content, fileStats] = await Promise.all([
      readFile(fullPath),
      stat(fullPath),
    ]);
    candidates.push({
      version,
      file,
      sha256: createHash("sha256").update(content).digest("hex"),
      bytes: fileStats.size,
      classification: "candidate_after_baseline_requires_history_and_catalog_equivalence_review",
    });
  }

  const duplicateVersions = [...versions.entries()]
    .filter(([, files]) => files.length > 1)
    .map(([version, files]) => ({ version, files: [...files].sort() }));

  return {
    schema: "rubi-migration-release-inventory/v1",
    baseline: {
      version: baselineVersion,
      meaning: "last production history version supplied by the release operator",
    },
    gitHead,
    counts: {
      sqlFiles: sqlNames.length,
      timestampedFiles: sqlNames.length - malformed.length,
      malformedSqlFiles: malformed.length,
      candidatesAfterBaseline: candidates.length,
      duplicateVersionGroups: duplicateVersions.length,
    },
    candidates,
    duplicateVersions,
    malformedSqlFiles: malformed,
    safety: {
      prefixIsNotProofOfPendingMigration: true,
      noDatabaseConnection: true,
      noMigrationExecution: true,
      noMigrationRepair: true,
      requiresSchemaMigrationsAndCatalogComparison: true,
      requiresDisposablePostgresRehearsal: true,
    },
  };
}

if (import.meta.url === new URL(process.argv[1], "file:").href) {
  const baselineVersion = process.argv[2] ?? DEFAULT_BASELINE;
  const inventory = await buildMigrationInventory({ baselineVersion });
  process.stdout.write(`${JSON.stringify(inventory, null, 2)}\n`);
}
