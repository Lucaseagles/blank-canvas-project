# Sprint 370 — reject duplicate movement analytics aggregates

**Base:** `main` after Sprint 369 / PR #402.  
**Criterion:** 08.4 — performance by audience and movement.  
**Classification:** upgrade + coverage enabler. **Score delta: +0.0 pending rubric review and real evidence.**

## Finding

The movement analytics correlation matched aggregate rows with `Array.find`. If the source returned more than one row for the same product/channel/campaign key, the first row was silently selected and its counts could be presented as attributable. The 7-day versus prior-23-day comparison also built Maps from rows without detecting duplicate keys, allowing a last-row-wins overwrite.

## Delivery

- Correlation now collects all matching aggregate rows and fails closed when there is more than one.
- Duplicate plan keys remain ambiguous, as before.
- Ambiguous rows expose no selected traffic counts and no intent/view rate.
- Period comparison detects duplicate keys independently in either window and marks the comparison invalid, with both rates unavailable.
- Regression tests cover duplicated rows, reverse return order, and duplicates in either period.
- Existing controls for partial reports, missing campaigns, impossible counts, and observational-only decisions remain unchanged.

## Evidence boundary

These changes improve attribution integrity. They do not create traffic, validate real audiences, establish statistical significance, prove lift, record paid purchases, or prove sales. A clean observational report is still not a controlled A/B result. Criterion 08.4 remains subject to the complete rubric and independently reviewable real-source evidence.

## Validation and release

The targeted regression is `npm run test:rubi-performance`. The required Sprint 33 QA, Hub V1 Integration QA, authenticated four-profile E2E, TypeScript, lint and build gates must pass on the exact final PR HEAD before merge. Do not merge if a gate is missing or refers to a different SHA.

## Safety

No migrations, Supabase remote changes, provider calls, social publication, payments, commissions, payouts or customer data changes. No synthetic traffic is represented as market evidence.

## Matrix

**+0 points.** 08.4 is not converted by this code-only hardening. Operational V1 aggregate remains **39.0/48 = 81.3%** until a separately accepted criterion closure changes it.
