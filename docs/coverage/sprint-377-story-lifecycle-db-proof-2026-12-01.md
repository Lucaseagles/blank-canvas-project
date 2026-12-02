# Sprint 377 — Story lifecycle database proof

- Criterion target: V1 02.3 (candidate closure from 0.5 to 1.0; not scored by this PR).
- PR classification: coverage-enabling evidence + hardening; score delta 0 until formal matrix acceptance.
- Baseline: canonical score remains 39/48 (81.3%); row-level reconciliation is incomplete.
- Scope: exercise the persisted Story lifecycle using the eligible, disposable approved-product fixture on local Supabase/PostgreSQL only.
- Acceptance: approval pins the current reviewed consumer movement revision and writes its audit event; revocation returns Story to draft, clears the pin and writes its audit event; editing the draft increments the Story revision and records the update; forced audit insertion failure rolls back both approval state and audit event.
- Safety: the smoke runs inside a transaction and rolls back its fixture changes. The trigger is scoped to the exact Story ID and approval event. No remote/production Supabase, real provider checkout, payment, webhook, or commercial event is touched.
- Existing coverage retained: the authenticated browser E2E already exercises movement revision becoming stale and the Story disappearing from the consumer journey on mobile and desktop.
- Remaining external gate: prove the relevant migrations and behavior on the intended non-production Supabase/staging environment before claiming the complete 02.3 rubric. Disposable local CI is necessary evidence, not proof of remote deployment.
- CI: RUBI Local Authenticated E2E — Four Profiles, Hub V1 Integration QA, Sprint 33 QA. Await results on the PR head.
