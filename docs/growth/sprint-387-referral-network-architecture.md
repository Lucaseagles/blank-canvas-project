# Sprint 387 — Referral network across consumer, customer acquisition and partner recruitment

Date: 2026-12-16  
Base: `main` after PR #453 merge (`039ec0c7832ed59e677835fd94c388764d084dd3`)  
Status: architecture and gap audit; no production mutation.

## Goal

Close the referral ecosystem without merging three different business events into one referral ledger. RUBI needs to support consumer-to-consumer invitations, partner-to-customer acquisition, and partner-to-partner recruitment / consumer-to-partner qualification as distinct journeys with explicit eligibility and outcomes.

## Existing mechanisms verified

### A. Consumer-to-consumer referral

Existing code:
- `src/lib/referral.functions.ts`
- `referrals` and `referral_events`
- `src/routes/profile.tsx` referral panel
- `ReferralTiers`, `ReferralLeaderboard`, `RubiAffiliateMiniInvite`

Observed capabilities:
- Authenticated user receives a referral code (generated when absent).
- Link is shared to `/auth?ref=...`.
- `processReferral` validates that the invited user is the authenticated actor and rejects self-referral.
- Event statuses include registered and activated; referral milestone trigger/reward infrastructure exists in migration history.
- Owner-only aggregate referral reporting exists.

Gaps to verify/complete:
- Confirm the full registration/deep-link callback invokes `processReferral` exactly once and safely across email confirmation, OAuth, retries and refresh.
- Confirm uniqueness and immutable first-touch behavior at the database constraint/transaction level.
- Reconcile reward milestone definitions, eligibility, anti-fraud, reversals, caps, abuse handling and actual reward fulfillment.
- Ensure reward UI never promises cash/discount/benefit before a published rule and eligibility check.
- Add consent, opt-out, privacy-safe participant visibility and rate limits as appropriate.
- Do not count invitation, registration or activation as purchase or revenue.

### B. Partner-to-customer acquisition

Existing code:
- `hub_partner_referral_links`
- `hub_partner_customer_acquisitions`
- `src/lib/partner-referrals.functions.ts`
- `src/lib/rubi-partner-customer-acquisition.functions.ts`
- `src/components/partner/RubiPartnerCustomerAcquisitionCard.tsx`
- `supabase/migrations/20261214223000_rubi_partner_customer_acquisition.sql`

Observed capabilities:
- Approved partner can generate a product-specific referral link only for an active grant and eligible HUB product with approved checkout.
- Authenticated customer can be bound through trusted server validation.
- Acquisition is immutable first-touch for 90 days; self-referral is rejected.
- Partner dashboard returns aggregate totals only, not customer identities.
- This is explicitly acquisition, not a sale, order, payment or commission.

Gaps:
- Verify the migration is applied in each intended environment before activating the journey.
- Confirm attribution survives anonymous pre-checkout, auth, registration, email confirmation and later login without losing or replacing the first valid source.
- Confirm expired attribution, revoked link/grant, inactive product, multiple links, retries and concurrent bind behavior.
- Connect acquisition to a future paid order only through a separately verified sale-evidence contract; do not convert acquisition directly into commission.
- Define how customer acquisition by one partner interacts with product-specific link attribution and the existing first-touch policy; document precedence and immutable snapshots.

### C. Partner-to-partner recruitment and consumer-to-partner progression

Observed current state:
- `/creators` provides a public directory and a generic partner onboarding link.
- Partner portal and Academy describe the ability to introduce other creators and develop teams.
- The portal says team formation/management is currently Shadow Master-controlled.
- No verified dedicated partner-recruitment referral code, invite tracking, candidate attribution, recruitment milestones or partner-recruitment payout contract was found in this audit.
- Consumer referral is not a substitute for partner recruitment, and customer acquisition is not partner recruitment.

Required future journey:
1. An approved partner may share a recruitment invitation (if enabled for that partner tier).
2. Invitee lands on partner-specific onboarding with source preserved across auth/email confirmation.
3. Application remains pending until Shadow Master review; invitation never auto-approves.
4. Recruitment attribution is immutable and separate from customer acquisition.
5. A recruited partner receives no product grants, team privileges, commissions or bonuses automatically.
6. Any team leader / mentor benefit must be defined in an explicit agreement, funded from a verified margin, versioned and approved.
7. Anti-self-referral, duplicate accounts, household/device abuse, dormant/revoked inviter, attribution conflicts, and disputes must be handled.
8. Partner-to-partner recruitment must not create a pyramid/recruitment-only incentive: reward, if any, must be tied to legitimate commercial value and approved legal/compliance rules.

## Target referral model

Keep the three journeys separate:

| Journey | Existing or proposed identity | What it proves | What it does not prove |
|---|---|---|---|
| Consumer → consumer | `referrals/referral_events` | invitation / registration / activation | sale or commission |
| Partner → customer | `hub_partner_referral_links` + `hub_partner_customer_acquisitions` | product-specific customer acquisition, 90-day first-touch | purchase, paid order or commission |
| Partner → partner | Not yet verified; design required | candidate source and recruitment attribution | approval, grant, sale or payout |
| Consumer → partner qualification | Eligibility/application journey to be defined | qualified interest and application source | partner approval or payout |

Do not force these into one table or use one status field to represent all stages. Reuse an existing event/referral mechanism only if its data model and access policy can express the journey without ambiguity; otherwise propose a typed extension with migration and compatibility analysis before implementation.

## Cross-ecosystem integration requirements

- Consumer profile: clear invitation and progress experience; no raw user IDs; Premium 1 visual language; retain existing tabs and capabilities.
- Partner portal: customer-acquisition panel, future recruitment tools only when policy is approved; distinguish customer network from recruited partner team.
- Creator directory: invite and onboarding entry points; only public approved profiles; no implied guarantee of acceptance.
- Shadow Master: candidate review, inviter attribution, team membership, revocation, agreements, disputes and audited decisions.
- Intelligence: separate funnel metrics for invite sent, link opened, application started, registered, approved, active partner, customer acquired, sale confirmed, commission eligible and payout paid.
- Notifications: opt-in, frequency controls, clear purpose and safe deep links.
- Security: server-side authorization, immutable first-touch where required, idempotency, RLS, privacy minimization and audit events.
- Finance: any reward or bonus requires a published, versioned agreement and verified funding/paid-sale conditions. No automatic commission from a signup or acquisition.

## Acceptance criteria for a future implementation PR

- [ ] Each referral journey has an explicit type, actor, invitee, eligible event, attribution window, state machine and owner.
- [ ] Existing consumer referral and partner customer acquisition continue to work without data migration loss.
- [ ] Partner recruitment source is preserved through auth and email confirmation, with immutable conflict handling.
- [ ] Application approval remains Owner-controlled.
- [ ] No self-referral, duplicate attribution, unauthorized inviter or revoked relationship can generate benefits.
- [ ] Rewards, team bonuses and commissions are not created until approved commercial/legal rules exist.
- [ ] Dashboards separate invitations, registrations, activations, acquisitions, sales, commissions and payouts.
- [ ] Consumer and partner see only their own authorized data; no invitee PII is exposed unnecessarily.
- [ ] Build, TypeScript, ESLint, unit/contract tests, Hub V1 QA, Sprint 33 QA and four-profile E2E pass on the same HEAD for code changes.
- [ ] Real provider integrations, reward fulfillment and operational abuse tests remain final homologation items.

## Out of scope for this audit

- No production migration or database writes.
- No new commission/financial ledger.
- No reward amounts or percentages invented.
- No automatic partner approval.
- No expansion of Shadow Master access.
- No change to 90-day first-touch customer acquisition.
- No conflation of referral activity with a confirmed sale.
