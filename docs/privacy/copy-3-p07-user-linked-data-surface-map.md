# Copy 03/09 — P07 user-linked data surface map

**Base:** Sprint Mãe #624 at `d69840c69041d5c9d9a45e462e1b8d97b34d89ed`  
**Scope:** read-only inventory from the generated Supabase TypeScript schema plus already-reviewed Copy 3 privacy findings.  
**Status:** implementation prerequisite; this document does not claim a complete LGPD export or authorize deletion.

## Why this map exists

The current profile route proves editing of `profiles.display_name` and explicit discovery preferences. It does not prove a complete copy/export, broad correction, account closure, or purpose-versioned consent journey. Before exposing those actions, the application must know which records are linked to a consumer, which records are derived, which are shared/third-party, and which must not be deleted or exported as raw secrets.

The list below is extracted from `src/integrations/supabase/types.ts` at the base SHA. It is a **code-schema candidate inventory**, not a live production catalog: generated types can be stale or omit tables, views, Storage objects, Auth internals, external providers and untyped `as any` queries.

## User-linked surfaces visible in generated types

| Surface | Fields / data represented | Classification and export guard |
|---|---|---|
| `profiles` | display name, city/state, account flags, tier/referral counters, WhatsApp opt-in metadata | Consumer profile data. Exclude internal role/ban controls from ordinary consumer export or expose only the consumer-safe subset. |
| `user_preferences` | chosen categories/marketplaces, price range, social-proof setting | Explicit preferences; keep separate from inferred interests and consent. |
| `commercial_profiles` | consumer/merchant/partner identity and status (known from existing migration and profile audit) | Separate commercial identity; include only the caller's own records and redact business verification material pending policy. Not present in the generated type list at this SHA. |
| `favorites` | product and Hub product references, creation time | Consumer-saved items; export references and safe product labels, not private supplier/checkout data. |
| `browsing_history` | product, device type, duration, viewed time | Behavioral history; classify purpose and retention before export/erasure behavior. |
| `recently_shown` | product and shown time | Derived/recommendation state; distinguish from deliberate favorites. |
| `hidden_from_recently_viewed` | hidden product/video references and time | Consumer display preference/history. |
| `search_history` | query, result count, timestamp | Search history; a narrow own-row delete policy exists, but that is not account-wide erasure. |
| `user_interests` | category and score | Inferred behavioral profile; do not represent as a declared preference. |
| `content_affinity_log` | content ID, affinity score, notification flag | Derived affinity; export only with explanation and purpose classification. |
| `analytics_events` | event, anonymous/session IDs, product/category/campaign/source and metadata | Telemetry may contain indirect identifiers and arbitrary metadata. Requires event-level minimization and purpose/retention rules; do not dump raw metadata indiscriminately. |
| `popup_events` | popup rule, event type, timestamp | Behavioral telemetry; purpose classification required. |
| `ab_assignments` | experiment, variant, assignment time | Experiment assignment; identify whether it is still active and whether it contains personal profiling. |
| `notifications` | type, title/body, product, read state and time | Consumer inbox content; own rows only. |
| `notification_preferences` | Push/retention choices, frequency, timestamps | Consumer settings; server-managed `last_retention_sent_at` is not a consumer-editable preference. |
| `notification_logs` | status, payload, error, type, timestamps | Operational logs; payload may contain other people's or provider data. Require redaction and role-specific access. |
| `push_subscriptions` | endpoint, `p256dh`, `auth`, timestamps | Endpoint and cryptographic subscription material. Never include raw `auth` or `p256dh` secrets in an export or audit response. |
| `price_alerts` | product, target price, active/triggered state and timestamps | Consumer-created alert settings. |
| `point_transactions` | points, reason, reference and time | Consumer activity ledger; preserve integrity and export a read-only representation. |
| `user_points` | points, streak and activity timestamp | Derived account progression; do not allow consumer-side rewriting. |
| `user_badges`, `user_missions`, `user_rewards` | badge/mission/reward identifiers, progress and dates | Progression/reward history; reward codes may be sensitive and must be redacted or separately authorized. |
| `referrals` | referral code and owner | Consumer referral identity; protect code from unrelated users. |
| `referral_events` | invited user, campaign, status and timestamps | Contains another person's identifier. Export only the caller's own referral event with invitee identity minimized/pseudonymized. |
| `user_segments` | segment and calculation time | Derived segmentation; explain the derivation and purpose. |
| `video_watch_progress` | video, playback position and update time | Viewing history; purpose/retention classification required. |
| `support_conversations` | conversation JSONB, resolution/handoff flags and timestamps | Support transcript may contain personal data or third-party content. Export with redaction and participant checks. |
| `support_chat_log` | question, session, source, AI metadata and confidence | Support/AI interaction data; sanitize model/provider metadata and third-party content. |
| `whatsapp_messages` | message text, product, status and timestamps | Communication content; include only own records and redact phone/provider secrets. |
| `user_roles` | role assignments | Security/authorization data. Do not expose privileged role data as editable consumer profile fields. |
| `admin_audit_log` | actor, action, entity and before/after values | Shared security/audit evidence. Not consumer-owned; never delete wholesale with an account. Apply retention and minimization policy. |

## Non-table and indirect surfaces still to inventory

1. Supabase Auth: email, confirmation state, identity providers, sessions, recovery/security events and account deletion semantics.
2. Storage: object ownership, avatars/uploads, signed URLs, retention and orphan cleanup.
3. Untyped tables and `as any` queries, including commercial/partner acquisition, checkout declaration, order tracking and any newly introduced Copy 3 tables.
4. External processors: push provider, WhatsApp handoff, email provider and marketplace/checkout redirects. RUBI cannot claim deletion from an external provider without a verified integration and contract.
5. Browser state: local/session storage identifiers, caches, analytics IDs and account-switch cleanup.
6. Backups, immutable finance records, anti-fraud/security logs and legal retention exceptions.

## Safe implementation contract

- Derive the subject only from the authenticated server context; never accept a target `user_id` from the browser.
- Export via a server-only, allowlisted field map with pagination, stable ordering, bounded size, recent-authentication check, expiry and audit event that contains no exported payload.
- Do not export credentials, access/refresh tokens, push `auth`/keys, private provider secrets, internal risk signals or other people's identifiers.
- Separate supplied profile data, explicit preferences, transactional history, derived signals, telemetry, support content and security records in the export with clear labels.
- Account closure must revoke sessions, use a reviewed dependency graph, anonymize or retain legally/operationally required records, and be idempotent. Do not delete immutable finance/audit evidence by cascading blindly.
- Rectification must be field-specific, allowlisted, and preserve verified identity/financial evidence; do not grant broad table UPDATE.
- No consent gate may be shipped until event writers are classified by purpose, defaults are explicitly decided, and server-side enforcement is tested for anonymous and authenticated paths.
- Do not add UI buttons or claim rights are available until end-to-end behavior and access boundaries are proven.

## Acceptance status

- [x] Generated-type user-linked table candidates extracted at the exact base SHA.
- [x] Sensitive/derived/shared/third-party surfaces explicitly distinguished.
- [x] Known narrow search-history deletion distinguished from account-wide erasure.
- [ ] Live production catalog, grants, RLS, Storage and untyped-query inventory reconciled.
- [ ] Auth/Storage/provider dependency graph completed.
- [ ] Owner/privacy decisions approved for purposes, retention, export scope and erasure exceptions.
- [ ] Complete export, rectification and account-closure journeys implemented and tested.
- [ ] Four-profile authenticated E2E and privacy review passed on one final SHA.

**Conclusion:** this map makes the next P07 implementation safer and more precise; it is not a substitute for the missing rights journeys. No migration, production write, data deletion or account mutation was performed.
