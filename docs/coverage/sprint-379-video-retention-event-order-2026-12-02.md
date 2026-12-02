# Sprint 379 — video completion ordering hardening

**Base:** `main` at `99ecc797cc51319055e0295142d603497de7223c`  
**Classification:** reliability correction / coverage enabler. V1 score delta: **0** until rubric acceptance and release integration.  
**Scope:** correct the existing authenticated video completion aggregate without creating tables, changing event identity, exposing user records, or claiming causal retention.

## Finding

The existing RPC `public.rubi_variant_video_retention` grouped events by video and authenticated user, then used independent `bool_or(video_start)` and `bool_or(video_complete)` flags. This counted a completion timestamped before a user's first start in the reporting window as a completion among starters.

That metric was user-level co-occurrence within a time window, not proof that completion followed a start.

## Correction

Migration `20261202160000_rubi_video_retention_event_order.sql` replaces the RPC body while preserving:
- function signature and return columns;
- eligible published video + reviewed creative association;
- authenticated-user-only aggregation;
- no user IDs in returned rows;
- `SECURITY INVOKER`, empty search path and least-privilege EXECUTE grants;
- bounded reporting period and result limit.

The revised aggregate computes each user's first start and last completion for the same video in the reporting window. It accepts lowercase event names from the videos feed and uppercase VIDEO_START / VIDEO_COMPLETE names from the product-detail player. A user is counted complete only when a start exists and the last completion is at or after the first start.

This remains a user-level observed completion measure, not session-level watch retention, watch-time coverage, causal A/B evidence, sales, or advertising performance. Events from multiple sessions can still contribute to one user's aggregate; the UI disclaimer must remain explicit.

## Regression coverage

The existing contract test now verifies:
- chronological first-start / last-completion semantics;
- rejection of the previous order-insensitive boolean aggregation;
- authenticated-only aggregation and the existing Owner/server boundary;
- preservation of the historical migration rather than editing applied migration history.

A dedicated npm script was added and wired into Sprint 33 QA.

## Required remaining validation

The PR must pass Hub V1 Integration QA, Sprint 33 QA, and authenticated four-profile E2E on the exact PR HEAD. The disposable PostgreSQL fixture creates its own synthetic movement, records the exact Master document review, creates a reviewed short-video variant, links four disposable videos through the audited Owner RPC, and rolls every row back. It asserts event ordering, both event-name casings, missing-start rejection, cross-user isolation, and aggregate-only output. This behavioral proof remains pending until the workflow executes successfully on the final PR HEAD.

## Criterion impact

- **10.3:** improves integrity of the existing video completion cohort metric; does not prove variant retention, repeat-user cohorts, causal comparisons or full 10.3 acceptance.
- **08.4:** improves trustworthiness of one completion signal; does not prove audience-level performance, impressions, CTR or paid conversion.
- **08.2 / 08.3:** no new audience validation or controlled experiment evidence.
- **V1 score:** +0.0. This is a reliability correction, not a point claim.

## Safety

No production Supabase operation, remote migration, real user event, purchase, checkout, payment, payout, or provider integration was executed. No new PII is exposed. Shadow Master architecture is unchanged.

## Next gate

Add a disposable PostgreSQL behavioral fixture proving:
1. completion before first start is not counted;
2. completion after first start is counted;
3. completion without a start is not counted;
4. another user's events do not change the first user's counts;
5. output contains only aggregate counts and no user identifier.

Then reassess 10.3 without treating this correction as a completed criterion.
