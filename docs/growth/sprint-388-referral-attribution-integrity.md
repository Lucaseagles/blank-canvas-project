# Sprint 388 — Referral attribution integrity across authentication callbacks

Date: 2026-12-16  
Base: `main`  
Status: read-only code/migration audit; no runtime or production mutation.

## Why this matters

Referral attribution is a foundational identity event. If a consumer referral code is lost during OAuth/email confirmation, or a user can receive multiple attribution rows, downstream milestones, ranking, rewards and campaign reporting become unreliable.

## Verified current behavior

### Consumer-to-consumer referral

- `src/routes/auth.tsx` reads `ref` and `campaign_id`.
- Password login explicitly calls `processReferral`.
- Google OAuth callback preserves `ref` and `campaign_id` in its redirect URL.
- The initial-session `useEffect` currently returns early unless `partner_ref`, `returnTo`, or `audience` is present; it does not include `ref` / `campaign_id` in that guard and does not call `processReferral`.
- Therefore a callback that arrives with a consumer referral but without one of those other parameters can skip callback handling; even when the effect runs for another reason, it binds partner acquisition but does not process consumer referral.
- `src/routes/register.tsx` preserves `ref` and `campaign_id` in email confirmation redirect and Google OAuth redirect, and forwards them to `/auth`.
- Thus referral context is carried through the URLs, but not consistently consumed on all authenticated callback paths.

### Referral persistence and idempotency

- `processReferral` verifies the invited user equals the authenticated user, validates the code, rejects self-referral, and inserts a `registered` row into `referral_events`.
- Duplicate handling currently depends on the insert returning a duplicate/unique error.
- Migration `20260824025000_restore_referral_event_schema.sql` creates `referral_events.invited_user_id` and a normal index `idx_referral_events_invited_user`.
- The inspected migration does not create a unique constraint/index for non-null `invited_user_id`.
- A normal index does not prevent concurrent duplicate attribution. The repository search did not locate a later unique index in the inspected migration set; a full migration-chain and production-schema reconciliation is still required before concluding none exists anywhere.
- The invited user FK uses `ON DELETE SET NULL`, so any eventual uniqueness rule must explicitly handle nulls (e.g. unique partial index where invited_user_id is not null) and legacy duplicates must be reconciled safely before deployment.

### Partner-to-customer acquisition is separate

- Partner links and customer acquisitions use `hub_partner_referral_links` and `hub_partner_customer_acquisitions`.
- Their first-touch 90-day behavior remains distinct from consumer-to-consumer referral events.
- Do not unify these tables or reuse consumer referral rows for partner acquisition.
- Do not convert referral registration/activation or customer acquisition into a sale or commission.

## Required implementation sequence

1. Audit the complete migration history and intended production catalog for existing duplicate rows, unique constraints, trigger behavior and RLS.
2. Define immutable first-touch semantics for consumer referrals, including conflict behavior if a user signs up with multiple codes.
3. Safely reconcile historical duplicates in a reviewed migration plan; do not silently delete or reassign attribution.
4. Add database-enforced uniqueness for a non-null invited user, if no equivalent constraint exists, with an explicit preflight duplicate report and safe remediation policy.
5. Make `processReferral` idempotent at the server/database boundary and return the existing attribution for retries.
6. Process the consumer referral on all authenticated callback paths: password login, Google OAuth return, email confirmation and existing authenticated deep-link entry. Keep partner acquisition binding separate.
7. Prevent double processing across React Strict Mode, refresh, callback retries and simultaneous requests; database uniqueness is the final authority.
8. Preserve the original referral and campaign through signup, auth callback and safe internal return navigation.
9. Add contract tests for callback paths, no-code flows, invalid code, self-referral, duplicate retry, concurrent submissions, campaign preservation and partner_ref + consumer ref coexistence.
10. Keep any reward milestone dependent on legitimate eligibility and approved policy; no reward or payout is created merely by callback processing.

## Security and privacy rules

- Authenticated identity comes from the server auth context, never a client-supplied invited user ID.
- The code is only a source claim; it is not a sale, paid order, partner approval or commission.
- A consumer referral and partner customer acquisition may coexist in a URL only if their event types and precedence are explicit and independently validated.
- Do not expose invitee email, phone or raw account identifiers in another user's referral dashboard.
- Preserve the existing Shadow Master-only administration boundary.
- Do not invent rewards, percentages, cash values or legal eligibility.

## Acceptance criteria

- [ ] One immutable consumer referral attribution per authenticated user, enforced in the database.
- [ ] Callback processing is idempotent for password, OAuth and email-confirmation paths.
- [ ] A callback retry never overwrites first-touch attribution.
- [ ] Campaign context is preserved and validated.
- [ ] Consumer referral remains independent from partner-to-customer acquisition.
- [ ] Concurrent requests cannot create multiple attribution rows.
- [ ] Existing historical rows are reconciled only through a reviewed, evidence-based plan.
- [ ] Build, TypeScript, ESLint, referral contract tests, Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E pass on the same HEAD.
- [ ] Production schema/migration application is verified separately; no production writes are part of this audit.

## Out of scope

No production migration, data cleanup, reward issuance, partner recruitment payout, sale confirmation, commission, or new referral ledger.
