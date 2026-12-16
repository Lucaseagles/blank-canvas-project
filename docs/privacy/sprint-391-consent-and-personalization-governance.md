# Sprint 391 — Consent, analytics and personalization governance

Date: 2026-12-16  
Base: `main` after PR #453 integration.  
Scope: read-only code-path audit and implementation contract. No production writes, migrations or consent behavior changes.

## 1. Executive finding

The current app has useful privacy boundaries (Owner excluded from canonical analytics, explicit category preferences, separate WhatsApp opt-in and social-proof opt-out), but the inspected main code does not show one general analytics/personalization consent control governing all telemetry writers.

This is a material gap to resolve before claiming end-to-end LGPD/privacy readiness. It is not a legal conclusion that every event currently requires consent; each purpose and legal basis must be classified with qualified privacy counsel. The technical system must be capable of honoring the applicable choice and recording the decision.

## 2. Directly inspected code paths

### 2.1 App shell session telemetry
- `src/routes/__root.tsx` creates/reuses `analytics_session_id` and `analytics_anonymous_id` in browser storage.
- It sends `SESSION_START` through RPC `track_event` on first app-shell mount in the session.
- The inspected code does not read a global analytics preference before creating IDs or emitting the event.

### 2.2 Popup timing telemetry
- `src/components/PopupTimingController.tsx` creates/reuses session ID and emits `POPUP_TIMING_TRIGGER` for store entry, product view, affiliate return, exit intent and browsing time.
- The inspected component does not read a global preference before the RPC call.
- It also stores a cooldown timestamp in localStorage. A future privacy implementation must distinguish functional UI state from tracking identifiers and retention.

### 2.3 Canonical analytics writer
- `src/lib/analytics.ts::trackEvent` excludes Owner accounts, creates/reuses anonymous/session IDs and inserts events.
- No general consent/opt-out check is present in this file.
- `trackOutboundClick` delegates to this writer and stores only destination host, not the raw URL; preserve that minimization.

### 2.4 Personalization signals
- `src/lib/personalization.functions.ts::updateInterestScore` verifies optional user identity, inserts an analytics event, changes `user_interests` and may award points for video completion.
- Telemetry, recommendation profile mutation and gamification are currently coupled in one handler. These purposes must be separable: disabling optional analytics must not accidentally block a user-requested feature or a valid reward transaction.
- `getPersonalizedFeed` uses explicit `user_preferences.preferred_categories` to fill relevance slots and does not derive category targeting from behavioral scores when explicit preferences are absent. Preserve this consent-first behavior.
- The feed reads `content_affinity_log` to add an affinity indicator; this is not proof that behavioral `user_interests` drives product ranking.

### 2.5 Other direct event writers
- `src/lib/social-cross-promo.functions.ts::trackFollowIntent` writes `FOLLOW_CLICK` directly via service role.
- `src/lib/rubi-onboarding-quiz.functions.ts` writes affiliate application telemetry after successful onboarding. Telemetry failure is intentionally non-blocking.
- The previous inventory also identified `PopupTimingController`, app shell RPC and other server writers. A repository-wide call graph is required before declaring every writer governed.

### 2.6 Existing narrower privacy controls
- `profiles.whatsapp_opt_in` and RPC `set_whatsapp_opt_in` are specific to WhatsApp communication; they are not general analytics consent.
- `user_preferences.show_in_social_proof` / social-proof opt-out controls public social-proof visibility; they are not general telemetry consent.
- Push and retention preferences are channel/product settings, not general analytics consent.
- Explicit preferred categories are personalization inputs, not an opt-out for event collection.

## 3. What must be designed before implementation

1. Create an event-purpose inventory: event name, source/writer, data fields, identity level, purpose, recipients, retention, legal basis, whether essential/optional, and deletion/export implications.
2. Separate necessary service/security events from optional analytics, marketing attribution, personalization profiling, gamification and social proof. Do not use one ambiguous toggle for all.
3. Determine the lawful basis and notice/consent requirements per purpose with privacy counsel. Do not infer consent from login, onboarding completion, a WhatsApp opt-in or category selection.
4. Define anonymous and authenticated behavior when optional analytics is declined, including no creation/read/write of analytics identity keys where not necessary.
5. Define preference states: unknown/not yet asked, accepted, declined, withdrawn, and policy/version timestamp. Avoid treating missing row as consent.
6. Define server-side enforcement so client omission or a modified browser cannot bypass the preference for authenticated users.
7. Ensure anonymous events follow the applicable consent/notice behavior without using a persistent identifier before the relevant permission.
8. Separate analytics collection from user-requested functions: favorites, explicit category preferences, video playback, purchase declarations and security/audit records must not be silently disabled by an analytics toggle.
9. Define data subject access, export, deletion/erasure or anonymization and retention for `analytics_events`, `user_interests`, `recently_shown`, `content_affinity_log` and derived profiles.
10. Review downstream workers, popup decisions, campaign attribution and recommendation queries so withdrawn preferences take effect promptly.
11. Preserve audit integrity without storing secrets or excessive personal data.
12. Document policy/version, copy, default state, UI placement, re-prompt rules and accessible controls.

## 4. Premium 1 consumer experience

- Add a calm, understandable privacy and discovery-preferences area, not a wall of legal text or alarming banners.
- Explain in plain Portuguese what is used for product recommendations, analytics, notifications, social proof and WhatsApp separately.
- Let users change choices later from their profile.
- Keep category/marketplace preferences distinct from behavioral profiling.
- Show effective state, save confirmation, loading/error and a simple way to withdraw optional choices.
- Do not make account access or essential shopping dependent on optional marketing consent.
- Do not add new visible controls until the underlying behavior and server enforcement exist.

## 5. Implementation sequence

1. Build and review a complete telemetry writer/call-site inventory.
2. Approve event-purpose and data-retention matrix with privacy/legal review.
3. Select minimal existing profile/preference storage if suitable; inspect schema, RLS and migrations first. Do not create a duplicate consent ledger if an adequate structure exists.
4. Add a versioned consent contract and server-side enforcement for each event purpose.
5. Update app shell, popup timing, canonical analytics, personalization and direct writers consistently.
6. Decouple analytics events from user-interest updates and gamification side effects.
7. Implement profile controls and accessible notice with correct defaults and versioning.
8. Add automated tests for unknown/declined/accepted/withdrawn, anonymous/authenticated, Owner exclusion, direct writers, callback/session reload, server bypass attempts, deletion/export and downstream behavior.
9. Verify privacy enforcement against production schema only after explicit migration authorization; no production mutation in this sprint.
10. Complete human/privacy review and real hosted-app homologation.

## 6. Acceptance criteria

- [ ] Every event writer is inventoried and classified by purpose.
- [ ] Missing consent is never silently interpreted as permission for optional processing.
- [ ] Consent and withdrawal are versioned and enforced server-side.
- [ ] All anonymous ID creation and session telemetry respect the approved policy.
- [ ] Popup timing and direct service-role writers respect the same policy.
- [ ] User-requested core features remain functional when optional analytics is declined.
- [ ] Recommendation preferences and behavioral profiling are distinct and transparent.
- [ ] WhatsApp, push, social proof and analytics controls remain independent where their purposes differ.
- [ ] Retention, export, deletion/anonimization and derived-interest cleanup are documented and tested.
- [ ] No consent UI claims a control works before its backend enforcement exists.
- [ ] Build, TypeScript, ESLint, Hub V1 QA, Sprint 33 QA, local authenticated four-profile E2E and privacy contract tests pass on the same HEAD.
- [ ] Production schema and migration status are independently verified; no production write is part of this audit.

## 7. Non-goals / safeguards

- No legal advice or definitive legal conclusion.
- No blanket blocking of all analytics without purpose classification.
- No inference that WhatsApp consent authorizes analytics, or vice versa.
- No behavioral targeting based on inferred sensitive categories.
- No new tracking IDs, tables, ledgers or duplicate consent stores without schema audit.
- No production migration, data deletion, profile reset or tracking change in this documentation-only sprint.
