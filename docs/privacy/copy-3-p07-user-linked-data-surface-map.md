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
| `notification_preferences` | Push/retention choices, `retention_choice_at`, frequency and timestamps | Consumer settings; `retention_choice_at` distinguishes an explicit Retention choice from a default; server-managed `last_retention_sent_at` is not a consumer-editable preference. |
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
| `support_conversation_replies` | append-only human reply body, conversation ID, author user ID and timestamp | Human support content. Export only for the conversation owner, retain author attribution where appropriate, and redact third-party content. Its FK cascades from the parent conversation; do not treat cascade as an approved retention policy. |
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


## Read-only production catalog reconciliation — 2026-12-31

A read-only catalog inspection was performed against the connected `heartful-helper-box` project. No row contents were queried, and no write, DDL, migration, policy change, or account operation was performed.

- Public tables/views returned by the catalog listing: **127**; every returned public table had RLS enabled. RLS being enabled does not prove that policies/grants are correct or that all user data is included in an export.
- Storage schema objects returned: **10**; `storage.objects` reported **0 rows** at inspection time. The listing also showed bucket metadata, so Storage ownership and bucket policies remain part of the full audit.
- Public tables with a direct user/actor/owner/creator/assignee identity column or FK to `auth.users` in the catalog: **40**. Candidate list: `profiles`, `favorites`, `notifications`, `user_points`, `point_transactions`, `user_badges`, `user_missions`, `user_preferences`, `analytics_events`, `user_roles`, `user_interests`, `price_alerts`, `recently_shown`, `user_rewards`, `referrals`, `referral_events`, `notification_preferences`, `push_subscriptions`, `user_segments`, `popup_events`, `ab_assignments`, `content_affinity_log`, `whatsapp_messages`, `support_conversations`, `search_history`, `video_watch_progress`, `hidden_from_recently_viewed`, `browsing_history`, `admin_audit_log`, `scheduled_posts`, `support_chat_log`, `notification_logs`, `collection_candidates`, `strategy_orchestrations`, `commercial_profiles`, `hub_b2b_quote_requests`, `rubi_master_delegations`, `rubi_primary_master`, `rubi_creative_licenses`, `rubi_creator_fit_reviews`.
- This live catalog surfaced additional tables not present in the generated TypeScript map, including `commercial_profiles`, `scheduled_posts`, `hub_b2b_quote_requests`, `rubi_master_delegations`, `rubi_primary_master`, `rubi_creative_licenses` and `rubi_creator_fit_reviews`. This confirms generated types alone are insufficient.
- Some rows are actor/audit or role records, not consumer-owned profile data. Some tables link through `commercial_profiles` rather than directly to `auth.users`; some records contain invitee/other-user IDs. They must not be blindly exported or deleted as if every row were exclusively owned by the requester.
- A table with RLS enabled may still have an overly broad policy or grants; the next step must inspect effective policies, grants, function/service-role writers, and all foreign-key paths before implementing an export or account closure.

**Snapshot limitation:** the list is a catalog-level identity-link scan, not a completed call-graph, Storage object ownership, Auth metadata/session, third-party processor, or legal-retention inventory. It does not authorize account erasure.


## Focused P07/P08/P09 production ACL and migration-history reconciliation — 2026-12-31

A second read-only SQL/catalog pass checked effective table privileges and current RLS policies for the Copy 3 user-data surfaces. The Supabase migration registry was also read without mutation.

### Migration registry

- Remote migration registry ends at `20261118001747` (`rubi_profile_privilege_hardening_sprint234`).
- Therefore the Copy 3 migrations now present in GitHub — including notification write-boundary hardening, explicit Retention Pulse choice, support reply/assignment/resolution hardening, and campaign approval/scheduling — are **not recorded as applied** in this connected project.
- A table/column already existing in production does not prove a later policy/grant/function migration was applied. No migration repair or deployment was attempted.

### Effective ACL and policy observations

The read-only catalog showed these current production contracts:

| Table | Current production policy observation | Effective role grant observation | Copy 3 implication |
|---|---|---|---|
| `notifications` | Legacy `Users manage their own notifications` policy is `ALL` for authenticated | anon/authenticated have broad table privileges, including TRUNCATE | The Copy 3 hardening migration in the Sprint Mãe is not live; do not claim consumer write-boundary hardening is deployed. |
| `notification_preferences` | Legacy own-row `ALL` policy | anon/authenticated have broad table privileges, including TRUNCATE | Explicit retention choice and consumer-column restriction are not live until authorized release. |
| `support_conversations` | Legacy own-row SELECT/INSERT/UPDATE policies | anon/authenticated have broad table privileges, including TRUNCATE | The column-scoped consumer update boundary and human-reply model from #660 are not live in production. |
| `push_subscriptions` | Legacy own-row `ALL` policy | anon/authenticated have broad table privileges, including TRUNCATE | Keep subscription key material out of exports; review this table with the same release ACL gate. |
| `commercial_profiles` | Own-row SELECT and own-row INSERT policies | authenticated SELECT only; no direct INSERT/UPDATE/DELETE | Existing least-privilege posture observed; mutations must continue through approved server flows. |
| `profiles` | Own-row SELECT/UPDATE policies plus WhatsApp opt-in policy | authenticated SELECT only at table level | Column-level update behavior and RPC path still require separate validation; do not infer broad editable fields. |
| `user_preferences` | Legacy own-row `ALL` policy | authenticated SELECT/INSERT/UPDATE | Export must distinguish explicit settings from inferred interests and consent. |
| `admin_audit_log` | Owner-scoped policies | no direct anon/authenticated table privileges | Shared audit evidence is not consumer-owned data and must not be cascade-deleted. |

**Important interpretation:** PostgreSQL reports effective `TRUNCATE`, `REFERENCES`, `TRIGGER` and `MAINTAIN` privileges for anon/authenticated on several existing public tables. RLS does not protect `TRUNCATE`. The repository already contains `20261126011000_rubi_public_table_privilege_hardening.sql` to revoke those capabilities and adjust future defaults, but the remote migration registry stops before that version. This is an ACL release risk to be handled through the existing approved migration chain; it was not changed in production.

These are effective privilege observations, not proof that every operation is exposed through the REST API. The findings must be resolved with the migration and regression contracts, then verified after an authorized release. Do not use this document to bypass the release gate.

### Explicit release boundary

- No DDL, DML, grants, policies, migration repair, Edge Function deployment, Storage mutation, or production data modification was performed.
- The connected production schema and the GitHub Sprint Mãe are currently at different release states. The Copy 3 implementation is reviewable in GitHub, but runtime security/functionality remains pending until the authorized migration/deployment sequence and post-release checks are completed.


### Storage catalog check

- The connected production Storage catalog returned one bucket: `rubi-creative-license-evidence`, marked private, with a 10 MiB file-size limit.
- `storage.objects` reported zero rows at the time of the catalog listing.
- The inspected `storage.objects` policy was a narrowly scoped Owner policy for the `videos` bucket path; it does not constitute a consumer-upload or avatar export/deletion workflow.
- This is a point-in-time metadata observation only. It does not inspect object bytes, external copies, signed URLs, backup retention or Auth metadata.


## Auth foreign-key deletion graph — 2026-12-31

A read-only query of `pg_constraint` inspected foreign keys from public tables to `auth.users`, `public.profiles` and `public.commercial_profiles`. No user rows or message contents were queried.

### Direct Auth-user references

**ON DELETE CASCADE** was observed for: `profiles`, `favorites`, `notifications`, `user_points`, `point_transactions`, `user_badges`, `user_missions`, `user_preferences`, `user_interests`, `price_alerts`, `recently_shown`, `user_rewards`, `notification_preferences`, `push_subscriptions`, `popup_events`, `referrals`, `user_segments`, `whatsapp_messages`, `support_conversations`, `search_history`, `video_watch_progress`, `hidden_from_recently_viewed`, `browsing_history`, and `commercial_profiles`.

**ON DELETE SET NULL** was observed for: `admin_audit_log.actor_user_id`, `analytics_events.user_id`, `notification_logs.user_id`, `referral_events.invited_user_id`, and `support_chat_log.user_id`.

**NO ACTION / RESTRICT** was observed for identity references including: `rubi_primary_master.user_id` (RESTRICT), `rubi_master_delegations.requested_by` (NO ACTION), `scheduled_posts.created_by` (NO ACTION), `strategy_orchestrations.created_by` (RESTRICT), `rubi_creative_licenses.reviewed_by` (NO ACTION), and `rubi_creator_fit_reviews.reviewer_id` (NO ACTION).

### Commercial-profile cascade risk

Deleting an Auth user can cascade to `commercial_profiles`. That profile is itself referenced by multiple partner/business records:

- `hub_partner_agreements`, `hub_partner_financial_notifications`, `hub_partner_product_grants`, `hub_partner_referral_links`, and `hub_b2b_quote_requests` have cascading commercial-profile references.
- `hub_partner_commission_payouts` has a NO ACTION reference; this can block profile deletion when payout records exist.
- `rubi_creator_team_members` has an ON DELETE RESTRICT commercial-profile reference; this can block deletion when team membership exists.

This is a concrete reason not to implement account closure as a direct `auth.users` delete or assume that a cascade equals a compliant erasure. Financial, agreement, partner-attribution and audit records may need retention, anonymization, or a separately approved offboarding workflow. The sole Master record is explicitly protected by RESTRICT and must never be deleted as part of an ordinary consumer request.

### Account-closure conclusion

- [x] Direct Auth foreign-key delete actions inspected.
- [x] Commercial-profile dependency and financial/team blockers identified.
- [x] Audit/analytics/support rows that survive with a NULL user reference identified.
- [ ] Complete indirect FK graph beyond the three inspected parent relations.
- [ ] Owner/privacy approval for anonymization, financial retention, partner offboarding, sole-Master succession and audit retention.
- [ ] Idempotent closure workflow with authenticated re-check, session revocation, explicit confirmation, audit, rollback strategy and negative tests.

**No deletion was attempted.** This catalog result is a release/design gate, not permission to mutate any account.


## Existing privacy-rights objects in production — 2026-12-31

A read-only search of `pg_tables` and `pg_proc` for object names containing `privacy`, `consent`, `export`, `delet` or `erasure` returned:

- No public table for privacy requests, consent records, data exports, deletion requests or erasure jobs.
- No public function for consumer export, privacy-request intake, consent revocation or account erasure.
- The only name match was `public.rubi_delete_banner_audited(p_id uuid, p_actor uuid)`, which deletes an editorial banner and is unrelated to consumer account rights.

This confirms that P07 data portability, purpose-versioned consent/revocation and account-closure orchestration are not available as a production workflow today. It is a metadata-only name search, not proof that no similarly named behavior exists in application code; it does, however, show that no canonical public database object is currently exposed for these rights journeys.


## Copy 03 repository additions — 2027-01-01

The following additions were verified in the current Copy 03 GitHub integration branch after the original generated-type/catalog snapshot above. They are repository-code facts, not proof that the connected production project has received the migrations.

- notification_preferences now includes retention_choice_at. The current server read treats Retention Pulse as enabled only when retention_enabled is true and retention_choice_at is non-null. A missing row defaults to Push true, Retention false, frequency cap 1 and null timestamps.
- support_conversation_replies is a new append-only human support reply surface. The reply body is linked to support_conversations; the parent FK uses ON DELETE CASCADE and author_user_id uses ON DELETE SET NULL. It must be included in any future consumer export/redaction map and in the P07 retention decision.
- Human replies also create a generic in-app notifications row with type support_reply. The notification contains no agent reply body; the consumer opens the existing support bubble to read the reply.
- The best-effort Web Push attempt is logged separately. Provider acceptance/status is not proof of device delivery, and raw endpoint/encryption keys must never be included in export output.
- These migrations and server changes are still GitHub review-branch code. The remote migration registry inspected on 2026-12-31 did not contain these Copy 03 migrations; no production write or deployment is implied here.

The new support reply FK makes the P07 policy decision concrete: account closure currently cannot be implemented by blindly deleting Auth users, because that would cascade through the support conversation and its human replies. The Owner/privacy decision must explicitly determine deletion, anonymization or retention before account closure is shipped.


## Focused live identity-column and Storage bucket sweep — 2027-01-01

A further read-only query against the connected production catalog searched information_schema.columns for direct identity-bearing columns (user_id, owner_id, created_by, author_user_id, consumer_id, profile_id, actor_user_id) across public and storage. It did not select application rows or inspect message content.

### Direct identity-column matches in public

The following 34 public relations had at least one of those identity columns:

ab_assignments, admin_audit_log, analytics_events, browsing_history, commercial_profiles, content_affinity_log, favorites, hidden_from_recently_viewed, notification_logs, notification_preferences, notifications, point_transactions, popup_events, price_alerts, profiles, push_subscriptions, recently_shown, rubi_primary_master, scheduled_posts, search_history, strategy_orchestrations, support_chat_log, support_conversations, user_badges, user_interests, user_missions, user_points, user_preferences, user_rewards, user_roles, user_segments, video_watch_progress, whatsapp_messages.

These are candidates for classification, not a statement that every row belongs to the consumer. admin_audit_log, user_roles, scheduled_posts and strategy_orchestrations may represent actor/administrator or operational records. commercial_profiles and rubi_primary_master have special business/Owner constraints. Any export must be purpose-limited and any closure must preserve shared, financial, security and Owner records.

### Storage identity surfaces and bucket metadata

The same identity-column sweep found storage.buckets.owner_id, storage.objects.owner_id, storage.s3_multipart_uploads.owner_id and storage.s3_multipart_uploads_parts.owner_id. The bucket catalog returned one private bucket, rubi-creative-license-evidence, with a 10 MiB limit and PDF/PNG/JPEG allowlist.

This bucket is creative-license evidence, not a consumer avatar or profile-media store. Its contents, ownership and retention cannot be assumed to be part of consumer self-service export. The earlier point-in-time catalog reported zero rows in storage.objects; this sweep did not inspect object bytes or re-count objects.

### Remaining scope

- This direct-column sweep does not discover indirect FK ownership where the child table has no identity column, JSON-embedded identifiers, edge-function secrets, Auth metadata/sessions, browser storage, provider-side data or backups.
- It is not a full call-graph or retention/legal inventory.
- It strengthens the table-level candidate map but does not approve an export allowlist or account-deletion graph.
- No writes, migrations, policy/grant changes, object reads, account operations or deployments were performed.


## Public-table maintenance ACL counts — 2027-01-01

A read-only aggregation of information_schema.role_table_grants on the connected production project counted the following direct maintenance privileges on public relations:

| Role | TRUNCATE | REFERENCES | TRIGGER | MAINTAIN |
|---|---:|---:|---:|---:|
| anon | 66 | 66 | 66 | 0 |
| authenticated | 70 | 70 | 70 | 0 |

The existing migration 20261126011000_rubi_public_table_privilege_hardening.sql is the canonical repository change intended to revoke these legacy privileges and adjust future defaults. The connected migration registry still ends at 20261118001747, so that hardening is not recorded as applied in the inspected project. This is a global release prerequisite, not a new Copy 3 migration; do not duplicate it or apply it from this audit.

RLS does not protect TRUNCATE. These counts are privilege metadata, not proof that each table contains consumer data or that each operation is reachable through the REST API. The production readiness gate now checks these privileges across public tables and reports any remaining grants. No privilege, policy or data was changed.
