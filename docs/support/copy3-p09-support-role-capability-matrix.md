# Copy 03/09 — P09 Support Role Capability Matrix

**Status:** implemented in the Copy 03/09 review branch; migration not applied to Supabase.

## Capability matrix

| Capability | Shadow Master / Owner | Administrador de Suporte | Administrador Comercial |
|---|---|---|---|
| Open the general admin area | Allowed | Denied | Denied |
| Open `/admin/support` | Allowed | Allowed | Denied |
| Read consumer support conversations | Allowed | Allowed | Denied |
| See consumer display name for support context | Allowed | Allowed | Denied |
| Read human support replies | Allowed | Allowed | Denied |
| Read support-scoped audit history | Allowed | Allowed | Denied |
| Read global administrative audit | Allowed | Denied | Denied |
| Create a human reply | Allowed | Allowed | Denied |
| Manage support FAQ and knowledge base | Allowed | Allowed | Denied |
| Assign / transfer an open conversation | Allowed | Allowed | Denied |
| Resolve a conversation with a required reason | Allowed | Allowed | Denied |
| Manage admin roles or protected settings | Allowed | Denied | Denied |
| Access commercial, financial or partner modules | Allowed | Denied | Not enabled in this Copy |

## Enforcement

- The admin parent route calls a server function protected by `requireSupportRole`.
- A `support_admin` is allowed only on the exact `/admin/support` route. The sidebar also exposes only that route.
- Support server functions use `requireSupportRole`; other admin server functions remain Owner-only.
- The reply, assignment and resolution RPCs independently validate the actor role. Assignment targets must be Owner or `support_admin`.
- The founding Master is the only actor allowed to grant/revoke limited roles. The current UI permits only `support_admin`; `commercial_admin` remains disabled.
- Consumer privileges on `support_conversations` are column-scoped: the consumer can read conversation content and update only messages/handoff. Internal assignment and resolution columns are not selectable, insertable or updatable by the consumer.
- Human replies are append-only and separate from the legacy consumer/AI JSONB transcript. Consumer RLS permits reading replies only for their own conversations.
- The consumer can reopen the support bubble to see human replies from the 10 most recent conversations and a collapsible transcript of recent resolved requests. This history loads only while the authenticated consumer has the support bubble open; account switching clears it.
- Relevant actions write to the existing `admin_audit_log`; no parallel audit table is introduced.
- The support audit tab reads only `support_conversation` and `support_faq` events, returns actor display names (not email/UUID), an abbreviated resource reference, summarizes assignee transfers by display name, and omits raw before/after values. It does not grant access to the global administrative audit.

## Deliberately not defined

- Priority levels are not enabled because the business has not approved their meanings.
- No SLA duration or response-time promise is configured.
- `commercial_admin` is not granted until the commercial notification/campaign module has its own reviewed capability matrix.
- No account is automatically assigned a new role.

## Verification still required

- CI checks on the exact PR HEAD.
- Michele's review.
- Authenticated E2E with one Owner, one support_admin, one commercial_admin and one ordinary consumer, including positive and negative route/API attempts, mobile and desktop.
- Migration/runtime RLS verification in an approved environment. No production or staging writes were performed during this implementation.


## Consumer notification

Each authenticated human reply now creates one generic in-app `support_reply` notification in the same database transaction as the append-only reply and audit event. The notification does not copy the message body, does not expose agent text in push payloads, and does not claim external Push/email delivery. It appears in the existing consumer notification inbox; the consumer opens the existing support bubble to read the full authenticated reply. The migration must be applied through the authorized release process before this is live.

The existing `/alerts` page renders an **Abrir atendimento** action for `support_reply` notifications. It marks the notification read and dispatches a scoped browser event; the single global `SupportFloatingBubble` mounted by `__root.tsx` listens for that event and opens the existing support conversation UI. No second support widget or route is created.


## Push attempt for human support replies

After the support RPC commits the append-only reply and in-app notification, the existing server-only `sendPushNotification` helper is used for a best-effort Web Push attempt:

- Recipient is re-read from the locked support conversation; browser input never supplies the target user ID.
- Push is attempted only when the user's existing `push_enabled` preference is not false and the user has an existing browser Push subscription.
- The Push title/body are generic and contain no agent message text. The payload points to `/alerts`, where the in-app **Abrir atendimento** action opens the existing support bubble.
- A provider-accepted response is logged as `sent` with its HTTP status; it is **not** called delivered. HTTP 404/410 removes the expired subscription and records a failure. Other provider errors are recorded without logging endpoints or subscription keys.
- Missing VAPID public/private keys or a real `mailto:` contact (the `example.com` placeholder is rejected) records a failed attempt; the in-app reply/notification remains successful.
- Push is best-effort and cannot roll back the human reply. No provider callback or device-delivery receipt is claimed.

The current connected Supabase project has not had these migrations or any Edge Function deployed. Runtime Push still depends on the VAPID secrets being configured through the authorized release process.

The `/alerts` action also queues the open intent in `sessionStorage` before dispatching the event. The globally mounted support bubble is intentionally deferred with the consumer chrome; when it mounts, it consumes the pending intent and opens. This avoids losing the tap during the deferred 1.2-second shell hydration window.

The existing service worker now resolves the relative `/alerts` URL against its registration scope and focuses an already-open `/alerts` tab instead of comparing a relative path to an absolute browser URL or opening a duplicate tab.

Push click destinations are restricted to the app's own origin; malformed or cross-origin URLs fall back to the app root. Existing same-origin `/alerts` tabs are focused when available.


## P07 retention interaction

The new `support_conversation_replies` table references `support_conversations` with `ON DELETE CASCADE`. The production `support_conversations.user_id` FK currently cascades from `auth.users`. Therefore, after the reviewed migrations are released, deleting a consumer Auth account would also delete the human support replies associated with that conversation. This is an erasure candidate, not a retention guarantee; P07 must decide whether support records are deleted, anonymized or retained under an approved legal/operational basis before account closure is implemented. No account deletion was performed.


## Latest human reply window — 2027-01-01

The consumer support bubble and administrative reply view each request a bounded window of up to 200 human replies. The query selects the newest 200 rows (`created_at DESC`, `id DESC` as a stable tie-breaker), then reverses the result for chronological display. An ascending query with `LIMIT 200` would silently return the oldest 200 and hide later agent responses once a conversation exceeded the cap. The regression is part of Hub V1 Integration QA. This is a bounded latest window, not an unbounded transcript export; older replies remain in the underlying record and P07 export/retention policy.
