import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=path=>readFileSync(new URL(path,import.meta.url),"utf8");

test("editorial review transition is gated by the exact latest Master-reviewed evidence revision",()=>{
 const migration=read("../../supabase/migrations/20261202120000_rubi_audience_review_transition_gate.sql");
 const server=read("./rubi-movements.functions.ts");
 const ledger=read("../../supabase/migrations/20261112210000_rubi_audience_evidence_reviews.sql");

 assert.match(migration,/before insert or update on public\\.rubi_movements/);
 assert.match(migration,/new\\.status='review'/);
 assert.match(migration,/old\\.status<>'draft'/);
 assert.match(migration,/old\\.revision/);
 assert.match(migration,/from public\\.rubi_audience_evidence_reviews r/);
 assert.match(migration,/r\\.movement_revision=old\\.revision/);
 assert.match(migration,/latest_outcome<>'document_reviewed'/);
 assert.match(migration,/latest_snapshot is distinct from old\\.evidence_notes/);
 assert.match(migration,/new\\.evidence_notes is distinct from old\\.evidence_notes/);
 assert.match(migration,/Return movement to draft before editing reviewed content/);
 assert.match(migration,/Create movement as draft/);
 assert.match(migration,/security invoker set search_path=''/);
 assert.match(migration,/row_number\\(\\) over\\(order by created_at,id\\)/);
 assert.match(migration,/disable trigger rubi_audience_review_immutable_trg/);
 assert.match(migration,/enable trigger rubi_audience_review_immutable_trg/);
 assert.match(migration,/grant usage,select on sequence/);
 assert.match(migration,/order by r\\.decision_sequence desc/);
 assert.match(migration,/new\\.status:='draft'/);
 assert.match(migration,/old\\.status is distinct from 'review'/);
 assert.match(ledger,/before update or delete/);
 assert.match(server,/rubi_audience_evidence_reviews/);
 assert.match(server,/latest\\?\\.outcome!==\"document_reviewed\"/);
 assert.match(server,/latest\\.evidence_snapshot!==data\\.evidence_notes/);
});

test("review ledger remains documentary and never claims audience validation",()=>{
 const migration=read("../../supabase/migrations/20261202120000_rubi_audience_review_transition_gate.sql");
 assert.match(migration,/does not claim market validation|not market validation/i);
 assert.doesNotMatch(migration,/publishAd|payCommission|confirmedSale|market_validation=true/);
});
