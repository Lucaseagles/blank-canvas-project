# Sprint 388 — Referral attribution integrity across authentication callbacks

Date: 2026-12-17  
Status: reconciled code + live production catalog evidence; no production mutation.

## Why this matters

Referral attribution is a foundational identity event. A callback must preserve the source, and the database must prevent duplicate attribution under retries and concurrent requests. Consumer referrals remain distinct from partner-to-customer acquisition and partner recruitment.

## 1. Callback behavior — before and after PR #469

The 2026-12-16 audit found that the initial-session callback did not consistently consume consumer `ref` and `campaign_id` on all authenticated return paths.

**Current main has since received PR #469**, merged as `ceb298e0fcf303d30a4cc77080afdde18426d750`:
- Preserves `partner_ref` separately from consumer `ref`.
- Handles consumer `ref` and `campaign_id` through the OAuth/email-confirmation callback path.
- Reuses the existing consumer referral event mechanism; no new referral table or migration was added.
- CI evidence recorded for the merged commit: Auth Return Flow QA #150, Sprint 33 QA #2500, and E2E Four Profiles #955 passed.

This resolves the specific callback gap documented in the earlier snapshot at code/CI level. Hosted real-account OAuth and email-confirmation homologation remains a separate final validation.

## 2. Live production schema — read-only verification on 2026-12-17

The intended Supabase project was inspected through read-only catalog and SELECT queries. No DDL, data writes, migration application or production mutation was performed.

Verified:
- `public.referral_events` exists and has the expected `invited_user_id` column.
- Production has `ux_referral_events_invited_user`, defined as a **unique partial index** on `invited_user_id` where it is not null.
- The older non-unique `idx_referral_events_invited_user` also exists.
- A live SELECT returned 0 rows in `referral_events`; therefore the duplicate-group query returned 0 groups. This is an empty-table observation, not proof that future callback traffic is already functioning.
- The unique partial index already provides the database-level uniqueness guard in the inspected production database. Do not add a duplicate index or migration without reconciling its origin.

### Important migration drift

The live Supabase migration registry returned latest applied version `20261118001747`. The repository `main` contains later migrations dated December 2026, including consumer purchase-declaration work. Therefore the production migration registry is behind the repository migration history snapshot.

The unique partial index exists in the live catalog, but its exact source migration/version was not established in this read-only pass. Reconcile migration history and schema before any future production deployment; do not assume the registry or repository alone fully describes the production schema.

## 3. Current referral boundaries

### Consumer-to-consumer
- `referrals` and `referral_events` remain the consumer referral mechanism.
- PR #469 callback correction preserves consumer referral context through auth return.
- Registration/activation is not a purchase, paid order, commission or payout.
- The database unique partial index is the final duplicate guard for non-null invited users.

### Partner-to-customer
- `hub_partner_referral_links` and `hub_partner_customer_acquisitions` remain separate.
- Existing policy is immutable first-touch acquisition for 90 days.
- Acquisition is not a paid sale, order or commission.

### Partner-to-partner recruitment
- Recruitment attribution remains a distinct journey.
- Consumer referral codes and customer-acquisition links must not be reused as proof of partner recruitment.
- Approval, team membership, grants and any mentor benefit remain Shadow Master-controlled and require explicit policy.

## 4. Remaining implementation / validation work

1. Trace the production unique index to its migration/source and reconcile it with repository migration history.
2. Reconcile all repository migrations after `20261118001747` against the live production catalog before deploying any of them.
3. Confirm `processReferral` returns a stable/idempotent result on unique conflict and does not overwrite first-touch attribution.
4. Keep password, OAuth, email-confirmation and authenticated deep-link behavior covered by callback contract tests.
5. Complete hosted real-account OAuth/email-confirmation homologation when test accounts and provider configuration are available.
6. Preserve the separation between consumer referrals, partner customer acquisition and partner recruitment.
7. Do not add another unique index, referral ledger, reward ledger or commission ledger.

## 5. Acceptance criteria

- [x] Production unique partial index on non-null `invited_user_id` verified read-only.
- [x] Production referral event table currently has zero rows; duplicate-group query returned zero.
- [x] PR #469 merged callback correction and its three named CI checks passed on the merged commit.
- [ ] Exact migration/source provenance of the production unique index reconciled.
- [ ] Repository-to-production migration drift reconciled before deployment.
- [ ] Hosted OAuth/email-confirmation homologation with real test accounts.
- [ ] Idempotent unique-conflict behavior verified at the function/contract test layer.
- [ ] Consumer referral remains separate from partner acquisition and recruitment.

## 6. Explicit safety boundaries

No production migration, data cleanup, referral reward, partner recruitment payout, sale confirmation, commission or payout was executed or authorized by this audit.
