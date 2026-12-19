import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261214223000_rubi_partner_customer_acquisition.sql", import.meta.url), "utf8");
const priorMigration = readFileSync(new URL("../../supabase/migrations/20261126140000_rubi_partner_customer_acquisition.sql", import.meta.url), "utf8");

test("the corrective acquisition migration revokes earlier broad service_role grants", () => {
  assert.match(priorMigration, /grant all on public\.hub_partner_customer_acquisitions to service_role/i);
  assert.match(migration, /revoke all on public\.hub_partner_customer_acquisitions from public,\s*anon,\s*authenticated,\s*service_role/i);
  assert.match(migration, /grant select on public\.hub_partner_customer_acquisitions to service_role/i);
});

test("acquisition remains private to browser roles and does not create sale or commission evidence", () => {
  assert.match(migration, /alter table public\.hub_partner_customer_acquisitions enable row level security/i);
  assert.match(migration, /revoke all on public\.hub_partner_customer_acquisitions from public,\s*anon,\s*authenticated,\s*service_role/i);
  assert.match(migration, /revoke all on function public\.rubi_bind_partner_customer_acquisition\(uuid,\s*uuid\) from public,\s*anon,\s*authenticated/i);
  assert.match(migration, /grant execute on function public\.rubi_bind_partner_customer_acquisition\(uuid,\s*uuid\) to service_role/i);
  assert.match(migration, /not a sale, payment, order or commission/i);
});
