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



## Audited consumer completion score — 100 points

The denominator is fixed at **100 points** for this closeout. Score is criterion-based, not PR-based. A point is earned only for a mapped acceptance item with implementation present on the candidate branch, passing relevant tests on the exact same SHA, and the required review/evidence. A feature that exists only in a branch does not count as integrated progress; a test that is pending, skipped, flaky, or run against another SHA earns no validation credit. Regressions can remove previously earned points.

| Workstream | Weight | What earns the points |
|---|---:|---|
| A — Discovery and catalog journey | 20 | 5 catalog/source integrity; 5 route/search/filter/sort behavior; 5 loading/empty/error/retry and video-to-product continuity; 5 anonymous/authenticated responsive E2E and keyboard behavior. |
| B — Consumer relationship and alerts | 15 | 5 favorites save/remove/sync and per-user isolation; 3 history persistence/resume and session boundaries; 4 alert/notification lifecycle with negative authorization tests and retry states; 3 consumer progression and affiliate-readiness experience (qualified activity, transparent milestones, invitation and profile continuity; application remains subject to review). |
| C — Privacy and purpose | 10 | 3 complete writer/purpose inventory; 3 explicit, separate user choices and withdrawal semantics; 4 client/server enforcement tests proving declined/unknown choices do not silently enable optional processing. No points for an unapproved default. |
| D — Purchase and pre-checkout continuity | 15 | 4 login/return-to-product continuity; 4 validated destination and external-checkout disclosure; 4 failed/returned/retry E2E; 3 truthful payment boundary (no false confirmation). |
| E — Support continuity | 10 | 3 reliable persistence and resume; 3 FAQ and action behavior; 2 safe WhatsApp handoff after persistence; 2 concurrency/error/reload E2E. |
| F — Premium consumer experience | 20 | 5 mobile; 5 tablet; 5 desktop; 5 consistent visual system, readable states, reduced motion, no overlap/clipping, plus real browser inspection evidence. |
| G — Owner visual administration dependency | 5 | 2 reuse of canonical editors/records; 1 server-side Owner authorization; 1 preview/scheduling safeguards; 1 audited version/rollback evidence. This is limited to the administration needed to safely deliver consumer-facing content; it does not expand the current priority to full merchant/partner administration. |
| H — Integrated homologation and release evidence | 5 | 1 route/criterion inventory reconciled; 1 independent review; 1 accessibility automation plus manual device check; 1 same-SHA regression/E2E/build/TS/lint; 1 evidence bundle and main-release review. |
| **Total** | **100** | **100% means every listed acceptance item is proven and integrated, not merely coded.** |

### Reporting rules

- **Implemented %**: weighted points with code present on an open candidate PR; show separately and label as not yet integrated.
- **Validated %**: weighted points whose acceptance evidence is green on the exact candidate SHA, including required negative tests and review. Pending or skipped evidence is zero for that item.
- **Integrated %**: weighted points already merged to main and revalidated against the resulting main SHA. This is the official consumer completion percentage.
- Never add PR percentages together. Multiple PRs can contribute to one criterion; each criterion's weight is capped at its stated maximum.
- Report each workstream's earned/possible points, evidence, blocker and next action. If the baseline audit has not inspected a criterion, mark it **not audited**, not 0% complete and not assumed complete.
- Keep the historical 70% estimate separate; it is not a verified baseline and must not be used in the denominator or presented as current completion.

### Subpontuação objetiva do critério B — favoritos, histórico e alertas

O bloco B (15 pontos) cobre favoritos (5), histórico (3), alertas/notificações (4) e progressão do consumidor para possível afiliado (3). Os 4 pontos de alertas são divididos em cinco itens de 0,8 ponto:

| Item | Peso | Evidência necessária |
|---|---:|---|
| Cadastro | 0,8 | Cadastro pelo fluxo canônico de produto, validação de preço e persistência vinculada ao usuário. |
| Edição | 0,8 | Alteração do preço-alvo existente, com validação, autorização e confirmação de persistência. |
| Pausa/reativação | 0,8 | Transição condicional de `is_active`, filtro de proprietário, bloqueio de alertas já disparados e teste de concorrência/estado obsoleto. |
| Exclusão | 0,8 | Exclusão confirmada da linha do próprio usuário; falha quando não existe ou não pertence à conta. |
| Notificação e leitura | 0,8 | Evento disparado com fonte comprovada, leitura individual/em lote, isolamento por usuário, erros e retry. |

Mapeamento de candidatos atuais: **PR #508** atende ao item pausa/reativação (até 0,8 ponto), **PR #509** atende ao item edição (até 0,8 ponto), **PR #510** atende à robustez do cadastro/duplicidade (fração de até 0,8 ponto dentro do ciclo de cadastro) e **PR #511** busca atender à persistência e retomada de suporte (até 3 pontos, condicionados à cobertura completa de persistência/resume). Todas dependem de gates, revisão independente e integração; nenhuma pontua no bloco validado/integrado enquanto esses requisitos não forem concluídos. A notificação/leitura exige auditoria de evidência própria; não presumir que a presença de funções antigas cumpra todos os requisitos.

Uma PR pode contribuir com apenas a fração comprovada do item correspondente. A PR #508, por exemplo, pode contribuir com **até 0,8 ponto percentual** no item pausa/reativação, mas somente após passar todos os gates, revisão independente, integração e revalidação na `main`. Enquanto estiver aberta, sua contribuição integrada permanece zero. Cadastro existente não significa que todos os cinco itens estejam aprovados.

## Initial score

Do not carry forward the provisional 70% as an audited result. Establish a criterion-level baseline from the current `main`, then award points only when each criterion's complete acceptance contract is evidenced. Keep historical denominators separate from any expanded V2 scope.


## Atualização de acompanhamento — 24/12/2026, 23h (UTC−3)

Esta seção registra o estado observado nesta rodada, sem alterar a pontuação dos critérios.

- **PR #509 — edição de preço-alvo:** aberta, pronta para revisão, não integrada. O workflow E2E autenticado anteriormente pendente agora consta como concluído com sucesso (run `51702459354`). As revisões independentes consultadas continuam vazias.
- **PR #510 — criação de alertas sem duplicidade:** aberta, pronta para revisão, não integrada. O E2E autenticado (run `51702681088`) e o workflow de build/TypeScript/lint (run `51702681375`) constam como concluídos com sucesso; a integridade já havia passado no SHA registrado anteriormente. As revisões independentes consultadas continuam vazias.
- **PR #511 — retomada do suporte:** aberta, em Draft, não integrada e sem revisão independente registrada. O diff atual adiciona recuperação da conversa não resolvida mais recente, filtrada pelo usuário autenticado, e testes para retomada/continuidade e sessão anônima. A consulta de workflows por SHA ainda precisa ser reconciliada com o head exato; portanto, não declarar seus workflows aprovados nesta atualização.
- **PR #503 — matriz de fechamento:** permanece Draft e não integrada. Esta atualização documental não gera pontos por si só.

### Decisões de gate nesta rodada

1. Não integrar #509/#510 enquanto a cadeia anterior (#507 → #508 → #509 → #510) não for reconciliada, revisada e validada na base correta.
2. Não promover #511 a Ready for review até conferir os testes e o estado de execução no head exato; revisão independente continua obrigatória.
3. Não somar pontos ao percentual validado ou integrado nesta rodada. O ganho oficial permanece **+0 ponto** até integração e revalidação na `main`.
4. Próxima auditoria técnica: confirmar o ciclo completo de alertas (cadastro, edição, pausa/reativação, exclusão e leitura de notificações) e testar suporte em corrida de reload, falha de gravação, retomada e handoff.


## Rechecagem de workflows — atualização da rodada noturna

- **#509** no SHA `fe9b6035cff241188c44f4839de478bc2bcd6ffd`: nova execução do E2E `51705533999` está `in_progress`; novas execuções de RUBI notification integrity `51705534014` e Hub V1 integration QA `51705534005` concluíram com sucesso. Não encerrar a PR enquanto o E2E atual estiver em execução.
- **#510** no SHA `857c2ad736f1ea9493ebfcc8dabc1d089c1a03f4`: nova execução do E2E `51705537641` está `in_progress`; novas execuções de RUBI notification integrity `51705537776` e Hub V1 integration QA `51705537721` concluíram com sucesso.
- **#511** no SHA `2568b27ee740e7ab5afba2d27a401854695e929f`: Hub V1 integration QA `51705650731` concluiu com sucesso; Sprint 33 QA `51705650734` está `in_progress`; RUBI Local Authenticated E2E — Four Profiles `51705650736` está `pending`. A PR continua Draft.
- Revisões independentes consultadas para #509, #510 e #511: nenhuma submissão registrada.
- Nenhum desses estados altera o percentual integrado; todas as PRs permanecem abertas e não integradas.



## Correção adicional — suporte: confirmação de update antes do handoff

Na revisão do diff de #511, foi identificado um caso de integridade que os testes anteriores não cobriam: uma atualização filtrada por `id` e `user_id` poderia afetar zero linhas (por exemplo, registro removido, estado obsoleto ou bloqueio por RLS) sem erro SQL. O helper poderia interpretar isso como persistência bem-sucedida e permitir o encaminhamento ao WhatsApp.

Correção aplicada na branch #511:
- A atualização agora solicita `.select("id").maybeSingle()` após o update.
- Erro SQL continua sendo propagado.
- Ausência de linha atualizada gera erro explícito, impedindo handoff com falso sucesso.
- Teste de integridade verifica filtros de proprietário, retorno da linha e rejeição de zero linhas.

Commits desta correção:
- `e1142209f6cb481665f4bd40e341cb25aeaacb12` — confirmação de update.
- `667c387a3b371b1db5b11a57eb4e60753234bb4a` — teste de zero linhas.

**Estado:** #511 permanece Draft. O novo HEAD `667c387a3b371b1db5b11a57eb4e60753234bb4a` ainda não apresenta workflows de PR na consulta imediatamente após o push; aguardar disparo e validar todos no mesmo SHA. Não conceder pontos ainda.

## Rechecagem consolidada de alertas

Na consulta mais recente:
- #509, SHA `fe9b6035cff241188c44f4839de478bc2bcd6ffd`: integridade, Hub V1 e E2E concluídos com sucesso.
- #510, SHA `857c2ad736f1ea9493ebfcc8dabc1d089c1a03f4`: integridade, Hub V1 e E2E concluídos com sucesso.
- As revisões independentes continuam ausentes para #504–#511.
- #509 e #510 continuam abertas e não integradas; a dependência sequencial #507 → #508 → #509 → #510 permanece.


## Rechecagem da rodada atual — PRs #504–#511

Consulta de estado no GitHub após a última atualização:

- #504, #505, #506, #507, #508, #509 e #510 permanecem abertas e não integradas. Nenhuma revisão independente foi registrada. #506 continua baseada em #505; #508 → #509 → #510 continuam encadeadas após #507.
- #511 permanece aberta, Draft, não integrada e sem revisão independente.
- O HEAD atual da #511 é `89bf0b1fa041b6f248a5f0cd0ed8489c8925ac04`. Além da retomada da conversa e da confirmação de update por linha afetada, este HEAD inclui tratamento de falha no carregamento da FAQ/configuração, preservação dos defaults e normalização do telefone de WhatsApp.
- A revalidação de #511 foi disparada no SHA atual: Sprint 33 QA run `51706932058` está em execução; Hub V1 integration QA run `51706932100` e RUBI Local Authenticated E2E — Four Profiles run `51706932129` estão pendentes na última consulta. Runs antigos ou de SHA anterior não substituem esta execução.
- Foram adicionados testes de contrato para fallback de configuração e remoção de caracteres não numéricos do telefone. Esses testes ainda dependem de execução verde no SHA atual e de revisão independente.

### Estado de pontuação

Nenhuma PR #504–#511 foi integrada à `main`; o ganho integrado continua **+0 ponto**. Não atribuir percentual validado apenas por implementação ou por workflows de commits anteriores. A matriz de 100 pontos continua sendo a referência; esta atualização documental não gera pontos.

### Próximas ações objetivas

1. Aguardar os três workflows de #511 no SHA `89bf0b1fa041b6f248a5f0cd0ed8489c8925ac04` e inspecionar logs de qualquer falha.
2. Se todos passarem, solicitar revisão independente sem autoaprovação; manter Draft até então.
3. Reconciliar a cadeia de dependências de favoritos e alertas antes de retarget/merge, repetindo os gates na base final.
4. Prosseguir com auditoria de privacidade por finalidade, inspeção visual responsiva real e acessibilidade manual, que não são substituídas por testes de contrato.


## Homologação concluída no SHA atual da PR #511

A rechecagem terminou no mesmo HEAD `89bf0b1fa041b6f248a5f0cd0ed8489c8925ac04`:

- Sprint 33 QA — run `51706932058`: **success**.
- Hub V1 integration QA — run `51706932100`: **success**; etapa Install, build, TypeScript and lint concluída.
- RUBI Local Authenticated E2E — Four Profiles — run `51706932129`: **success**; todas as etapas essenciais, incluindo ambiente Supabase local descartável, quatro perfis mobile/desktop, relatório completo, evidência sanitizada e descarte do ambiente, concluídas com sucesso.

A PR #511 foi atualizada com os resultados e promovida de Draft para **Ready for review**. Continua aberta e não integrada. Consulta de reviews após a promoção: nenhuma revisão independente registrada. Portanto, o gate de CI está verde, mas revisão independente e inspeção manual de reload/handoff em dispositivo continuam pendentes. A pontuação validada/integrada não muda nesta atualização.


## Consolidação dos gates das PRs de descoberta, favoritos e alertas

Consulta por SHA das PRs #504–#510 confirmou execuções concluídas com sucesso dos workflows associados aos respectivos heads informados nesta auditoria:

- #504: Sprint 33 QA, Hub V1 integration QA e E2E quatro perfis — success.
- #505: RUBI notification integrity, Hub V1 integration QA, Sprint 33 QA e E2E quatro perfis — success.
- #506: Hub V1 integration QA, RUBI notification integrity e E2E quatro perfis — success.
- #507: RUBI notification integrity, Sprint 33 QA, Hub V1 integration QA e E2E quatro perfis — success.
- #508: RUBI notification integrity, Hub V1 integration QA e E2E quatro perfis — success.
- #509: RUBI notification integrity, Hub V1 integration QA e E2E quatro perfis — success.
- #510: RUBI notification integrity, Hub V1 integration QA e E2E quatro perfis — success.

Isso confirma CI verde nos SHAs consultados, não aprovação independente nem prontidão automática para merge. As PRs permanecem abertas; nenhuma revisão independente foi encontrada. Dependências permanecem: #506 depende da base #505; #508 depende de #507; #509 depende de #508; #510 depende de #509. Antes de integrar uma cadeia, retarget para a base correta após cada merge e repetir os gates no novo SHA/base. Não mesclar apenas porque workflows individuais estão verdes.


## Critério B — progressão do consumidor e convite de afiliado (3 pontos)

A evolução consumidor → possível afiliado pertence à experiência do consumidor somente na parte visível: progresso, metas, convite e continuidade no perfil. Candidatura, análise, aprovação, concessão de acesso e operação do painel continuam no fluxo separado de parceiros/Owner.

### Auditoria do que já existe na main

- src/components/profile/RubiAffiliateMiniInvite.tsx já apresenta convite compacto e opcional e consulta getMyRubiAffiliateInvitation.
- src/lib/rubi-affiliate-invitation.functions.ts calcula readiness score em janela de 60 dias: perfil consumidor (25), preferências declaradas (20), pelo menos 3 sinais significativos (20), pelo menos 8 sinais (20) e atividade em 3 dias distintos (15); desbloqueia com score >= 60, desde que não exista perfil parceiro.
- Os sinais atuais incluem visualizações de produto/loja, preferências e eventos de vídeo (video_start, video_complete, RUBI_FEED_VIDEO_VIEW). Há deduplicação parcial por conteúdo/dia e bloqueio conservador quando a consulta atinge o limite de eventos.
- O convite registra eventos de exibido/aberto/pausado/opt-out e direciona ao onboarding de parceiro. Atualmente oferece pausa de 30 dias ou ocultação permanente; não implementa arrastar para dispensar e reaparecer na próxima sessão.
- O perfil já possui XP/missões e aba de rede/indicação, mas não foi comprovada uma linha do tempo dedicada de prontidão para afiliado nem um estado explícito de oportunidade desbloqueada com candidatura e histórico de análise.
- O readiness atual não mede compartilhamentos qualificados de produtos nem tempo assistido verificável. Cliques repetidos, autoplay e loops não podem ser convertidos em mérito.

### Distribuição dos 3 pontos

| Item | Peso | Aceitação obrigatória |
|---|---:|---|
| Sinais qualificados e proteção contra abuso | 1 | Compartilhamentos de produto deduplicados e atribuíveis; vídeo com tempo assistido/limiar verificável e conclusão; frequência por dias; limites contra spam, replay, automação e múltiplas contas. |
| Linha do tempo e metas transparentes | 1 | Perfil mostra patamar atual, critérios, progresso real por critério, histórico de marcos, próximos passos e motivo de bloqueio; estados loading/empty/error/retry; sem números inventados ou promessa de renda. |
| Convite e continuidade no perfil | 1 | Convite pequeno e acessível, dispensável sem bloquear suporte; some na sessão e pode reaparecer em sessão futura; perfil mantém opção desbloqueada; candidatura explícita e auditável, sem aprovar ou abrir painel automaticamente. |

### Regras de elegibilidade e segurança

1. Readiness é convite para solicitar análise, não aprovação nem garantia de comissão.
2. O consumidor permanece consumidor até aprovação explícita. Não criar automaticamente papel, grant, painel, link de venda ou comissão.
3. O motor deve ser server-side, autenticado, idempotente, com eventos permitidos, janela temporal definida e isolamento por usuário.
4. Compartilhamentos contam somente quando a ação útil é comprovada; vídeo conta por tempo real verificável, não por duração declarada pelo cliente ou repetição de play.
5. Preferências declaradas, analytics opcionais e sinais comportamentais são finalidades distintas. O gate C de privacidade precisa resolver a escolha do consumidor antes de usar sinais opcionais para pontuação.
6. Não recompensar recrutamento por si só. Benefício financeiro depende de venda legítima confirmada e regra comercial/legal aprovada.
7. Aprimorar RubiAffiliateMiniInvite, sem duplicá-lo; preservar a bolha azul de suporte existente e não criar popup concorrente.
8. Reutilizar gamificação e registros canônicos quando compatíveis, sem nova tabela/referral ledger por conveniência. Não misturar consumer-to-consumer referral, partner-to-customer acquisition e consumer-to-partner qualification.

### Dependências e estado

C — privacidade/purpose bloqueia qualquer pontuação baseada em analytics ou personalização opcional sem escolha válida. Aprovação comercial e administração de parceiros permanecem fora do fechamento consumidor, exceto a interface de candidatura e o estado seguro que o consumidor consulta.

Estado da auditoria: parcialmente existente, não homologado. O mini convite e readiness score existem na main, mas linha do tempo, compartilhamentos qualificados, tempo assistido confiável, gesto de dispensar/retorno por sessão e candidatura com estado transparente ainda não foram comprovados. Não atribuir pontos até implementação, testes de abuso/privacidade, inspeção responsiva, revisão independente e integração na main.

## Atualização de evidência — PR #511, SHA 2f6bd33f9fbff38268c99d12d7c5c5ebb862acea

Sprint 33 QA run 51708261935 falhou no job qa. A inspeção do log identificou duas asserções de teste desatualizadas em src/lib/support-whatsapp-handoff.test.mjs: uma ainda exigia o padrão anterior de tratamento de erro da configuração, embora o código use Promise.allSettled; a outra procurava nomes de variáveis antigos para normalização do telefone, enquanto a implementação normaliza a variável consolidada number. A correção dos testes foi enviada em commit separado e precisa ser revalidada no novo SHA antes de alterar o estado de aprovação.
