# Sprint 397 — Production migration and RLS reconciliation

Date: 2026-12-17  
Project: `heartful-helper-box` (`akfvkjarpgocdsieuvvq`)  
Scope: read-only production catalog, ACL and Supabase advisor review. No production mutation.

## 1. Executive result

The production migration registry contains 219 entries and ends at `20261118001747` (`rubi_profile_privilege_hardening_sprint234`). The repository contains later migrations, including the Creator Studio submission migration dated `20261126130000` and consumer purchase-declaration migration dated `20261215110000`.

This is confirmed migration-history divergence, but it is **not** proof that every later migration is unapplied. Objects may have been introduced by alternate migration versions or manual schema changes. The existing Sprint 281 release manifest remains the controlling evidence register; this sprint adds a current security/ACL snapshot and narrows what can safely be concluded.

## 2. Production facts confirmed read-only

### Migration history

- Remote registry count: 219.
- Latest remote version: `20261118001747`.
- Latest remote migration name: `rubi_profile_privilege_hardening_sprint234`.
- No migration repair, db push, apply_migration or DDL was executed.

### Public schema RLS coverage

A direct catalog query returned:
- 127 ordinary tables in `public`.
- 127/127 have RLS enabled.
- 0/127 have RLS disabled.

### Tables with RLS enabled and no direct policies

Supabase Security Advisor reported 44 `rls_enabled_no_policy` findings. A second catalog query independently counted 44 public tables with RLS enabled and no `pg_policies` rows.

For those 44 tables, effective table-level privileges were checked:
- `anon`: 0 tables with direct SELECT/INSERT/UPDATE/DELETE.
- `authenticated`: 0 tables with direct SELECT/INSERT/UPDATE/DELETE.
- `service_role`: direct table privileges present on all 44.

This is important nuance: **RLS enabled with no policies does not, by itself, demonstrate public exposure**. The inspected table ACLs do not grant direct table access to anon/authenticated for this 44-table set. However, service-role server paths, RPC EXECUTE grants, views, triggers, SECURITY DEFINER functions and indirect access paths still require function-by-function review. Do not add blanket policies merely to silence the advisor; that could expose sensitive commercial, financial, partner or administrative records.

### Representative sensitive tables

The following tables were present, RLS enabled, and had no direct policies; table-level ACLs in the read-only query showed service_role access only:
- `hub_b2b_quote_requests`
- `hub_partner_commission_payouts`
- `hub_partner_confirmed_sales`
- `hub_partner_product_grants`
- `hub_products`
- `hub_suppliers`
- `rubi_creator_prospects`
- `rubi_creator_teams`
- `rubi_movement_distribution`

These are not candidates for public read policies. Application access should continue through verified server/RPC boundaries with least privilege.

## 3. Additional Supabase advisor findings

The read-only Security Advisor snapshot returned:
- 44 `rls_enabled_no_policy` INFO findings.
- 1 `extension_in_public` WARN: `pg_trgm` installed in `public`.
- 1 `auth_leaked_password_protection` WARN: leaked-password protection disabled.

The Performance Advisor snapshot returned:
- Multiple `multiple_permissive_policies` findings, including public/authenticated read policy overlaps on content/catalog tables and duplicate permissive policies on some write actions.
- 18 `duplicate_index` findings, including duplicate indexes in `admin_audit_log`, `analytics_events`, `bridge_videos`, `campaign_products`, `products`, and other tables.

These are review findings, not authorization to make production changes. Some permissive policy pairs may be intentional (e.g. public read plus Owner management); each needs semantic comparison before consolidation. Duplicate indexes require checking index definitions, constraints, query plans, and migration ownership before removing anything.

## 4. Migration release implications

The repository's Sprint 281 migration release manifest documents:
- 294 SQL migration files in its recorded snapshot.
- 58 migration candidates newer than the remote baseline `20261118001747`.
- Several same-version filename collisions.
- Finance migrations with known schema/signature mismatches and missing canonical finance objects in the prior read-only snapshots.
- An explicit rule that filename/version prefix comparison is only a first filter, not proof of application.

The manifest's disposable PostgreSQL run is not a replay from a verified production-equivalent baseline. It therefore cannot certify all 58 candidates as safely deployable or unapplied.

A particularly concrete example: the repository migration `20261126130000_rubi_partner_creator_submissions.sql` exists, but the production public schema inspection did not find `rubi_partner_creator_submissions`. That supports a specific missing-object finding for this table at the time of inspection, not blanket permission to apply all preceding migrations.

## 5. Required next work

### Gate A — Reconstruct migration provenance

For each candidate migration:
1. Calculate SHA-256 from the exact release checkout and record HEAD.
2. Trace Git history including renames/copies and identify duplicate timestamp collisions.
3. Extract all created/altered/dropped objects and dependencies.
4. Compare tables, columns, constraints, indexes, triggers, functions/overloads, grants, RLS and storage objects in production.
5. Classify as equivalent already applied, applied with drift, missing and proven not applied, superseded/duplicate, or indeterminate.

Do not use `migration repair` until the exact DDL equivalence and provenance are proven. Repair changes migration tracking only; it does not apply SQL.

### Gate B — Verify sensitive server boundaries

For the 44 no-policy tables and related RPCs:
- Enumerate all functions, views, triggers and grants that can reach the tables.
- Identify SECURITY DEFINER routines, owner, fixed search_path, EXECUTE ACL and authorization checks.
- Confirm client roles cannot call privileged routines or infer sensitive data through views.
- Verify service-role usage is server-only and no secret key reaches browser bundles.
- Exercise anon, authenticated non-Owner, Owner and service_role in a disposable PostgreSQL 17.6 environment.
- Preserve private server-only access for partner, finance, supplier, creator-team and campaign-control data.

### Gate C — Remediate advisor findings selectively

- Leaked password protection: review Auth configuration and enable through an authorized configuration change after assessing rollout impact.
- `pg_trgm` schema: inspect dependencies and extension support before relocation.
- Multiple permissive policies: compare policy predicates/roles and consolidate only when behavior is equivalent.
- Duplicate indexes: verify exact definitions and constraint backing; remove only through a reviewed migration with query-plan/locking assessment.
- Keep RLS enabled on all exposed public tables.

### Gate D — Safe migration release

- Obtain a production-equivalent, data-scrubbed schema baseline.
- Reconstruct and replay the exact candidate chain on PostgreSQL 17.6 disposable environment.
- Run SQL contract, RLS/ACL, concurrency, rollback and application CI gates on the same HEAD.
- Review backup/restore and rollback.
- Require explicit Owner authorization before production writes.

## 6. Prohibited shortcuts

- Do not blanket-add `USING (true)` policies to clear no-policy findings.
- Do not mark all 58 migrations applied or reverted based on timestamp.
- Do not run `db push`, `migration repair`, manual DDL or replay on production as part of this audit.
- Do not remove duplicate indexes without proving they are not constraint-backed and comparing their exact definitions.
- Do not expose `service_role` or secret keys to client code.
- Do not merge the marketplace `products` catalog with HUB `hub_products`.
- Do not create parallel finance, payout, attribution or order ledgers.

## 7. Acceptance status

- [x] Remote migration registry count and latest version verified.
- [x] Public table RLS coverage verified: 127/127 enabled.
- [x] 44 RLS-enabled/no-policy findings independently counted.
- [x] Direct table ACLs for anon/authenticated/service_role checked for the 44-table set.
- [x] Security and performance advisor findings captured.
- [ ] Complete 58-candidate object/provenance reconciliation.
- [ ] Exact migration baseline exported and verified.
- [ ] Function/view/trigger reachability and SECURITY DEFINER review completed.
- [ ] Disposable PostgreSQL 17.6 replay from production-equivalent baseline.
- [ ] Dynamic role/RLS/ACL and concurrency tests pass.
- [ ] Selective advisor remediation reviewed and tested.
- [ ] Explicit authorization and separately verified production release.

## 8. Conclusion

The database is not simply "open" because 44 tables have no policies: current catalog evidence shows RLS enabled and no direct table privileges for anon/authenticated on those tables. The remaining risk is in privileged server pathways, RPCs, views, function grants, and migration drift, which require a precise audit rather than blanket policy changes.

This sprint delivers a documented, evidence-based release/security gate only. No application runtime capability, schema, data, Auth configuration, extension, policy, index or production setting was changed.


## 9. Focused function and object reconciliation — 2026-12-17

A second read-only catalog pass checked the exact objects expected by four repository migrations and the current public SECURITY DEFINER function inventory.

### Exact object presence

| Repository migration object | Production catalog result |
|---|---|
| `rubi_partner_creator_submissions` table | Missing |
| `rubi_review_partner_creator_submission(uuid,uuid,text,text)` | Missing |
| `hub_partner_customer_acquisitions` table | Missing |
| `rubi_bind_partner_customer_acquisition(uuid,uuid)` | Missing |
| `hub_b2b_quote_requests` table | Present |
| `rubi_update_business_quote_admin_audited(uuid,timestamptz,text,text,uuid)` | Missing |
| `rubi_record_checkout_intent(uuid,text)` | Missing |
| `rubi_submit_consumer_purchase_declaration(uuid,uuid,text)` | Missing |

Interpretation:
- The B2B quote table exists, but the Owner admin mutation RPC from migration `20261126123000` was not found under its exact signature. The existing table is not proof that the full audited admin workflow is deployed.
- Creator Studio submission storage and Owner review RPC from `20261126130000` are absent in the inspected production catalog.
- Partner first-touch customer acquisition storage and binding RPC from `20261126140000` are absent in the inspected production catalog.
- The two consumer checkout intent/declaration RPCs from `20261215110000` are absent in the inspected production catalog.
- This does not establish that every other object in those migrations is absent; only the exact named objects above were checked. It also does not authorize applying any migration before full dependency comparison and rehearsal.

### Public SECURITY DEFINER inventory

A read-only query over `pg_proc` returned:
- 61 public SECURITY DEFINER routines.
- 0 executable by `anon` or `authenticated` according to effective function privilege checks.
- All 61 executable by `service_role`.
- 51 have `search_path=public`; 10 use another explicit configured search_path; 0 lack a function-level search_path configuration.

This narrows the immediate exposure concern: the inspected public SECURITY DEFINER functions are not directly executable by client roles, while service_role has the execution grants. However, a full security review still must inspect function bodies, trigger invocation paths, ownership, grants inherited through roles, and the server-only handling of service_role. A function called by a trigger does not require client EXECUTE permission and must be evaluated through the trigger's table-write authorization path.

The 51 routines using `search_path=public` are candidates for a prioritized hardening review, not automatic defects. Each requires dependency and object-qualification analysis before changing its configuration.

### Revised acceptance status

- [x] Exact presence checked for creator submission table and review RPC.
- [x] Exact presence checked for partner customer acquisition table and binding RPC.
- [x] Exact presence checked for B2B quote table and Owner admin RPC.
- [x] Exact presence checked for consumer checkout-intent and declaration RPCs.
- [x] Public SECURITY DEFINER count and effective EXECUTE privileges checked.
- [ ] Inspect bodies and trigger call paths for the 61 SECURITY DEFINER routines.
- [ ] Prioritize the 51 `search_path=public` routines by sensitive object reachability.
- [ ] Reconcile complete DDL/dependencies for the four named repository migrations.
- [ ] Rehearse exact migration sequence on a production-equivalent disposable PostgreSQL 17.6 baseline.

No database or Auth configuration was changed in this follow-up pass.


## 10. Exact Creator Studio and partner-acquisition migration reconciliation — 2026-12-17

A follow-up comparison used the exact object names from the migration source rather than inferred aliases.

### Creator Studio

- `public.rubi_creator_prospects` exists in production, with the expected prospect/team/review fields.
- `public.rubi_partner_creator_submissions` does not exist in the inspected production catalog.
- `public.rubi_review_partner_creator_submission(uuid,uuid,text,text)` does not exist.
- The repository migration is `20261126130000_rubi_partner_creator_submissions.sql`. It creates private submission storage and an Owner review routine; approval creates a draft video, not a published feed item.
- Therefore, Creator Studio is not wholly absent: prospect management exists, while partner content submission/review persistence is missing from the inspected production schema.

### Partner customer acquisition

- `public.hub_partner_customer_acquisitions` and `public.rubi_bind_partner_customer_acquisition(uuid,uuid)` are absent from the inspected production catalog.
- Two repository migrations define this same logical table and RPC: `20261126140000_rubi_partner_customer_acquisition.sql` and `20261214223000_rubi_partner_customer_acquisition.sql`.
- The later migration narrows its explicit `service_role` table grant to SELECT, but it does not first revoke the ALL grant that the earlier migration gives to `service_role`. If both migrations run in timestamp order, PostgreSQL's additive GRANT behavior means the later SELECT grant does not remove earlier INSERT/UPDATE/DELETE privileges.
- Do not apply either migration or mark either as applied until provenance and exact dependency order are reconciled. A reviewed forward migration or corrected not-yet-released migration chain must explicitly `REVOKE ALL ... FROM service_role` before the intended least-privilege grants, then verify function-owner execution behavior and server reads.

### Corrected scope statement

The exact production findings are:
- Creator prospect pipeline exists; Creator Studio submission table and review RPC are missing.
- Partner referral link/visit evidence exists; first-touch customer acquisition table and binding RPC are missing.
- The two acquisition migrations are not interchangeable snapshots: their `service_role` ACL effects differ, and their sequence currently leaves broader privileges than the later file's stated intent.
- This is a migration-chain defect to fix in source and test on a disposable production-equivalent baseline, not a reason to run SQL against production.

No database, migration registry, grants, policies, or application runtime were changed during this follow-up.
