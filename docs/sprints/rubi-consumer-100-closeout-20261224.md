# Sprint — RUBI Consumer 100% (closeout)

**Base audit:** `33f9003448cf560b4672e782d3f5171065628297` (main at sprint creation)  
**Status:** planning + evidence reconciliation; implementation gates remain open.  
**Scope:** consumidor final only. Lojista, parceiros e Shadow Master ficam fora, exceto dependências compartilhadas indispensáveis.  
**Production boundary:** no production DDL/DML, migrations, deploys, secret changes, or provider assumptions without separate explicit authorization.

## Mission

Close the consumer journey with demonstrable functionality, privacy, responsive Premium UX, accessibility, and same-SHA release evidence. PR count is not a success metric. A criterion earns credit only after implementation, tests, security review where relevant, and integration evidence.

## Workstreams (A–H)

### A — Discovery and catalog journey
**Surfaces:** `/`, `/feed`, `/videos`, `/categories`, `/deals`, `/offers`, `/trending`, `/search`, Marketplace detail and RUBI Store discovery.  
**Deliverables:** verify source-of-truth separation (`products` vs `hub_products`); robust query/filter/sort behavior; loading/empty/error/retry states; video-to-product contract; keyboard and responsive behavior.  
**Acceptance:** route-level tests and E2E for anonymous/authenticated discovery; no fabricated stock, ratings, discounts, or sales; correct catalog origin and destination.

### B — Consumer relationship and alerts
**Surfaces:** `/favorites`, `/history`, `/alerts`.  
**Deliverables:** prove save/remove/sync/reload/logout/login behavior, per-user isolation, empty/error/retry states, notification read/unread and alert lifecycle.  
**Acceptance:** contract tests + authenticated E2E, including negative cross-user access tests; retention/deletion claims only when backed by actual implementation.

### C — Privacy, purpose and personalization
**Surfaces:** analytics writers, app shell, popup timing, personalization signals, profile preferences.  
**Deliverables:** complete writer-to-purpose inventory; separate essential operations, optional analytics, behavioral personalization, declared preferences, communications, social proof and gamification; preserve user-requested functions when optional processing is declined.  
**Acceptance:** no missing preference interpreted as permission; consistent enforcement across client and server writers; unknown/accepted/declined/withdrawn tests; no duplicate consent ledger or schema until existing structures are fully inspected and the product decision is approved.  
**Decision dependency:** behavioral-personalization default and analytics choice must be confirmed before enabling collection or selecting defaults. Privacy/legal basis and retention require qualified review.

### D — Purchase and pre-checkout continuity
**Surfaces:** `/r/$code`, `/hub-product/$productId`, `RubiPreCheckout`, external checkout return.  
**Deliverables:** login continuation, destination validation, clear external-checkout disclosure, retry/error handling, return-state clarity, no false payment confirmation.  
**Acceptance:** E2E for anonymous/authenticated and failed/returned flows; maintain Kairos as external boundary unless a real supported integration is proven. A click, redirect, return or consumer declaration is not payment evidence.

### E — Support continuity
**Surfaces:** global `SupportFloatingBubble`, FAQ, persistence and WhatsApp handoff.  
**Deliverables:** reliable serial persistence, resume/reload, FAQ actions, clear anonymous-history limitation, handoff only after persistence, safe error recovery.  
**Acceptance:** concurrency/contract tests and E2E covering create, append, reload, failure and handoff; no secrets or unnecessary personal data in forwarded context.

### F — Premium consumer experience
**Surfaces:** all 18 mapped consumer surfaces plus global shell/navigation.  
**Deliverables:** consistent RUBI blue/black/light-blue visual system, responsive layout, coherent typography/cards/states, reduced motion, no overlaps or clipped/vertical text.  
**Acceptance:** actual browser screenshots/inspection at mobile, tablet and desktop; visual regressions tested; no claim of Lovable approval without a real preview inspection.

### G — Owner visual administration
**Surfaces:** existing banner, category, Store section, Stories and settings editors.  
**Deliverables:** safely orchestrated seasonal package referencing canonical records; validated tokens/presets; full-page preview; scheduling/priority/expiry; version history and audited rollback.  
**Acceptance:** no duplicate source tables/editors; server-side Owner authorization; preview isolation; asset/contrast/link checks; audit history and rollback tests. Any database migration remains a separate authorization gate.

### H — Integrated homologation and release
**Deliverables:** route inventory reconciliation, independent review, full consumer E2E, regression/build/TS/lint, accessibility automation + manual device review, privacy/security negative tests, visual inspection, evidence bundle and score reconciliation.  
**Acceptance:** every gate green on the same candidate SHA; no skipped/flaky tests counted as pass; unresolved gaps remain explicit. Final main merge requires a separate readiness decision.

## Mandatory evidence record for every child PR

- Criterion IDs and current verified state.
- Exact user-visible gap and before/after behavior.
- Existing main implementation reused; duplicate/overlapping code ruled out.
- Files and contracts changed.
- Tests executed, result, run URL and exact SHA.
- Security/privacy and catalog-integrity impact.
- Mobile/tablet/desktop evidence where visual.
- Dependencies and unresolved risks.
- Score delta only for fully satisfied criteria.

## Gate model

G0 inventory → G1 functionality → G2 security/privacy → G3 visual → G4 accessibility → G5 discovery/personalization integrity → G6 administration → G7 end-to-end journey → G8 commercial integrity → G9 integrated same-SHA checks → G10 main release review.

## Initial verified findings from current-main audit

1. The repo contains an 18-surface consumer acceptance matrix; it explicitly says its inventory is not proof of homologation.
2. Search, favorites, history, alerts and support still need broader route/state E2E evidence.
3. The canonical analytics writer does not itself consult a general purpose preference; a repo-wide writer inventory and product decision are required before implementing defaults.
4. The personalization feed preserves explicit declared categories separately from behavioral scores; that boundary must remain.
5. Existing consent-like controls (WhatsApp, social proof, push) are purpose-specific and must not be repurposed as general analytics consent.
6. Seasonal visual controls are distributed among existing editors; full-page preview, coordinated publication, versioned theme and rollback are not yet proven.
7. Marketplace `products` and RUBI Store `hub_products` remain distinct sources.
8. Kairos remains external; no unverified payment webhook/API is assumed.

## Initial score

Do not carry forward the provisional 70% as an audited result. Establish a criterion-level baseline from the current `main`, then award points only when each criterion's complete acceptance contract is evidenced. Keep historical denominators separate from any expanded V2 scope.
