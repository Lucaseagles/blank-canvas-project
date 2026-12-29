> **Reconciliação de continuidade — 29/12/2026**
>
> Esta documentação foi reconstruída sobre a `main` atual (`113c8d25ee42ee3ebc3fa0a960090ee37c26a048`). O conteúdo histórico abaixo é preservado para rastreabilidade, mas snapshots, estados de PR, SHAs e resultados de workflows registrados nas datas anteriores não representam o estado atual automaticamente.
>
> **Estado operacional atual:** foco exclusivo no consumidor final. As pendências independentes identificadas são #569 (Navbar/identidade/Comprar), #570 (Feed: erro versus catálogo vazio), #571 (Preview QA dos Pilares 01–03) e a presente trilha documental de fechamento. #569 e #570 têm quatro workflows verdes no mesmo SHA de cada PR, mas ainda aguardam revisão independente. #571 teve uma falha de contrato no relatório de evidências; a correção explicita que acessibilidade manual permanece NÃO homologada. O pilar 07 e os demais itens só recebem crédito quando houver evidência atual permitida, revisão e revalidação na main.
>
> **Política vigente:** não usar Supabase Local/Branching nem banco remoto de teste; não executar migrations, DDL/DML, grants, policies, deploys ou escritas no Supabase conectado/produção. Não contar workflows de SHAs antigos como evidência de um HEAD novo. Não declarar acessibilidade manual, checkout/pagamento Kairos, jornadas autenticadas ou Consumidor 100% sem provas correspondentes. Nenhuma PR deve ser integrada sem revisão formal e autorização específica.
>
> Esta atualização não declara a Copy 2/9 concluída, não aprova critérios e não autoriza merge.

---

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
**Surfaces:** all 20 mapped consumer surfaces plus global shell/navigation.  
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

1. The current consumer audit route inventories 20 consumer-facing surfaces; the inventory is a map for homologation, not proof that those surfaces have passed.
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


## Inventário mestre ampliado — experiência completa do consumidor final

Este inventário consolida os requisitos de produto definidos para a RUBI Eagles em conversas anteriores e confronta-os com as 20 superfícies atualmente enumeradas em `src/routes/admin/consumer-experience-audit.tsx`. Ele não muda o limite de 100 pontos nem declara homologação. Funcionalidades globais e subfluxos são detalhados abaixo para evitar que uma rota mapeada esconda lacunas internas.

### 1. Entrada, identidade e onboarding do consumidor

**Experiência desejada**
- Uma única porta clara para o consumidor: **Comprar**. As áreas de vender e monetizar pertencem a outros contextos e não devem aparecer como seletor confuso de login na jornada de compra.
- Cadastro/login do consumidor deve concluir onboarding e encaminhar ao Feed; em visitas futuras, não pedir novo login se a sessão válida existir.
- OAuth/Google e confirmação de e-mail precisam preservar destino, produto, código de indicação permitido e estado da jornada após autenticação.
- Separar conta anônima, consumidor autenticado, Owner e perfis comerciais por autorização real; não inferir papel por texto do cliente.
- Acesso ao catálogo público não deve ser bloqueado por consentimentos opcionais de marketing/analytics.

**Homologação**
- Primeiro cadastro, confirmação de e-mail, Google, login seguinte, sessão persistente, logout, sessão expirada, deep link e retorno para a tela/produto de origem.
- E2E anônimo e autenticado em mobile e desktop; autorização negativa para rotas e dados de outros perfis.
- Estados de erro, loading, retry, validação, senha e sessão expirada; navegação por teclado/leitor de tela.

### 2. Home, Feed e descoberta personalizada

**Experiência desejada**
- Home como entrada premium única, com hierarquia simples para Feed, vídeos, RUBI Store e Achadinhos/Marketplace.
- Feed com recomendações úteis e explicáveis, respeitando preferências declaradas, origem do catálogo e controles do consumidor.
- Perfil dinâmico pode distinguir interesses permanentes, interesses recentes e intenção atual; rejeição/ocultação de conteúdo deve ser respeitada.
- Comparação de vantagem real deve considerar preço, frete, cupom, prazo, qualidade, garantia, disponibilidade e benefícios, sem declarar vencedor quando dados forem ausentes.
- Priorizar RUBI Store quando a vantagem for comprovada, sem esconder opções externas relevantes.
- Testar recomendações sem histórico, com histórico, após rejeição, com preferências explícitas e com personalização opcional recusada.
- Laboratório A/B/bandit, radar, busca por imagem, montador e assistente são capacidades estratégicas; só entram como concluídas quando existirem, forem explicáveis, seguras e aprovadas. Não são presumidas pela existência de heurísticas.

### 3. Vídeos e RUBI Story

**Experiência desejada**
- Feed de vídeos com reprodução real, controles acessíveis, continuidade, pausa, progresso, conclusão, favoritos/salvos e associação tipada ao produto correto.
- Vídeos podem ser administrados pelo Owner, publicados por links externos ou submetidos por parceiros conforme revisão/licença; o consumidor só vê conteúdo aprovado, disponível e autorizado.
- Vídeos de produtos Marketplace devem abrir detalhe Marketplace; vídeos de produtos RUBI Store devem abrir detalhe `hub_products`. Nunca resolver catálogo por coincidência de UUID, título ou SKU.
- Stories podem conter vídeo/foto, oferta, produto, CTA e prazo/expiração; mídia e direitos editoriais devem ser válidos. Conteúdo expirado, revogado ou sem destino válido não pode continuar como oferta ativa.
- Não contabilizar autoplay, replay infinito ou simples abertura como tempo qualificado de vídeo.

**Homologação**
- Reprodução, pause/resume, áudio, mute, avanço, erro de mídia, URL expirada, indisponibilidade, vídeo sem produto, produto removido, destino incorreto, direitos revogados, Story expirado e acessibilidade.
- Evidência de tempo assistido deve vir de medição confiável e deduplicada antes de alimentar metas ou ranking.

### 4. Marketplace, Achadinhos e ofertas externas

**Experiência desejada**
- Achadinhos é uma área de descoberta e conversão, não um mural de links sem contexto.
- Suportar origens externas como TikTok Shop, Shopee, Instagram, Kwai, SHEIN, Mercado Livre e outras fontes aprovadas, com link/destino claramente identificado.
- Exibir preço, desconto, frete, cupom, prazo, reputação, disponibilidade e condições apenas quando a fonte comprovar e a informação estiver atualizada.
- Diferenciar **Ofertas do dia** (`/deals`), **Ofertas** (`/offers`) e **Em alta** (`/trending`); não fundir suas regras ou rótulos.
- Links externos devem ser validados/allowlisted, e tracking deve guardar somente dados mínimos (por exemplo, host), nunca tokens brutos ou URLs sensíveis em analytics.
- A RUBI não deve afirmar estoque, garantia, preço final ou política de devolução que pertence ao marketplace sem fonte verificável.

**Homologação**
- Links válidos/inválidos, host não aprovado, redirecionamento, produto indisponível, preço alterado, cupom expirado, ausência de dados, volta ao app e telemetria permitida.
- Fixtures fictícias devem permanecer identificadas como demonstração e isoladas de produção.

### 5. RUBI Eagles Store — vitrine própria

**Experiência desejada**
- A RUBI Store é a vitrine própria e deve ocupar posição principal de conversão quando houver oferta com vantagem comprovada.
- Página de loja com seções editoriais, banners, categorias, Stories, campanhas e produtos; imagens fortes, vídeos, copy e descrição completos e confiáveis.
- Detalhe do produto deve apresentar mídia, benefícios, especificações, preço cadastrado, fornecedor/entrega quando aplicável, perguntas frequentes, produtos relacionados e CTA coerente.
- Produtos da RUBI Store vêm de `hub_products`; não consultar nem gravar em `products` por semelhança.
- Exibir apenas produtos ativos, aprovados, com preço positivo e checkout seguro revalidado no servidor.
- Exemplos/demos em cada aba devem estar rotulados como demonstração; nunca simular venda real, avaliação real, estoque ou prova social.

**Homologação**
- Catálogo vazio, produto ativo/inativo, fornecedor inválido, preço ausente, mídia quebrada, variação, indisponibilidade, relacionados, Stories e campanha.
- Validar que o CTA só abre destino HTTPS aprovado e que o produto não é apresentado como comprado/pago.

### 6. Busca, categorias e navegação

**Experiência desejada**
- Busca com sugestões, filtros, ordenação, categorias, preço e estados sem resultados.
- A origem do resultado deve ser explícita: Marketplace `products` ou RUBI Store `hub_products`.
- Busca unificada só pode ocorrer com identidade tipada e roteamento correto; não misturar catálogos para facilitar a query.
- Categorias e coleções devem ter navegação consistente, breadcrumbs quando necessário, filtros preservados e retorno à posição/contexto.
- Busca por imagem e assistente de descoberta permanecem capacidades planejadas, não entregues por inferência.

**Homologação**
- Consulta vazia, termo parcial, acentos, typo, filtro combinado, ordenação, paginação, sem resultados, erro de fonte, retry, mudança de catálogo, deep link e retorno.

### 7. Favoritos, histórico, alertas e notificações

**Experiência desejada**
- Favoritos com adicionar/remover, sincronização, isolamento por usuário e retorno à origem correta do catálogo.
- Histórico com persistência e retomada, distinguindo sessão anônima e autenticada; retenção e exclusão devem refletir a política real.
- Alertas de preço: criar, editar, pausar, reativar, excluir, disparar e marcar notificação como lida; estados de erro e retry.
- Evitar duplicidade de alertas e operações concorrentes; confirmar que uma alteração afetou exatamente a linha do próprio usuário.
- Notificações devem ter origem, finalidade, preferências e deep link seguros; não afirmar entrega se somente houve criação de evento.
- Benefícios, cupons e recompensas só podem aparecer com regra publicada, elegibilidade comprovada e condições claras.

**Homologação**
- Duas contas não podem ver, editar ou remover dados uma da outra; testes de zero-row/RLS, concorrência, refresh, logout/login e estados vazios.

### 8. Perfil, preferências, compras e evolução do consumidor

**Experiência desejada**
- Perfil mantém dados, preferências, categorias, privacidade, favoritos/histórico, notificações, vídeos salvos, suporte e acompanhamento sem apagar abas/funções existentes ao integrar novas.
- Acompanhamento de intenção/declaracão de compra precisa deixar claro que declaração não é pedido pago.
- Linha de evolução do consumidor inclui missões/XP existentes sem misturar pontuação lúdica com autorização comercial.
- Evolução para possível afiliado deve mostrar metas transparentes, sinais qualificados, progresso e marcos. Convite compacto é dispensável e pode reaparecer na próxima sessão conforme regra clara; a oportunidade também fica acessível no perfil.
- Desbloqueio significa **direito de solicitar análise**, nunca aprovação automática, comissão, grant, link ou painel.
- Não contar recrutamento, cadastro, clique repetido ou convite enviado como venda ou contribuição comercial confirmada.

**Homologação**
- Preservar abas e dados ao longo de mudanças; estado desbloqueado, candidatura, pendência, rejeição/necessidade de informação e aprovação devem ser estados explícitos e autorizados.
- O consumidor só vê seu próprio progresso e status; nenhum dado pessoal de convidados ou outros usuários é exposto.

### 9. Compartilhamento, suporte e continuidade

**Experiência desejada**
- Compartilhar produto, oferta, vídeo ou Story deve preservar a origem e o destino correto, sem falsificar atribuição ou venda.
- O suporte usa a bolha azul já existente, global no layout raiz. Aprimorar o mesmo componente; não criar outro botão/popup de suporte.
- Conversa autenticada deve persistir e retomar com isolamento por usuário; sessão anônima pode permanecer local quando esse for o contrato.
- FAQ deve continuar utilizável se a configuração WhatsApp falhar; falha de uma fonte não descarta a outra.
- Handoff WhatsApp só ocorre depois de confirmar persistência; contexto enviado deve ser mínimo e sem segredos.
- O convite de afiliado é um elemento distinto, menor e não concorrente com a bolha de suporte.

### 10. Pré-checkout, checkout externo e retorno

**Experiência desejada**
- Preservar a jornada consumidor-first antes do redirecionamento: resumo do produto, origem, condições, destino validado, login/Google se necessário, retorno ao produto e explicação de que o checkout é externo.
- Marketplace: abrir URL afiliada configurada e validada; não representar clique como pedido RUBI.
- RUBI Store: `RubiPreCheckout` revalida produto, fornecedor, preço e host HTTPS aprovado no servidor.
- Kairos/Kaiross é fronteira externa. A RUBI não controla confirmação de pagamento após o redirecionamento sem API/webhook/integração real comprovada.
- Marcador de retorno, UTM, clique, declaração do consumidor ou importação manual não se tornam confirmação financeira automática.
- Acompanhamento deve separar: intenção, declaração, aguardando reconciliação externa, confirmação documentada e estado desconhecido. Não inventar status pago.
- Qualquer reconciliação futura por arquivo/CSV deve ser manual, auditada, idempotente e explicitamente identificada como importação; não presumir que exista integração automática.

**Homologação**
- Anônimo/autenticado, login no meio, retorno com/sem marcador, link inválido, host não permitido, preço alterado, produto inativo, falha de rede, clique duplicado, retry e declaração repetida.
- Provar que status permanece desconhecido/aguardando reconciliação sem evidência de provedor.

### 11. Direção visual Premium 1 e responsividade

- Identidade RUBI: azul, preto e azul-claro; prata e dourado como acentos sazonais discretos. Não usar rosa como identidade.
- Natal e outras campanhas sazonais podem mudar banners/acentos, mas não alterar a identidade-base nem prejudicar legibilidade.
- Cards de produto, carrosséis, imagens e vídeos precisam ter hierarquia, recorte, proporção, carregamento e fallback coerentes.
- Microinterações discretas apenas em ações; sem animações contínuas/loop, excesso de efeitos, sobreposição, texto vertical acidental, corte de conteúdo ou botão inacessível.
- Mobile é prioritário, mas tablet e desktop precisam de layout deliberado, não apenas esticamento da versão mobile.
- Acessibilidade: foco visível, ordem lógica, nomes acessíveis, contraste, alvos de toque, teclado, leitor de tela, zoom, reduced motion, feedback não dependente de cor e formulários com erro anunciado.

### 12. Conteúdo e governança que impactam o consumidor

- Reutilizar editores canônicos de banners, categorias, seções Store, Stories, vídeos e campanhas.
- Shadow Master/Owner precisa de preview isolado, validação de mídia, link, contraste, período, prioridade, expiração, versão, histórico e rollback antes de publicar experiência global.
- Publicação de conteúdo não pode alterar produção sem autorização e trilha auditável.
- Sazonalidade precisa de prévia completa de todas as superfícies impactadas, agendamento, fallback e reversão.
- Não construir um segundo editor, tabela de tema, catálogo ou central de suporte se já existe fonte canônica adequada.

### 13. Matriz operacional de homologação por superfície

Cada uma das 20 superfícies do inventário atual deve ser validada em quatro dimensões: (a) comportamento feliz, (b) estados de loading/empty/error/retry e indisponibilidade, (c) segurança/privacidade/origem dos dados, (d) mobile/tablet/desktop + teclado/leitor de tela. O suporte global e as transições entre superfícies também precisam de E2E.

| Superfície mapeada | Jornada que precisa ser provada |
|---|---|
| Início | Entrada, navegação, vitrines, banners e destinos válidos |
| Feed | Preferências, recomendações, rejeição, personalização e retorno |
| Vídeos | Playback, progresso, associação e destino do produto |
| Categorias | Taxonomia, filtros e navegação |
| Ofertas do dia | Curadoria diária, validade e condições |
| Ofertas | Listagem, filtros e destino |
| Em alta | Ordenação e sinais comprovados |
| Busca | Query, sugestões, filtros, origem tipada e histórico |
| Favoritos | Salvar, remover, sincronizar e isolar |
| Histórico | Persistir, retomar, limpar e respeitar sessão |
| Alertas | Criar, editar, pausar, reativar, excluir e notificar |
| Perfil | Dados, preferências, privacidade, evolução e abas preservadas |
| RUBI Store | Vitrine, seções, catálogo e conversão externa |
| Stories | Mídia, validade, produto e CTA |
| Catálogo Marketplace | Fonte products e navegação |
| Detalhe Marketplace | Mídia, avaliação, oferta e link externo |
| Detalhe RUBI Store | Fonte hub_products, conteúdo e pré-checkout |
| Pré-checkout | Revalidação, autenticação e redirecionamento |
| Retorno do checkout | Estado honesto, reconciliação e continuidade |
| Suporte | Persistência, retomada, FAQ e handoff |

### 14. Regra de exemplos e conteúdo demonstrativo

O consumidor não deve encontrar abas vazias por falta de fixtures de homologação. Cada aba/superfície deve ter pelo menos um exemplo representativo em ambiente de demonstração e idealmente três para demonstrar variedade. Dados fictícios precisam de rótulo claro, isolamento de produção e nenhuma aparência de venda/avaliação real. Em produção, ausência de conteúdo deve gerar estado vazio bem desenhado, não números ou ofertas inventadas.

### 15. Critério de conclusão do consumidor final

A conclusão exige simultaneamente:
1. Todas as 20 superfícies e subfluxos relevantes inventariados e reconciliados com as rotas/componentes reais.
2. Cadastro, login, sessão e continuidade do consumidor comprovados.
3. Catálogos Marketplace e RUBI Store separados e tipados em toda a jornada.
4. Vídeos/Stories e seus destinos comprovados.
5. Busca, favoritos, histórico, alertas, notificações, perfil, suporte e pré-checkout com estados e persistência corretos.
6. Privacidade por finalidade aprovada e enforcement server-side, sem consentimento presumido.
7. UI Premium 1 inspecionada em navegador real em mobile/tablet/desktop.
8. Acessibilidade automatizada e manual, inclusive em dispositivo real.
9. E2E anônimo e autenticado, quatro perfis e testes negativos de autorização no mesmo SHA candidato.
10. Revisão independente, evidência anexada, merge em main e revalidação no SHA resultante.
11. Nenhuma alegação de venda/pagamento/estoque/avaliação ou integração externa sem fonte comprovada.

O inventário de 20 superfícies não substitui a rubrica de 100 pontos; ele detalha os critérios para impedir que o score esconda lacunas internas. O score permanece limitado a 100 e cada evidência só pode ser contabilizada uma vez.


## Atualização de inventário completo — 24/12/2026

A matriz foi ampliada para registrar a estrutura completa da experiência consumidor-first, consolidando decisões anteriores sem incluir como escopo de implementação as áreas de lojista e parceiros. O inventário agora descreve entrada/onboarding, home/feed, vídeos e Stories, Marketplace/Achadinhos, RUBI Store, ofertas, busca/categorias, favoritos, histórico, alertas/notificações, perfil/preferências/compras, evolução para possível afiliado, compartilhamento, suporte, pré-checkout/retorno, UX Premium 1, conteúdo/Owner e privacidade.

A auditoria da rota `/admin/consumer-experience-audit` identificou **20 superfícies mapeadas** (não 18). A rubrica foi corrigida para referenciar 20; os subfluxos globais (onboarding, consentimento, continuidade e suporte) também estão descritos, sem criar pontos extras ou ultrapassar 100. O inventário completo detalha as jornadas de aceitação, mas não é evidência de que as telas foram homologadas.

Commits documentais da ampliação: `02ad2ac459453bd06e91ad0a5a20fa882da10b78`, `3a48a9b8896c3541ff14a1022b262f8bce6ec666` e atualização consolidada `a314bc52452dff3077ffa60c1facc8a1b0a84eaa`, na branch `sprint/consumer-100-closeout-20261224`. O documento continua fora da main e não soma pontos de implementação/integração.

### Rechecagem da PR #511 após correção de testes

Head consultado: `285163d181a75830a8c2c025ab53330c539ae754`.

- Sprint 33 QA — run `51710239334`: **success**.
- Hub V1 integration QA — run `51710239333`: **success**.
- RUBI Local Authenticated E2E — Four Profiles — run `51710239304`: **success**.
- Os três workflows estão concluídos com sucesso no mesmo SHA.
- Revisão independente: nenhuma review registrada.
- PR #511: aberta, Ready for review, não integrada.

O estado anterior “in_progress” foi superado pelo resultado final de sucesso. A #511 não deve ser considerada aprovada até revisão independente e inspeção manual exigida. Não somar pontos integrados nesta atualização.


## Revalidação consolidada das PRs consumidoras — 25/12/2026

Esta seção substitui qualquer estado anterior de workflow registrado acima quando houver divergência. Os resultados abaixo foram consultados por SHA exato; não significam revisão independente nem integração.

| PR | HEAD consultado | Workflows concluídos com sucesso no HEAD | Estado de integração/revisão |
|---|---|---|---|
| #504 busca/histórico | `777ecea705beb4058518a10508e685a7262b6ed8` | Sprint 33 QA; Hub V1 integration QA; Four Profiles E2E | Aberta; sem review independente; não integrada |
| #505 remoção segura de favorito | `6596d6c67aa882d39e5fbf86cd72657f74288b07` | Notification integrity; Hub V1; Sprint 33 QA; Four Profiles E2E | Aberta; sem review independente; não integrada |
| #506 remover favorito na lista | `566de7ea487317544594270948d6d2b689b39978` | Notification integrity; Hub V1; Four Profiles E2E | Aberta; depende de #505; sem review independente |
| #507 serialização de alertas | `8a0fefea71b7c5061866d7853a2432e04bee2e3e` | Notification integrity; Sprint 33 QA; Hub V1; Four Profiles E2E | Aberta; sem review independente; não integrada |
| #508 pausar/reativar alertas | `99769a6e12057ed4ee0f9ca639ed66fb7bb0712a` | Notification integrity; Hub V1; Four Profiles E2E | Aberta; depende de #507; sem review independente |
| #509 editar preço-alvo | `fe9b6035cff241188c44f4839de478bc2bcd6ffd` | Notification integrity; Hub V1; Four Profiles E2E | Aberta; depende de #508; sem review independente |
| #510 criação sem duplicidade | `857c2ad736f1ea9493ebfcc8dabc1d089c1a03f4` | Notification integrity; Hub V1; Four Profiles E2E | Aberta; depende de #509; sem review independente |
| #511 continuidade do suporte | `285163d181a75830a8c2c025ab53330c539ae754` | Sprint 33 QA; Hub V1; Four Profiles E2E | Aberta; pronta para review; sem review independente; não integrada |

### Dependências de integração

- #504, #505, #507 e #511 têm base diretamente na `main` e podem ser avaliadas como trilhas independentes.
- #506 só deve ser retargetada para `main` depois da integração de #505, com reexecução dos gates no novo SHA.
- #508 depende de #507; #509 depende de #508; #510 depende de #509. A cadeia deve ser integrada em ordem e cada PR retargetada/revalidada após o predecessor entrar na `main`.
- Nenhuma dessas PRs foi integrada nesta consulta. Não executar merge automaticamente: revisão independente e decisão de prontidão continuam obrigatórias.

### Atualização da PR #511

O E2E Four Profiles terminou com sucesso no run `51710239304`; portanto, o estado anterior “in_progress” está superado. Os três workflows estão verdes no mesmo SHA. A revisão independente permanece pendente.

### Pontuação

Workflows verdes demonstram gates automatizados, mas não substituem revisão, inspeção visual/acessibilidade manual, aceitação de domínio nem integração. O ganho oficial integrado permanece **+0 ponto** nesta atualização. Não converter oito PRs com workflows verdes em percentual de conclusão.

### Lacuna transversal prioritária — privacidade por finalidade

A inspeção direta de `src/lib/analytics.ts` confirma que `trackEvent` cria/reutiliza IDs anônimo e de sessão e tenta inserir eventos sem consultar uma preferência geral de finalidade. `src/lib/personalization.functions.ts::updateInterestScore` valida a identidade opcional e grava sinais comportamentais; a conclusão de vídeo também pode chamar a RPC de pontos. Isso exige classificar cada evento e separar telemetria, recomendação e gamificação. Não criar gate genérico, consentimento presumido ou migration antes de decisão explícita sobre finalidade, padrão, retenção e revogação. A auditoria existente `docs/privacy/rubi-consumer-purpose-consent-inventory-2026-12-23.md` continua sendo a base, e seus itens de decisão permanecem abertos.


### Limite da evidência automatizada da central de auditoria

A inspeção de `src/lib/rubi-consumer-experience-audit.test.mjs` mostra que o teste atual confirma a presença textual das 20 superfícies, a separação dos catálogos e a redação honesta sobre checkout/suporte. Ele também confirma que lacunas de preview/tema/rollback/acessibilidade permanecem marcadas como pendentes. **Esse teste é um contrato estático da matriz; não navega pelas 20 rotas nem prova os fluxos reais.**

O teste `src/lib/rubi-analytics-privacy-hardening.test.mjs` verifica a migration, RLS/grants e o smoke PostgreSQL local em Supabase descartável. Ele prova controles de acesso e privilégio, mas não prova consentimento por finalidade, retenção, exportação, exclusão ou revogação.

Portanto, o próximo critério técnico não é ampliar o número de linhas do inventário: é criar cobertura de comportamento real por rota/fluxo e completar a matriz de finalidade com todos os writers diretos, incluindo app shell, PopupTimingController, writer canônico, personalização e writers server-side. As decisões de finalidade/default/retenção/revogação seguem como dependência Owner + revisão de privacidade; nenhum gate genérico será implementado por suposição.


## Matriz ampliada de writers e finalidades — auditoria estática em main

A busca no código de `main` confirmou múltiplos caminhos de escrita. Esta lista registra writers diretamente encontrados; ainda não é uma prova de call graph exaustivo nem uma decisão de base legal.

| Writer/caminho | Evento/operação observada | Efeito/destino | Critério que falta |
|---|---|---|---|
| `src/routes/__root.tsx` | `SESSION_START` via RPC `track_event` | Identificadores anônimo/sessão e evento de início | Definir se é operação necessária ou analytics opcional; evitar criar IDs persistentes antes da escolha aplicável |
| `src/components/PopupTimingController.tsx` | `POPUP_TIMING_TRIGGER` via RPC | Gatilhos de navegação/tempo/dispositivo usados na temporização de popup | Separar cooldown funcional de rastreamento; classificar cada gatilho e aplicar a política aprovada |
| `src/lib/analytics.ts::trackEvent` | Busca, feed, produto, Stories, vídeo, outbound e outros eventos de UX | Insert em `analytics_events`; cria/reutiliza IDs anônimo e sessão | Matriz evento→finalidade/campos/retention; gate consistente no writer canônico e em todos os chamadores |
| `src/lib/personalization.functions.ts::updateInterestScore` | `view`, `click`, `favorite`, `video_start`, `video_complete` | RPC `record_consumer_interest_signal`; pode chamar `grant_points` em conclusão de vídeo | Desacoplar telemetria, perfil comportamental e recompensa; escolha separada e efeito de revogação |
| `src/lib/social-cross-promo.functions.ts::trackFollowIntent` | `FOLLOW_CLICK` | Insert direto via service role em `analytics_events` | Classificar finalidade e minimização; não presumir que autenticação autoriza analytics |
| `src/lib/rubi-onboarding-quiz.functions.ts` | `RUBI_AFFILIATE_APPLICATION_SUBMITTED` | Insert best-effort via service role após onboarding de candidatura | Distinguir registro operacional da candidatura de métrica opcional do funil; não bloquear o onboarding por falha telemétrica |
| Scripts/smokes de teste | Inserts de fixtures em `analytics_events` | Apenas banco descartável/homologação | Garantir isolamento; não tratar fixtures como eventos de produção |

### Separações obrigatórias

1. **Telemetria:** medir navegação, impressões, cliques e funil.
2. **Personalização comportamental:** criar/atualizar afinidade e perfil inferido.
3. **Gamificação:** conceder pontos por ação elegível, sem depender da aceitação de analytics se a recompensa fizer parte de uma ação solicitada e aprovada.
4. **Preferência declarada:** categorias e escolhas fornecidas diretamente pelo consumidor.
5. **Operação/segurança:** autenticação, integridade, prevenção de abuso e registros necessários à execução.
6. **Comunicação:** push, WhatsApp e reengajamento, cada um com finalidade/canal próprios.

Não consolidar esses seis domínios em um único booleano. Não usar login, consentimento WhatsApp, categoria escolhida, opt-out de prova social ou presença de conta como autorização implícita para outro domínio.

### Testes que deverão existir após a decisão de produto/privacidade

- visitante anônimo com escolha desconhecida, aceita, recusada e revogada;
- usuário autenticado com os mesmos quatro estados;
- tentativa de bypass chamando diretamente RPC/server function;
- nenhum ID analítico persistente opcional criado antes da escolha aplicável;
- recusa de analytics não bloqueia login, Feed básico, busca solicitada, favoritos, vídeo, suporte ou pré-checkout;
- recusa de personalização comportamental não apaga categorias declaradas;
- desligar analytics não impede pontos válidos de gamificação, se a regra de recompensa for mantida;
- revogação interrompe gravações futuras em todos os writers diretos e canônicos;
- retenção, exportação, exclusão/anonymização e limpeza de derivados testadas;
- erro ao consultar preferência falha de forma conservadora para processamento opcional, sem derrubar a jornada essencial.

### Estado honesto

- Writers diretos identificados nesta varredura: **6 caminhos de aplicação**, mais fixtures de teste.
- Inventário exaustivo de todos os call sites e RPCs: **pendente**.
- Decisão Owner sobre default, finalidade, retenção e revogação: **pendente**.
- Revisão de privacidade/jurídica: **pendente**.
- Gate de consentimento e testes de enforcement: **não implementados**.
- Nenhuma migration ou escrita em produção foi realizada.


## Auditoria de cobertura comportamental real — comparação com os E2Es existentes

Data da inspeção: 25/12/2026. Arquivos consultados diretamente na `main`:

- `scripts/rubi-local-authenticated.e2e.spec.mjs` — SHA `2d1a5295dd41fc8cc8f6b3c16d939ebe0fa9d9a5`, 580 linhas.
- `scripts/rubi-local-story-offer.e2e.spec.mjs` — SHA `50447d16bd72ffc78453aa4f76565589ce6306ee`, 203 linhas.
- `src/routes/admin/consumer-experience-audit.tsx` — SHA `44d726c1601385a8cdc53c9a95c3ae041e10313b`.

### O que os E2Es identificados realmente cobrem

| Jornada | Evidência encontrada | Limite |
|---|---|---|
| Autenticação dos quatro perfis | Suite autenticada parametrizada para mobile e desktop | Prova entrada e destino protegido; não prova todas as rotas de consumidor |
| Vídeos | Jornada do consumidor abre `/videos` e verifica ausência de erro de carregamento | Não cobre integralmente player, pausa, retomada, legendas, preferência, estados vazios e todos os vínculos |
| RUBI Store | Master cria/publica/edita/remove fixture; consumidor encontra produto na Store e busca | Cobertura concentrada no catálogo/CRUD e descoberta do fixture; não é homologação de todos os detalhes, filtros, recomendações e pré-checkout |
| Cadastro/onboarding | Confirmação de e-mail, onboarding do consumidor e retorno ao Feed no login seguinte | Não comprova todos os estados de sessão expirada, recuperação de senha, cancelamento e falhas de rede |
| Continuidade de aquisição | Confirmação de e-mail preserva `partner_ref` e first-touch | Não equivale a jornada completa de parceiros nem amplia o escopo atual para outras áreas |
| RUBI Story | Bloqueia publicação sem checkout oficial, sem direitos, com revisão obsoleta ou produto/fornecedor inativo; cobre Story aprovado até limite HTTPS autorizado | Não cobre todas as superfícies nem prova compra/pagamento externo |
| Controle de acesso | Não-Owner não entra no painel Master | Deve continuar junto aos testes de isolamento de dados por conta e por recurso |

### Cobertura não demonstrada por esses dois arquivos

A consulta desses E2Es não encontrou testes comportamentais dedicados e completos para:

- Início e Feed: personalização com escolha recusada, recuperação de erro, paginação/continuação e ranking verificável.
- Categorias, Ofertas do dia, Ofertas e Em alta: filtros, ordenação, conteúdo indisponível, campanhas expiradas e diferenciação sem dados fictícios.
- Busca: resultados Marketplace e RUBI Store tipados, filtro, ordenação, erro, vazio, repetição e histórico em cenários de falha. Há PR de histórico de busca, mas seu contrato estático não substitui o teste comportamental da tela.
- Favoritos: salvar/remover, sincronização entre dispositivos/sessões, falha de gravação e isolamento por usuário.
- Histórico: persistência, limpeza/retenção, retomada e fronteira entre anônimo e autenticado.
- Alertas: criar/duplicar/editar/pausar/reativar/excluir, transição disparado, falha e entrega real.
- Perfil: preferências declaradas, privacidade, notificações, compras declaradas e acessibilidade das abas.
- Detalhe Marketplace e detalhe RUBI Store: preço/origem/mídia, links validados, indisponibilidade, recomendações e CTA correspondente a cada catálogo.
- Pré-checkout e retorno: contexto após autenticação, retorno externo, retry, marcador local e declaração explicitamente não confirmada.
- Suporte: reidratação após reload, FAQ, persistência antes do WhatsApp, erro e navegação por teclado/leitor de tela. PR #511 acrescenta cobertura automatizada, mas segue fora da main até revisão/merge.
- Compartilhamento: destino seguro, preview, cópia, fallback e não exposição de tokens.
- Progressão consumidor→convite RUBI Indica: sinais qualificados, timeline transparente, pausa/recusa e retorno sem mudança automática de papel.

**Importante:** “não encontrado nestes dois E2Es” não significa “não existe em nenhum teste do repositório”. Significa que essa cobertura ainda não foi comprovada pelo par de suítes auditado; outros testes unitários/contratuais existem e devem ser ligados ao mapa de evidências antes do fechamento.

### Plano de homologação por fatias sem duplicação

1. **Discovery:** uma suíte de jornada que percorra Início → Feed → Categorias → Ofertas/Em alta → Busca, com origem do catálogo explícita e estados carregando/vazio/erro/retry.
2. **Catálogos e conteúdo:** suíte Marketplace vs RUBI Store, detalhe correto, vídeo/Story vinculado ao produto certo, produto indisponível e link externo validado.
3. **Relacionamento:** suíte Favoritos + Histórico + Alertas, com recarga, sessão, duas contas isoladas, concorrência, erro e repetição idempotente.
4. **Conta e confiança:** perfil/preferências/privacidade, suporte azul, compartilhamento e recuperação de sessão.
5. **Conversão:** pré-checkout, autenticação no meio do caminho, retorno, retry e declaração; jamais afirmar pagamento sem evidência externa.
6. **Premium 1 e acessibilidade:** capturas e inspeção de cada superfície em 390×844, tablet e desktop; teclado, foco, leitor de tela, contraste, zoom, reduced motion, overflow e alvos de toque.
7. **Release:** gates obrigatórios no mesmo SHA, review independente, evidência sanitizada, merge autorizado e reexecução dos gates na `main`.

### Regra de pontuação por evidência

- Teste estático/regex: comprova contrato textual, não comportamento visual ou funcional.
- Teste unitário/server: comprova regra isolada, não jornada completa.
- E2E real no navegador: comprova apenas os passos e estados executados.
- Captura visual: comprova aparência naquele viewport/estado, não acessibilidade completa.
- Auditoria manual: precisa registrar dispositivo, versão, roteiro, resultado e defeitos.
- PR aberta: não conta como integrada.
- Resultado em SHA antigo: não conta como evidência do HEAD atual.
- Falha, skip, flaky, estado pendente ou artefato ausente: critério não aprovado até nova execução válida.

Não atribuir pontos às lacunas acima apenas porque existe uma rota, componente, teste de contrato ou PR aberta. Cada item da rubrica mantém seu peso original e precisa de evidência vinculada.


## Correção de precisão — cobertura real de Favoritos e Histórico

Na revisão cruzada da suíte `scripts/rubi-local-authenticated.e2e.spec.mjs`, foi confirmado que o fluxo de CRUD do produto descartável também executa uma jornada de consumidor autenticado para Favoritos e Histórico. A matriz anterior, na seção “Cobertura não demonstrada por esses dois arquivos”, generalizou incorretamente esses dois módulos como não cobertos. Esta correção substitui aquela leitura:

| Módulo | Cobertura já comprovada no E2E existente | O que ainda falta provar |
|---|---|---|
| Favoritos RUBI Store | Consumidor adiciona o produto aos favoritos; vê na lista; recarrega e confirma persistência; remove pela página do produto e confirma remoção da lista | Isolamento entre duas contas; falha/retry; sincronização entre dispositivos; remoção direta na lista com confirmação de erro/RLS; catálogo Marketplace separado |
| Histórico | Abrir detalhe do produto gera registro; consumidor encontra o item no histórico; remove; recarrega e confirma que permanece removido | Isolamento entre contas; política/limite de retenção; comportamento anônimo→autenticado; falha/retry; paginação e mistura correta de catálogos |

**Regra de auditoria:** a cobertura acima recebe crédito somente nos subcritérios e estados efetivamente exercitados. Não equivale a homologação integral dos módulos nem cobre automaticamente Marketplace, privacidade, retenção, acessibilidade ou todos os estados de erro. Os testes de contrato e PRs #505/#506 complementam a evidência de integridade, mas permanecem não integrados até merge e revalidação na `main`.

## Estado atualizado das PRs filhas — consulta de 25/12/2026

Consulta direta ao GitHub confirmou:

| PR | HEAD consultado | Gates automatizados no HEAD | Revisão independente | Estado de integração |
|---|---|---|---|---|
| #507 | `8a0fefea71b7c5061866d7853a2432e04bee2e3e` | Notification integrity, Sprint 33 QA, Hub V1 QA e Four Profiles E2E: success | Nenhuma review registrada | Aberta; não integrada |
| #508 | `99769a6e12057ed4ee0f9ca639ed66fb7bb0712a` | Notification integrity, Hub V1 QA e Four Profiles E2E: success | Nenhuma review registrada | Aberta; depende de #507 |
| #509 | `fe9b6035cff241188c44f4839de478bc2bcd6ffd` | Notification integrity, Hub V1 QA e Four Profiles E2E: success | Nenhuma review registrada | Aberta; depende de #508 |
| #510 | `857c2ad736f1ea9493ebfcc8dabc1d089c1a03f4` | Notification integrity, Hub V1 QA e Four Profiles E2E: success | Nenhuma review registrada | Aberta; depende de #509 |
| #511 | `285163d181a75830a8c2c025ab53330c539ae754` | Sprint 33 QA, Hub V1 QA e Four Profiles E2E: success | Nenhuma review registrada | Aberta; não integrada |

Os resultados foram consultados por SHA exato. A ausência de reviews foi confirmada pela lista de revisões de cada PR. Gates verdes não significam aprovação independente, e nenhuma dessas PRs deve ser marcada como integrada. A cadeia #507→#508→#509→#510 continua exigindo integração em ordem, retarget para `main` e reexecução dos gates após cada mudança de base.

### Próxima fatia de implementação comportamental

Com Favoritos e Histórico parcialmente cobertos, a lacuna mais objetiva dentro da jornada de relacionamento passa a ser **Alertas de preço**: criar, impedir duplicidade concorrente, editar alvo, pausar/reativar, excluir, respeitar o disparo e isolar notificações por consumidor. As PRs #507–#510 implementam parte dessa integridade e têm gates verdes, mas ainda falta a revisão independente e uma jornada E2E de interface que exercite os estados persistidos ponta a ponta. Não contar os smokes SQL como substitutos dessa jornada visual.


## Nova fatia de homologação E2E — PR #512 (25/12/2026)

Foi criada a PR [#512 — homologar o ciclo de vida dos alertas no navegador](https://github.com/Lucaseagles/blank-canvas-project/pull/512), branch `feat/consumer-price-alert-ui-e2e-20261225`, HEAD `ba367b3ef74432c5a444599affa2862693c97ef1`.

A suíte Playwright agora inclui o cenário “consumer manages price alerts from product detail through pause, edit, resume and deletion”, que:
1. cria produto Marketplace descartável no Supabase local;
2. autentica o consumidor de QA;
3. cria alerta pela tela de produto;
4. repete a criação e exige aviso de duplicidade e exatamente um registro;
5. edita o preço-alvo e valida persistência após reload;
6. pausa e reativa, validando estado após reload;
7. exclui e verifica ausência na interface e no banco;
8. remove as fixtures no bloco `finally`.

O workflow autenticado foi atualizado para executar o novo teste junto aos cenários existentes. A fixture usa a chave administrativa somente no Supabase local descartável; não há migration, tabela ou escrita de produção.

**Dependência de integração:** #512 é filha da #510 e tem base `feat/consumer-price-alert-duplicate-guard-20261224`. A cadeia de implementação e validação continua #507 → #508 → #509 → #510 → #512. Integrar na ordem, retarget para `main` e reexecutar gates a cada mudança de base.

**Estado no momento desta atualização:** PR #512 aberta, não integrada; GitHub ainda não retornou execução de workflow para seu HEAD. Portanto, o teste foi adicionado ao repositório, mas seu resultado é **pendente**, não aprovado. Revisão independente também pendente. Não atribuir pontos de homologação até o workflow terminar com zero falhas, skips e flakiness no mesmo SHA, e até revisão/integração.

### Limite da nova evidência

A PR cobre o ciclo visual e persistente do alerta Marketplace para um consumidor autenticado. Ainda não comprova:
- disparo real do alerta no navegador por queda de preço (há smoke SQL transacional separado);
- isolamento E2E entre duas contas consumidoras;
- estados de falha/retry de rede e concorrência de ações na interface;
- entrega/abertura de notificação em diferentes dispositivos;
- inspeção manual de acessibilidade e visual em dispositivos físicos.

Esses itens continuam na rubrica original; não foram removidos nem considerados concluídos.


### Atualização de execução da PR #512

Após a abertura da PR, o GitHub iniciou os workflows no HEAD `ba367b3ef74432c5a444599affa2862693c97ef1`:
- RUBI Local Authenticated E2E — Four Profiles, run `51715350646`: **in_progress**.
- Hub V1 integration QA, run `51715350650`: **in_progress**.

Isso substitui o estado inicial “ainda sem execução”. Nenhum dos dois resultados deve ser tratado como sucesso até conclusão. O SHA não mudou desde a abertura; revisar resultados finais nesse mesmo HEAD antes de pontuar.


### Atualização de gates — consulta posterior (25/12/2026)

Consulta ao GitHub no HEAD `ba367b3ef74432c5a444599affa2862693c97ef1`:
- Hub V1 integration QA, run `51715350650`: **success**. Build/geração de rotas, TypeScript e ESLint concluídos com sucesso.
- RUBI Local Authenticated E2E — Four Profiles, run `51715350646`: **in_progress** na última consulta. O bootstrap do Supabase local descartável e os smokes de integridade anteriores concluíram; a etapa Playwright autenticada (quatro perfis, mobile e desktop, incluindo novo cenário de alertas) ainda não havia encerrado.
- PR #512 permanece aberta, não integrada, sem revisão independente registrada.

A pontuação da rubrica não muda: build verde não substitui E2E, revisão, inspeção visual/manual nem integração na `main`. A cobertura E2E de isolamento de alertas entre duas contas continua explicitamente pendente; o teste atual verifica o ciclo de vida de um alerta pertencente ao consumidor de QA.


### Correção após primeira execução E2E da PR #512

Consulta aos logs e ao artefato sanitizado do run `51715350646` confirmou **18 aprovados, 1 falha, 0 skips e 0 flaky**. A falha foi no novo cenário de alertas, antes de criar o alerta: o produto Marketplace temporário não foi renderizado na rota `/product/:slug`. O cenário de login e os demais testes existentes passaram.

A inspeção do detalhe confirmou que a consulta da tela inclui a relação `marketplaces(name, slug)`. O fixture inicial criava o produto sem `marketplace_id`, portanto não representava um produto Marketplace completo para essa consulta. A correção foi registrada no commit `0bcfa881443f4b32306b99ee80fc4bd2d0ddd864` da PR #512:
- resolve um Marketplace já existente no Supabase local descartável;
- grava o FK `marketplace_id`, descrição, URL HTTPS reservada para teste e array de imagens;
- mantém `status = active`, necessário à leitura pública do catálogo;
- adiciona diagnóstico sanitizado do corpo da página, erros JS e respostas HTTP caso o detalhe volte a não renderizar.

**Estado após a correção:** implementação atualizada no HEAD `0bcfa881443f4b32306b99ee80fc4bd2d0ddd864`; nova execução do workflow ainda não confirmada no momento desta atualização. Portanto, o cenário continua **pendente**, sem pontuação de homologação. Não confundir a correção de fixture com aprovação E2E.

## Auditoria objetiva do que existe e do que falta — 25/12/2026

**Base inspecionada:** `main` em `33f9003448cf560b4672e782d3f5171065628297`. Esta é uma auditoria estática de código e testes; não é inspeção visual, aprovação de acessibilidade nem validação de produção.

### 1. Diagnóstico principal

O consumidor final não está começando do zero. As superfícies principais já existem. O trabalho para chegar a 100% é fechar comportamento real, estados, privacidade, isolamento, administração segura, visual/acessibilidade e homologação integrada. Uma rota ou componente existente prova presença, não conclusão.

### 2. Inventário confirmado em main

| Superfície | O que já existe | O que falta provar/completar |
|---|---|---|
| Home `/` | Hero, banners, prateleiras, atalhos, cards e descoberta | Todos os links, módulos, estados e responsividade por viewport |
| Feed `/feed` | Feed personalizado, sinais, carregamento, erro e retry | Mix, anti-repetição, paginação, consentimento e jornadas anônima/autenticada |
| Vídeos `/videos` | Player, vídeos salvos, progresso, deep links e vínculos tipados Marketplace/Hub | Play/pause/retomada, erro de mídia, direitos, CTA e origem por catálogo em E2E |
| Categorias `/categories` | CategoriesPage e filtros; editor Owner em `/admin/categories` | Filtros/contagens/ordem/estados, teclado e leitor de tela |
| Ofertas/Em alta `/deals`, `/offers`, `/trending` | Rotas e componentes próprios | Regras de ordenação, origem dos sinais, vazio/erro e E2E |
| Busca `/search` | Sugestões, histórico de busca, filtros e consulta separada de Marketplace `products` e Store `hub_products` | E2E de relevância, filtros, ordenação, paginação, vazio/erro/retry e ausência de mistura |
| Marketplace `/products`, `/product/$slug` | Catálogo, detalhe, origem, preço, avaliações da fonte, vídeos, favoritos, alertas e relacionados | Ciclo completo, preço/mídia indisponível, busca e filtros com fixtures reais |
| RUBI Store `/hub-shop`, `/hub-product/$productId` | Catálogo `hub_products`, seções, Stories, detalhes, favoritos e pré-checkout | E2E de descoberta, filtros, Story, mídia, detalhe e persistência |
| Favoritos `/favorites` | Marketplace, Store e biblioteca de vídeos; vazio/erro/retry; função de persistência | Isolamento consumidor A/B, sync entre sessões, logout/login e E2E completo dos três tipos |
| Histórico `/history` | Eventos de produto/vídeo, deduplicação, retomada e remoção/ocultação | Isolamento A/B, retenção, consentimento, limpeza e cobertura completa Marketplace/Hub/vídeo |
| Alertas `/alerts` | Listagem, leitura de notificações, cadastro e funções de gerenciamento | E2E aprovado do ciclo criar/editar/pausar/reativar/excluir, duplicidade, disparo, preferências e isolamento A/B |
| Perfil `/profile` | Nome, preferências declaradas, interesses, notificações, gamificação, declarações e progressão | E2E completo de edição, sessão, erro, privacidade e controles de conta |
| Cupons `/my-coupons` | Carteira de cupons reais ativos, cópia e condições/validade | E2E de elegibilidade, expiração, esgotamento, falha e cópia; copiar não pode ser tratado como resgate |
| Cadastro/onboarding `/auth`, `/register`, `/onboarding` | Confirmação, classificação consumer, perfil persistido e retorno ao Feed; E2E de segundo login | Sessão expirada, recuperação de senha, retorno preservado e cenários negativos |
| Suporte global | `SupportFloatingBubble` em `__root`, FAQ, conversa e handoff | Persistência/retomada, reload, falha, concorrência, handoff seguro e acessibilidade E2E |
| Pré-checkout/retorno | `RubiPreCheckout` em `/r/$code` e `/hub-product/$productId`; estado de retorno na própria página | Falha/retorno/ambiguidade/retry E2E; checkout permanece externo e não confirma pagamento |

### 3. Evidência já existente — e seus limites

- E2E autenticado de quatro perfis em mobile/desktop: comprova entrada nas jornadas protegidas.
- E2E de novo consumidor: comprova confirmação de e-mail, onboarding, perfil consumer persistido, retorno ao Feed e segundo login.
- E2E de catálogo: Master cria/publica/edita/despublica produto Hub e consumidor o encontra na busca.
- Nesse cenário há cobertura parcial de favoritos e histórico Hub; não equivale a isolamento entre duas contas ou cobertura completa de Marketplace e vídeos.
- E2E de Story prova bloqueios por ausência de checkout/direitos e jornada até tentativa de navegação HTTPS autorizada. Não prova pagamento, entrega ou conciliação.
- Testes de contrato/SQL cobrem partes de filtros, histórico, favoritos, privacidade, RLS e integridade; não substituem E2E visual/manual.

**Alerta #512:** a primeira execução registrada teve 18 aprovados e 1 falha no cenário novo, antes de iniciar o ciclo de alerta, porque o produto descartável não tinha relação Marketplace necessária à consulta de detalhe. O fixture foi corrigido no commit `0bcfa881443f4b32306b99ee80fc4bd2d0ddd864`, preenchendo `marketplace_id` e dados mínimos válidos. Na consulta desta auditoria não havia novo workflow/check-run no novo SHA. Portanto, o teste continua pendente, não aprovado.

### 4. Lacunas transversais

**Privacidade e personalização**
- Preferências declaradas e sinais comportamentais existem, mas são propósitos diferentes.
- Web Push, Retention Pulse e prova social são escolhas específicas; não equivalem a consentimento geral para analytics/personalização.
- Falta fechar o inventário writer → finalidade → retenção → controle do usuário e provar comportamento de desconhecido/aceito/recusado/retirado nos writers relevantes.
- Defaults de analytics/personalização dependem de decisão explícita de produto e revisão qualificada. Não criar ledger/tabela duplicada sem reconciliar estruturas existentes.

**Administração visual do consumidor**
- Existem editores separados de banners, categorias, Store/Stories e configurações.
- `/admin/seasonal-visual` é central de direção e atalhos; não é preview/editor global persistido.
- `/admin/consumer-experience-audit` inventaria 20 superfícies; não inspeciona automaticamente a UI.
- `/admin/consumer-control-center` mostra métricas e heurísticas determinísticas explicáveis; não é copiloto generativo nem publica alterações.
- Ainda não comprovados: preview global isolado, tema/tokens versionados, agenda multissuperfície com conflitos, publicação coordenada, histórico completo e rollback auditado.

**Visual e acessibilidade**
- Refinamentos PM1 e componentes responsivos existem no código, mas não comprovam a experiência renderizada.
- Falta inspeção real de todas as superfícies em mobile, tablet e desktop; overflow, safe area, zoom/reflow, contraste, teclado, foco, leitor de tela, reduced motion e estados de carregamento/vazio/erro.
- Preview Lovable só pode ser considerado atualizado após integração correta na main e inspeção do resultado.

### 5. Critérios operacionais de 100%

Os pesos oficiais continuam os definidos acima (A–H, total 100). Abaixo estão os itens objetivos que devem ser marcados como aceitos apenas com evidência:

| ID | Critério de aceite | Estado |
|---|---|---|
| A1 | Separação Marketplace `products` × RUBI Store `hub_products` em busca, vídeo, favorito, histórico e detalhe | Parcial: separação no código; cobertura integral pendente |
| A2 | Home, Feed, Vídeos, Categorias, Ofertas e Em alta com jornadas anônima/autenticada | Parcial |
| A3 | Busca, filtros, ordenação, paginação, vazio, erro e retry nos dois catálogos | Parcial |
| A4 | Vídeo play/pause/progresso/retomada/deep link/salvar/CTA/direitos | Parcial |
| B1 | Favoritos Marketplace/Hub/vídeo, reload, sessão e isolamento consumidor A/B | Parcial |
| B2 | Histórico Marketplace/Hub/vídeo, deduplicação, retomada, limpeza, retenção e isolamento A/B | Parcial |
| B3 | Alertas e notificações: ciclo completo, disparo, leitura, preferências, retry e isolamento A/B | Parcial; PRs #507–#510/#512 pendentes de gates/review/integração |
| B4 | Progressão do consumidor transparente, sinais qualificados, marcos, convite e continuidade; aprovação continua humana | Parcial |
| C1 | Inventário de todos os writers e suas finalidades/retenção | Pendente |
| C2 | Escolhas separadas, defaults aprovados, retirada efetiva e estado desconhecido | Pendente |
| C3 | Enforcement client/server e RLS para recusado/desconhecido/retirado | Parcial |
| D1 | Cadastro/login, retorno ao produto, sessão expirada e same-browser | Parcial |
| D2 | Destino HTTPS permitido e aviso claro de checkout externo | Parcial; contrato/E2E Story existentes |
| D3 | Falha de intenção, indisponibilidade, retorno ambíguo e retry sem falsa confirmação | Pendente |
| D4 | Integridade comercial: clique/redirect/declaração nunca tratados como pagamento | Parcial; regra existente, ampliar E2E |
| E1 | Suporte autenticado persiste e retoma após reload/troca de sessão | Em evolução; #511 pendente |
| E2 | FAQ e ações com fallback e conteúdo válido | Parcial |
| E3 | Handoff após persistência e com dados mínimos | Parcial |
| E4 | Concorrência, erro, retry e jornada E2E de suporte | Pendente |
| F1 | Inspeção visual mobile de todas as superfícies/estados | Pendente |
| F2 | Inspeção visual tablet de todas as superfícies/estados | Pendente |
| F3 | Inspeção visual desktop de todas as superfícies/estados | Pendente |
| F4 | Consistência PM1, sem clipping/overlap, reduced motion e regressão visual | Parcial no código; inspeção pendente |
| G1 | Reutilização dos editores/records canônicos | Parcial: editores existentes |
| G2 | Owner-only server-side e testes negativos de cada mutação | Parcial; consolidar matriz |
| G3 | Preview global isolado, agenda, prioridade e conflito | Pendente |
| G4 | Histórico, before/after e rollback auditado | Pendente |
| H1 | Inventário de rotas/estados/critérios reconciliado no SHA candidato | Parcial; inventário estático |
| H2 | Revisão independente aprovada | Pendente |
| H3 | Acessibilidade automatizada + manual por dispositivo | Pendente |
| H4 | Build, TS, lint, testes e E2E verdes no mesmo SHA | Pendente para candidata integrada |
| H5 | Evidência sanitizada, main autorizada e revalidação do SHA resultante | Pendente |

### 6. Ordem de trabalho derivada da análise

1. Fechar cadeia de relacionamento: #504–#506 (busca/histórico/favoritos) e #507–#512 (alertas), com dependências, review e gates; incluir isolamento real entre duas identidades consumidoras.
2. Fechar suporte #511 com E2E de persistência, reload, retomada, erro e handoff.
3. Criar cobertura E2E dedicada para Marketplace, Store, busca, filtros, categorias, Feed, Vídeos e cupons.
4. Fechar privacidade: inventário de writers, decisão de produto e enforcement; sem consentimento genérico improvisado.
5. Fechar pré-checkout: login/retorno/falha e estado desconhecido, preservando o checkout externo.
6. Completar administração visual: preview global, tokens versionados, agenda, publicação, histórico e rollback, reutilizando editores.
7. Homologar PM1 e acessibilidade em mobile/tablet/desktop.
8. Revisão independente, integração autorizada e revalidação na main.

### 7. Regra de pontuação e estado

- **Implementado em PR aberta**, **validado no SHA candidato** e **integrado/revalidado na main** são três colunas distintas.
- O percentual oficial é somente o integrado/revalidado na main.
- Não pontuar presença de rota, documento, PR aberta, workflow isolado ou teste em SHA diferente.
- Falha, skip, flakiness ou review pendente não contam como aceite final.
- Não recalcular percentual global sem evidência para cada peso. A estimativa histórica de 62,5% não é baseline validada para esta auditoria.

**Conclusão:** inventário e lacunas analisados; 100% ainda não atingido. A maior parte das superfícies existe, mas o fechamento depende de jornadas completas, privacidade, administração segura, inspeção visual/acessibilidade e homologação integrada. Não criar telas, tabelas, catálogos ou motores paralelos onde já existe fonte canônica.


# Plano executivo ampliado — 15 pilares e estratégia de conclusão (25/12/2026)

Este adendo consolida as decisões de produto já aprovadas nas conversas e as recomendações consideradas melhores para a RUBI. Ele amplia a matriz A–H existente; não a substitui e não cria um segundo plano concorrente. A prioridade permanece **Consumidor Final**. As áreas Lojista, Parceiros e Shadow Master só entram quando uma dependência compartilhada for indispensável à integridade do consumidor.

## Princípio de execução

- Uma única Sprint-mãe de conclusão: este closeout (PR #503).
- Frentes de trabalho agrupadas em ondas. Criar PR filha somente quando houver mudança funcional independente, testável e revisável.
- Primeiro auditar a implementação atual na `main`; depois classificar cada item como existente e completo, existente mas incompleto, ausente, bloqueado por decisão ou dependência externa.
- Não criar rota, componente, tabela, RPC, sistema de mensagens, central de notificações, perfil, badge ou editor duplicado.
- Não considerar documento, mock, fixture, rota ou componente isolado como funcionalidade concluída.
- Nenhum dado de demonstração pode parecer venda, estoque, preço, avaliação, cupom ou depoimento real.
- Nenhuma migration, escrita, segredo ou deploy em Supabase de produção é autorizado por este plano.

## Os 15 pilares obrigatórios do Consumidor Final

1. **Início e navegação:** home editorial Premium 1; atalhos úteis; continuar de onde parou; módulos e banners administráveis; busca acessível; preservar posição e contexto ao navegar; conteúdo sazonal com fallback.
2. **Feed e descoberta:** seleção personalizada e explicável; mistura equilibrada de descoberta e interesses declarados; anti-repetição; continuar conteúdo; salvar/ocultar recomendações; sinais comportamentais separados de preferências declaradas; nunca fabricar tendência ou popularidade.
3. **Busca e categorias:** Marketplace e RUBI Store consultados como catálogos distintos; autocomplete, correção, sinônimos, histórico, filtros combináveis, ordenação, paginação, busca por vídeo/conteúdo e estados sem resultado/erro/retry. Busca visual e linguagem natural ficam como evolução futura, não bloqueiam o fechamento básico.
4. **Vídeos e Stories:** player resiliente, progresso/retomada, legendas e acessibilidade, áudio, CTA e vínculo tipado ao produto correto; identificação de creator/expert; direitos, origem, expiração, duplicidade e remoção segura; campanhas e publicação agendada sem links quebrados.
5. **Produtos, ofertas e merchandising:** separar Achadinhos externos de RUBI Store. Achadinhos mostram origem/plataforma, destino, vendedor quando comprovado, preço/condições com fonte e validade, cupom aplicável, alternativas e aviso de oferta expirada. RUBI Store tem galeria, vídeo, benefícios, variações, comparação, frete, condições, prova social comprovada, FAQ, objeções, CTA e cross-sell/bump apenas quando elegível. Cliques e redirecionamentos não são vendas.
6. **Favoritos e histórico:** salvar/remover Marketplace, Store e vídeos quando suportado; coleções; sincronização; histórico de produto/vídeo/busca; retomar; ocultar/remover; estados indisponíveis; isolamento entre contas e comportamento consistente após logout/login.
7. **Compras e acompanhamento:** área central com origem/destino, intenção iniciada, redirecionamento, retorno, confirmação e entrega apenas quando comprovados; histórico de estados, comprovantes quando disponíveis e suporte contextual. Kairos é checkout externo: sem API/webhook comprovado, RUBI não declara pagamento, entrega ou conciliação. Manter fallback documentado de evidência RUBI + declaração do consumidor + importação manual de CSV Kairos quando disponível.
8. **Cupons, benefícios e campanhas:** carteira com validade, condições e elegibilidade; campanhas de Store/categoria/sazonais; alertas de expiração; nunca mostrar cupom inválido como aplicável nem confundir copiar com resgatar.
9. **Notificações e alertas:** central única existente, leitura individual/em lote, deduplicação, deep links, preferências por finalidade/categoria, frequência/silêncio, histórico de entrega, retry e estado de falha. Conectar produtores reais para preço, conteúdo, mensagem, suporte, cupom, campanha e compra; não prometer push enquanto assinatura, envio e evento não estiverem conectados e comprovados.
10. **Mensagens e suporte — RUBI Connect:** evoluir a bolha/FAQ/suporte existentes, não duplicá-los. Criar a experiência de conversa contextual “Falar com vendedor” no produto/compra, mediada pela RUBI. A conversa pode envolver vendedor, afiliado, influencer, expert ou equipe RUBI conforme vínculo e permissão, mas começa sob intermediação/controles RUBI. A automação pode responder primeiro; atendimento humano assume quando necessário. Mensagem automática inicial do parceiro é opcional e nunca substitui o atendimento RUBI. Handoff preserva histórico, produto, motivo e anexos autorizados. Incluir fila, responsável, transferência, status, notificações, templates, busca, proteção contra spam, erros/retry, satisfação e limites de privacidade. WhatsApp é handoff externo após persistência bem-sucedida, não substituto de histórico interno.
11. **Minha RUBI, perfis e identidade:** perfil do consumidor com foto, dados autorizados, preferências, segurança/sessões, atividade, compras, favoritos, histórico, mensagens, alertas, cupons, conquistas, privacidade, acessibilidade e suporte. O perfil público só expõe dados autorizados. Identidade visual, papel, função comercial, verificação e permissões são dimensões separadas. Uma pessoa pode acumular papéis elegíveis sem criar contas duplicadas.
12. **Progressão do consumidor para papéis parceiros:** critérios transparentes, metas, progresso, conquistas, histórico, explicação de elegibilidade, solicitação e aprovação humana; badges e ferramentas são liberados apenas após autorização. Caminhos possíveis: afiliado, influencer, expert, parceiro comercial e outros papéis aprovados. Não reduzir parceiro a afiliado nem transformar automaticamente todo consumidor em afiliado. Preservar conta, identidade, histórico e permissões anteriores.
13. **Personalização e continuidade:** interesses declarados, sinais comportamentais com finalidade explícita, controles para ocultar/reduzir recomendações, atalhos, coleções, preferências de conteúdo e notificações; manter sincronização entre dispositivos e retorno ao contexto. Preferência ausente/desconhecida nunca significa consentimento.
14. **Privacidade, segurança e acessibilidade:** finalidade e retenção por writer, escolha e retirada efetivas, RLS e isolamento; sessões e recuperação; proteção de conversas/anexos; auditoria; teclado, leitor de tela, contraste, foco, zoom/reflow, texto, reduced motion e alternativas acessíveis a gestos.
15. **Qualidade, visual e homologação:** testes unitários, contratos, banco descartável, integração e E2E; quatro perfis quando pertinente; mobile/tablet/desktop; inspeção visual real; acessibilidade automatizada e manual; performance, regressão, logs e recuperação; revisão independente e evidência no mesmo SHA.

## Especificação obrigatória dos pilares 10, 11 e 12

### 10 — RUBI Connect, mensagens e atendimento

**Fluxo de produto esperado**
1. Consumidor abre produto ou compra e seleciona “Falar com vendedor”.
2. A conversa já recebe contexto mínimo do produto, origem/catálogo e intenção, sem copiar dados pessoais desnecessários.
3. A RUBI identifica o interlocutor autorizado (vendedor/partner/expert/equipe) e aplica as regras de acesso.
4. A camada de automação pode sugerir/responder inicialmente; quando não resolver, encaminha para atendimento humano.
5. O administrador responsável pode assumir, transferir ou devolver a conversa sem perder contexto.
6. O consumidor recebe resposta dentro da RUBI, com notificações e histórico persistente.
7. Se houver handoff para WhatsApp, persistir e confirmar a conversa antes de abrir o canal externo.

**Papéis operacionais propostos, sujeitos à auditoria de autorização existente**
- Admin principal: governança, configuração e supervisão global.
- Admin comercial/vendedor RUBI Eagles: atendimento de dúvidas comerciais e informações de oferta.
- Admin de suporte: problemas de conta, navegação, suporte e escalonamento.
- Vendedor/partner/expert autorizado: responde apenas dentro do escopo de produto/conversa concedido.
Essas distinções são uma especificação funcional; não presumem que os papéis ou permissões já existam no banco. Antes de qualquer alteração, mapear `user_roles`, políticas, funções e autorização server-side existentes.

### 11 — Identidade, perfis e selos

A UI pode apresentar identidades/papéis distintos, sem confundir papel com permissão:
- Consumidor RUBI.
- Afiliado/vendedor afiliado.
- Parceiro comercial.
- Influencer/criador.
- Expert/especialista.
- Vendedor.
- Vendedor administrador RUBI Eagles (equipe comercial autorizada).
- Administrador de suporte.
- Administrador principal/Owner.

**Regras de identidade**
- Uma conta pode ter mais de um papel, se concedido; não criar login/conta duplicada por papel.
- Badge de papel descreve função; badge de verificação descreve uma checagem real; badge de conquista descreve progresso. Não misturar os três.
- Badge não concede acesso. Toda ação sensível exige autorização server-side e verificação de escopo.
- “Vendedor administrador RUBI Eagles” é exclusivo de equipe autorizada e nunca pode ser autodeclarado.
- Selos de confiança/identidade só aparecem após critério verificável; não chamar alguém de verificado por possuir conta ou papel.
- Exibir selo/nome/descrição somente onde fizer sentido: cabeçalho de perfil, conversa, vitrine, produto e área de atividade, respeitando privacidade e contexto.

**Famílias de selos a auditar e formalizar**
- Papel: Consumidor, Afiliado, Parceiro, Influencer, Expert, Vendedor, Admin comercial, Admin suporte, Admin principal.
- Confiança/verificação: identidade verificada, parceiro aprovado/ativo, vendedor oficial autorizado, expert validado, conteúdo aprovado — cada um com critérios, autoridade emissora, validade, revogação e trilha de auditoria.
- Conquistas: marcos de participação, qualidade, formação ou desempenho com regra transparente, sem comprar status e sem insinuar vendas não confirmadas.
- Estado: ativo, pendente, suspenso, expirado ou revogado, quando aplicável.
- Exibir tooltip/descrição acessível explicando o significado do selo; não usar apenas cor ou ícone.

### 12 — Progressão e ativação de papéis

- Metas configuráveis e explicadas, sem métricas ocultas; diferenciar atividade, qualidade, elegibilidade e aprovação.
- Exibir progresso e histórico; notificação/popup discreto ao alcançar marco, com opção de fechar/minimizar e retorno conforme regra configurada.
- Solicitação de ativação deve explicar requisitos, dados utilizados, prazo/estado e possibilidade de recusa com motivo.
- Aprovação/rejeição humana e auditada para papéis que exigem validação; revogação/suspensão com trilha e comunicação.
- Ferramentas aparecem progressivamente após autorização real; badges informativos nunca liberam rotas ou APIs.
- Preservar a identidade de consumidor e o histórico ao ativar novo papel.
- Não prometer comissão, renda, vendas ou status sem regra e evidência. A atribuição first-touch de 90 dias permanece separada da confirmação financeira; elegibilidade e confirmação seguem regras existentes.

## Selos e apresentação visual — requisitos PM1

- Direção visual Premium 1: azul-marinho/preto/azul-claro RUBI, com prata e dourado discretos para hierarquia; sem rosa/ameixa.
- Selos pequenos, legíveis, com contraste, espaçamento e explicação; não transformar perfil em painel de medalhas excessivo.
- No mobile, badges podem quebrar linha sem cortar texto, sobrepor avatar ou empurrar ações para fora da tela.
- Não usar animação contínua; feedback de interação sutil e reduced motion respeitado.
- Gestos de arrastar/recolher popups devem ter alternativa por botão acessível e instrução inicial. Popups devem ser pequenos, dispensáveis, não bloquear navegação e retornar conforme regra de sessão/visita aprovada.

## Plano de execução recomendado — uma Sprint-mãe, quatro ondas

A contagem final de PRs não é fixada antecipadamente: depende da auditoria e do tamanho real de cada lacuna. Não criar PR apenas para representar uma ideia.

### Onda 0 — Reconciliação e bloqueadores imediatos
- Atualizar baseline para o HEAD atual da `main` (não reaproveitar automaticamente a auditoria em `33f9003`).
- Listar PRs abertas, dependências, branches empilhadas, reviews, workflows e SHA atual.
- Reconciliar primeiro as cadeias existentes: busca/histórico/favoritos (#504–#506), alertas (#507–#512) e suporte (#511), incluindo status final do E2E da #512.
- Confirmar se a #503 continua como Sprint-mãe e manter a documentação central nela.
- Entrega: matriz de integração com ordem exata, estado por SHA e bloqueador real.

### Onda 1 — Relacionamento e continuidade
- Fechar busca, favoritos, histórico e ciclo de alertas com isolamento real entre duas contas.
- Completar produtores e preferências de notificações; separar in-app de Web Push.
- Fechar persistência, retomada e handoff do suporte atual.
- Auditar e especificar RUBI Connect sem construir chat paralelo.
- PRs independentes apenas para lacunas concretas, cada uma com contrato, E2E e negativos de autorização.

### Onda 2 — Identidade, perfil, selos e progressão
- Inventariar papéis, badges, conquistas, permissões, políticas e telas existentes.
- Definir matriz role × badge × capability × surface × issuer × revocation.
- Completar perfil do consumidor e estados de conta/segurança/privacidade.
- Implementar progressão e ativação somente após regras e autorização server-side aprovadas.
- Não alterar portais completos de lojista/parceiro; apenas dependências compartilhadas e visualização de papel no consumidor.

### Onda 3 — Descoberta, comércio e pré-checkout
- Completar jornadas de Home/Feed/Vídeos/Stories/Categorias/Busca/Marketplace/Store/Cupons.
- Fechar estados de compra/retorno e transparência de checkout externo.
- Validar recomendações, merchandising, origem/preço/condições e ausência de falsa prova social.
- Garantir conteúdo e exemplos claramente rotulados como demonstração.

### Onda 4 — Privacidade, Premium, administração visual e homologação final
- Concluir finalidade/retirada de consentimento e enforcement nos writers.
- Completar preview/agenda/publicação/rollback usando editores e registros canônicos.
- Inspecionar visualmente todas as superfícies em mobile, tablet e desktop.
- Executar acessibilidade automatizada e manual em dispositivo real.
- Revisão independente, regressão completa, evidência sanitizada e revalidação após cada merge na `main`.

## Política de criação de PRs filhas

- **PR de integração/consolidação** quando a cadeia empilhada estiver pronta e a integração limpa reduzir risco; não mesclar branches empilhadas diretamente em sequência sem rebase/retarget e gates.
- **PR funcional** para mudança isolada que possa ser testada e revisada sem depender de trabalho não integrado.
- **PR de documentação** somente para decisões/matriz que ainda não estejam registradas; não abrir outra Sprint central.
- Agrupar correções pequenas da mesma jornada quando compartilham arquivos e critérios; separar domínio de segurança, banco ou interface quando a revisão independente exigir.
- Cada PR declara: critério, gap, comportamento antes/depois, fonte existente reutilizada, dependências, testes, SHA, segurança/privacidade, evidência visual e como desfazer.
- Após merge de uma dependência: atualizar base da próxima PR, resolver conflitos, executar todos os gates no novo SHA. Aprovação antiga não é transferida automaticamente.

## Ajuda necessária do ChatGPT e colaboração do usuário

- ChatGPT pode auditar código, PRs, workflows, contratos, documentação, dependências, evidências e sugerir/realizar alterações pelo conector GitHub quando a permissão permitir.
- Para inspeção visual real, o usuário deve abrir a versão integrada/preview no Lovable ou navegador e compartilhar screenshots/gravação ou descrever o problema; não declarar inspeção visual feita sem evidência visual.
- Para acessibilidade física, o usuário pode executar a jornada em dispositivo real e enviar evidência; automação não substitui leitor de tela/teclado/toque real.
- Para decisões de produto/legal (defaults de consentimento, critérios de verificação, regras de selos e dados públicos), propor recomendação e registrar aprovação antes de habilitar comportamento.
- Não é necessário que o usuário forneça novamente o contexto já consolidado neste documento. Perguntar apenas quando uma decisão nova for indispensável.

## Critério de encerramento

O Consumidor Final só será declarado 100% quando os 15 pilares e os critérios A–H estiverem implementados, testados, revisados, visualmente inspecionados, acessíveis e integrados/revalidados na `main`. Exibir separadamente implementado, validado no SHA candidato e integrado. Sem pontuação por promessa, documentação, PR aberta, check isolado ou mock.


## Rechecagem executiva da Sprint — 25/12/2026 (após atualização do plano)

### Estado observado nas PRs existentes
- #504, #505, #506, #507, #508, #509, #510 e #511: os workflows associados aos HEADs consultados terminaram com sucesso. Isso valida apenas os gates automatizados listados; todas continuam abertas/não integradas e sem submissão de revisão independente.
- #511: E2E autenticado de quatro perfis, Hub V1 integration QA e Sprint 33 QA passaram no SHA `285163d181a75830a8c2c025ab53330c539ae754`. Ainda faltam revisão independente, inspeção visual e acessibilidade manual.
- #512: o HEAD `0bcfa881443f4b32306b99ee80fc4bd2d0ddd864` teve 18 testes aprovados e 1 falha. O log mostrou erro PostgREST `42703` porque o detalhe Marketplace selecionava `videos.duration`, inexistente no schema, em vez do campo tipado `duration_seconds`.
- Correção aplicada em #512 no commit `934a1e3ea846cfa9208ef2653c9e3259c8194345`: removida somente a seleção obsoleta `duration`, mantendo `duration_seconds`. Nenhuma migration/coluna/tabela foi criada.
- No momento desta atualização, Hub V1 integration QA (run `51830369906`) estava `queued` e RUBI Local Authenticated E2E — Four Profiles (run `51830369898`) estava `in_progress` no novo HEAD #512. Não declarar aprovação antes da conclusão.

### Ordem de integração recomendada
1. #504 (independente, base main) — depois revisão independente e revalidação na main.
2. #505 → #506 — integrar #505; retarget #506 para main; repetir gates.
3. #507 → #508 → #509 → #510 → #512 — integrar em ordem, retargetar a próxima PR para main e repetir gates no novo SHA a cada passo.
4. #511 (base main, independente da cadeia de alertas) — pode avançar em paralelo após revisão independente e inspeção manual; não duplicar suporte.
5. Após as integrações, reexecutar a homologação integrada da Sprint-mãe e recalcular somente os pontos efetivamente integrados.

A ordem acima é uma proposta de coordenação baseada nas bases/head atuais; antes de cada merge, confirmar novamente mergeability, branch protection, dependências, reviews, checks e ausência de mudanças concorrentes. Não fazer merge automático nem contar checks antigos após retarget.


# Caderno integral de aceite — todos os detalhes de produto, negócio e Premium 1 (25/12/2026)

Este caderno é parte normativa da Sprint-mãe. Deve ser usado junto ao inventário mestre, aos 15 pilares, às frentes A–H e à rubrica de 100 pontos. **Não é uma nova Sprint, não é um segundo backlog e não autoriza duplicar sistemas.** Cada item deve receber um estado explícito: `EXISTE E FOI PROVADO`, `EXISTE PARCIALMENTE`, `FALTA IMPLEMENTAR`, `BLOQUEADO POR DECISÃO/DEPENDÊNCIA` ou `NÃO SE APLICA COM JUSTIFICATIVA`.

## Regras globais que valem para todos os pilares

- A prioridade de produto é o Consumidor Final. Lojista, Parceiros e Shadow Master não viram escopo de portal completo nesta Sprint; só entram quando uma regra compartilhada de identidade, autorização, conteúdo, atendimento ou segurança for necessária para a jornada do consumidor.
- Antes de qualquer implementação: mapear rota, componente, hook, server function/RPC, tabela, policy/grant, evento, editor e teste existentes na `main`. Reutilizar e corrigir a fonte canônica. Não criar clone com outro nome.
- Uma tela, mock, card, fixture, rota, migration ou teste isolado não prova a jornada completa. A funcionalidade precisa de writer/reader, autorização, persistência, estado de erro e integração quando aplicável.
- Marketplace `products` e Store `hub_products` são domínios diferentes. Toda associação de produto, vídeo, Story, favorito, histórico, compra, link, analytics e destino precisa manter o discriminador de origem. Nunca resolver por UUID/título/SKU coincidente.
- Separar exposição, impressão, visualização, clique, intenção, redirecionamento, declaração, pedido, pagamento, comissão e entrega. Um evento não pode ser promovido a outro sem prova da fonte responsável.
- Dados demo ficam em fixtures/ambientes de demonstração e são rotulados. Produção sem conteúdo usa empty state, nunca números ou avaliações inventados.
- Preferências e consentimentos são por finalidade. Ausência de escolha não é consentimento. Retirada deve parar o processamento futuro nos writers afetados; não basta esconder um toggle.
- Qualquer ação sensível deve ser autorizada no servidor, com RLS/grants, escopo e auditoria apropriados. Badge, papel exibido, parâmetro de URL ou estado do cliente nunca concedem permissão.
- Erros, loading, vazio, offline, indisponibilidade, retry, duplicidade, concorrência e sessão expirada fazem parte do aceite, não são polimento opcional.
- PM1 deve ser consistente em todos os módulos, sem transformar cada aba em um produto visual diferente.

## P1 — Início, Home e navegação: aceite detalhado

- [ ] Uma porta clara de consumidor: “Comprar”; não expor seletor confuso de login de consumidor/lojista/parceiro na jornada inicial.
- [ ] Home com hierarquia editorial e atalhos para Feed, Vídeos/Stories, RUBI Store, Achadinhos, categorias, busca, favoritos, histórico e perfil.
- [ ] Seções configuráveis com prioridade, período, ordem, público elegível, origem do conteúdo e fallback.
- [ ] Continuar de onde parou: produto, vídeo, busca, categoria e jornada de compra, quando houver estado válido.
- [ ] Preservar scroll/posição, filtros, ordenação, termo de busca e catálogo de origem ao entrar e voltar de um detalhe.
- [ ] Busca sempre localizável e acessível; navegação consistente em mobile, tablet e desktop.
- [ ] Banners e cards abrem destinos validados; nenhum CTA decorativo ou sem ação.
- [ ] Empty state, skeleton/loading, erro/retry, offline e conteúdo indisponível.
- [ ] Atalhos podem ser personalizados apenas se isso não prejudicar a navegação principal e houver fallback padrão.
- [ ] Campanhas sazonais não quebram o layout base nem removem caminhos essenciais.

## P2 — Feed e descoberta: aceite detalhado

- [ ] Feed personalizado com base em preferências declaradas e sinais permitidos; distinguir interesse duradouro, interesse recente e intenção atual.
- [ ] Seções como “Selecionados para você”, “Você pode gostar também” e descoberta relacionada, com origem e critério explicáveis.
- [ ] Conteúdo inesperado, mas relacionado, sem virar repetição ou ruído.
- [ ] Misturar de forma equilibrada Marketplace, Store, vídeos, Stories, categorias e conteúdo editorial quando elegíveis.
- [ ] Recomendação não pode inventar tendência, escassez, popularidade, economia, avaliação ou “mais vendido”.
- [ ] Controles “não tenho interesse”, ocultar produto/tema e reduzir personalização; a decisão deve afetar futuras seleções.
- [ ] Anti-repetição, deduplicação e limite de exposição; não insistir no item rejeitado.
- [ ] Retomar vídeo/conteúdo e abrir detalhe do catálogo correto.
- [ ] Sinais de interesse usam writer canônico (incluindo `record_consumer_interest_signal` quando for o mecanismo vigente), com minimização, finalidade, consentimento e isolamento.
- [ ] Testar usuário novo, histórico existente, sem consentimento opcional, com preferência explícita, após ocultar/rejeitar e com fonte de catálogo indisponível.
- [ ] “Descobertas RUBI” pode ser curadoria editorial, mas deve ser identificada como tal, sem fingir recomendação algorítmica.

## P3 — Busca e categorias: aceite detalhado

- [ ] Busca Marketplace e RUBI Store com resultados tipados, sem misturar `products` e `hub_products`.
- [ ] Autocomplete, sugestões, busca parcial, correção de digitação, acentos, sinônimos e nomes de marca/modelo quando os dados permitirem.
- [ ] Histórico de busca com opção de limpar e política de retenção.
- [ ] Filtros combináveis: categoria, faixa de preço, marca, atributos, disponibilidade, avaliação verificada e origem, apenas se o dado existir.
- [ ] Ordenação por relevância, preço, novidade e critérios que tenham dados confiáveis.
- [ ] Paginação/infinite scroll sem duplicar nem perder resultados.
- [ ] Categorias e subcategorias com taxonomia consistente, breadcrumbs quando úteis e filtros preservados.
- [ ] Busca por conteúdo/vídeo quando indexado; resultado mostra o tipo e destino.
- [ ] Estados sem resultado com correção/sugestões, erro de fonte, timeout, retry e indisponibilidade.
- [ ] Busca por imagem e linguagem natural ficam como evolução separada até existir implementação segura e verificável; não declarar como entregue por existir ideia ou protótipo.

## P4 — Vídeos e Stories: pilar estratégico de conteúdo e conversão

- [ ] Feed/player de vídeo real com play/pause, mute/volume, progresso, retomar, conclusão, fullscreen quando suportado e tratamento de erro.
- [ ] Controles acessíveis, foco, legendas/subtítulos, transcrição quando disponível, áudio compreensível e reduced motion.
- [ ] Vídeo pode ser cadastrado pelo Owner, originado por link externo validado ou submetido por parceiro autorizado; submissão não equivale a publicação.
- [ ] Workflow de revisão, direitos/licença, origem, autor, status, período, expiração, remoção/takedown e trilha de auditoria.
- [ ] Vídeo só aparece ao consumidor quando aprovado, ativo, disponível e autorizado.
- [ ] Tag de produto com referência tipada: Marketplace abre detalhe Marketplace; Store abre detalhe `hub_products`.
- [ ] CTA de vídeo, carrossel de produtos relacionados, conteúdo relacionado e compartilhamento preservam origem/destino.
- [ ] Métricas distintas para impressão, início, progresso, conclusão e clique; autoplay/replay não pode inflar tempo qualificado.
- [ ] Retomada de reprodução e progresso persistente autenticado, com política para sessão anônima.
- [ ] Stories podem conter imagem/vídeo, oferta, produto, texto, CTA, prazo, campanha e link de destino.
- [ ] Story expirado, revogado, sem mídia/destino válido ou com produto inativo não pode continuar promovendo oferta.
- [ ] Histórias e vídeos salvos/favoritados devem respeitar suporte existente, privacidade e catálogo tipado.
- [ ] Carrossel relacionado e CTA não podem levar a produto errado ou inexistente.
- [ ] Homologar mídia lenta/quebrada, URL expirada, vídeo removido, direitos revogados, Story expirado, produto indisponível, vídeo sem produto e deep link incorreto.

## P5 — Produtos, ofertas, Achadinhos e RUBI Eagles Store

### Achadinhos / Marketplace externo
- [ ] Identificar a plataforma de origem (Shopee, TikTok Shop, Instagram, Kwai, SHEIN, Mercado Livre ou outras origens aprovadas) e deixar claro que a compra/checkout ocorre fora da RUBI.
- [ ] Link de destino seguro, HTTPS e host permitido; revalidar conforme regra vigente e tratar redirect.
- [ ] Mostrar preço, preço anterior, desconto, frete, prazo, cupom, vendedor, reputação, estoque e condições somente se houver fonte atual e confiável.
- [ ] Comparar custo total quando dados de frete/cupom estiverem disponíveis; não declarar “melhor oferta” com dados incompletos.
- [ ] Exibir validade/atualização da informação e estado de oferta expirada/alterada/indisponível.
- [ ] Oferecer alternativas semelhantes e comparação com critério explicado, sem forçar RUBI Store se não houver vantagem real.
- [ ] Diferenciar Ofertas do dia, Ofertas e Em alta conforme regras distintas; Em alta só com sinais válidos.
- [ ] Cupons externos devem mostrar condições, plataforma, validade, elegibilidade e ação real disponível (copiar/abrir/aplicar); não dizer “aplicado” se só foi copiado.
- [ ] Não prometer garantia, devolução, entrega ou estoque que pertence à plataforma externa sem fonte.

### RUBI Eagles Store / catálogo próprio
- [ ] Vitrine com banners, categorias, campanhas, coleções, Stories, vídeos, seções editoriais e cards de produtos.
- [ ] Usar `hub_products` e os grants/associações autorizados; nunca tratar como `products`.
- [ ] Página de produto com galeria profissional, vídeo demonstrativo, título claro, benefício principal, descrição, especificações, variações, preço, preço anterior se comprovado, disponibilidade e fornecedor/entrega quando aplicável.
- [ ] Copy comercial: headline, subheadline, imagem hero, demonstração de uso, benefícios, comparação honesta, objeções, FAQ, condições, garantia/frete quando comprovados, cupom aplicável e CTA.
- [ ] Prova social apenas verificada; distinguir avaliação confirmada de conteúdo editorial ou demonstração.
- [ ] Produtos relacionados, cross-sell, bump e downsell apenas quando compatíveis, elegíveis e transparentes; evitar ofertas intrusivas.
- [ ] CTA de pré-checkout revalida produto, preço, fornecedor e destino no servidor.
- [ ] Fornecedor/warehouse: exibir prazo, frete, disponibilidade e status somente quando houver fonte/contrato operacional válido.
- [ ] Painel de merchandising pode controlar conteúdo, ordem, imagem, copy, campanha e sazonalidade por editor canônico; preview, agenda, validação, histórico e rollback.
- [ ] Analytics separa visualização, clique, pré-checkout e confirmação externa; não chamar clique de venda.

## P6 — Favoritos, coleções e histórico

- [ ] Adicionar/remover favorito de produto em Marketplace e Store com origem tipada e idempotência.
- [ ] Coleções personalizadas (ex.: quero comprar, casa, presentes, beleza, comparar depois), se compatível com arquitetura existente; não criar tabela duplicada antes de auditar.
- [ ] Salvar vídeo/Story/conteúdo apenas quando a fonte e o contrato suportarem.
- [ ] Histórico de produto, vídeo, conteúdo e busca com origem, data e retomada.
- [ ] Remover item individual, limpar histórico em lote e controlar retenção.
- [ ] Estado de produto indisponível/expirado sem quebrar a coleção; oferecer alternativa quando houver.
- [ ] Sincronizar após login sem misturar contas; definir comportamento de migração de sessão anônima.
- [ ] Isolamento entre usuários, RLS, zero-row, refresh, concorrência, logout/login e duas contas em paralelo.
- [ ] Favorito e histórico não são prova de compra nem autorização de recomendação sem finalidade.

## P7 — Compras, pedidos e acompanhamento

- [ ] Central “Minhas compras/acompanhar” com origem, produto, destino externo, data, etapa e histórico.
- [ ] Estados sem ambiguidade: interesse/pré-checkout iniciado, redirecionado, retorno recebido, declaração do consumidor, aguardando reconciliação, confirmação documentada, cancelado/expirado quando comprovado, desconhecido.
- [ ] Nunca mostrar “pago”, “pedido confirmado”, “enviado” ou “entregue” sem fonte de confirmação apropriada.
- [ ] Informações de pedido/recibo/nota/rastreio somente quando recebidas de fonte válida.
- [ ] Acesso contextual a suporte, dúvidas, devolução/cancelamento e política do vendedor/plataforma, sem prometer que RUBI controla processos externos.
- [ ] Kairos/Kaiross continua checkout externo: sem integração/API/webhook comprovados, RUBI não controla confirmação, pagamento, split ou entrega.
- [ ] Fallback manual de conciliação CSV Kairos, se utilizado, precisa de importação autorizada, validação, idempotência, auditoria e indicação de origem/data; jamais apresentar como automação.
- [ ] UTM pode ser parte do link/relatório externo, mas não alegar visibilidade no dashboard RUBI sem integração.
- [ ] Duplicidade, retorno sem marcador, retorno atrasado, usuário sem login, rede interrompida e declaração repetida.

## P8 — Cupons, benefícios, recompensas e campanhas

- [ ] Carteira de cupons com ativos, usados, expirados, indisponíveis e elegibilidade; filtros por origem/categoria/Store.
- [ ] Cada cupom mostra código/ação, desconto/benefício, condições, mínimo, produtos elegíveis, plataforma, período, limite e restrições.
- [ ] Aplicabilidade é validada no momento da ação; cupom expirado/incompatível não aparece como disponível.
- [ ] Diferenciar cupom RUBI Store, cupom externo e benefício promocional; não prometer desconto no checkout externo.
- [ ] Campanhas sazonais e comerciais: início/fim, fuso horário, público, canais/superfícies, produtos, prioridade, regras e fallback.
- [ ] Benefícios por marco/primeira compra/engajamento somente se houver regra publicada, critério auditável e orçamento/limite aprovado.
- [ ] Recompensa lúdica/XP nunca vira saldo, comissão, dinheiro ou pagamento sem produto financeiro real aprovado.
- [ ] Alertas de cupom/benefício próximos do vencimento respeitam preferências, frequência e consentimento.
- [ ] Admin preview, agendamento, pausa, cancelamento, histórico, resultado e rollback no editor canônico.
- [ ] Medir exposição, resgate/tentativa e aplicação confirmada separadamente.

## P9 — Notificações e alertas

- [ ] Uma central canônica de notificações, reaproveitando rota, Navbar/badge e persistência existentes.
- [ ] Lista com não lidas/lidas, data, categoria, prioridade, origem, ação/deep link e estado; marcar uma ou todas como lidas.
- [ ] Atualização do badge e refresh sem polling excessivo; sincronizar entre dispositivos quando suportado.
- [ ] Preferências por finalidade/categoria/canal: preço, vídeo/conteúdo, mensagem, suporte, cupom/benefício, campanha, compra/retorno e segurança.
- [ ] Controles de frequência, quiet hours/silenciar categorias e opt-out granular, com defaults aprovados.
- [ ] Produtores reais de evento conectados aos writers e à entrega; template pronto não é evento funcional.
- [ ] In-app e Web Push são canais distintos. Push exige subscription válida, permissão, envio server-side, tratamento de rejeição/expiração e telemetria.
- [ ] Estado de entrega não pode ser inferido pela criação do registro; distinguir queued/sent/delivered/failed quando a infraestrutura suportar.
- [ ] Deduplicação, idempotência, retries com limite/backoff e dead-letter/registro de falha quando houver infraestrutura.
- [ ] Deep link seguro, autorização no destino, sem expor dados privados em payload.
- [ ] Agrupar alertas repetidos, evitar spam e respeitar preferências/consentimento.
- [ ] Testar preço abaixo da meta, mudança/expiração, nova mensagem, resposta do suporte, cupom, campanha, status de compra apenas comprovado e falha de push.
- [ ] Admin pode auditar volume, origem, falha e preferências sem ler conteúdo privado desnecessário.

## P10 — RUBI Connect, mensagens e atendimento

- [ ] Evoluir a bolha azul/FAQ/suporte existentes; não criar segunda central ou botão concorrente.
- [ ] “Falar com vendedor” contextual no produto/compra, com produto, catálogo, origem e motivo pré-associados.
- [ ] Conversa mediada pela RUBI; interlocutor pode ser vendedor, afiliado, parceiro, influencer, expert ou equipe RUBI conforme autorização e contexto.
- [ ] A automação pode oferecer primeira resposta, FAQ e triagem; não fingir humano nem bloquear escalonamento.
- [ ] Mensagem inicial automática de parceiro é opcional; a ausência dela não remove a mediação e o suporte RUBI.
- [ ] Admin principal, admin comercial/vendedor RUBI Eagles e admin de suporte são funções operacionais propostas a reconciliar com papéis/permissões existentes, não assumir como roles já cadastradas.
- [ ] Admin assume/atribui/transfere/devolve conversa mantendo histórico, produto, anexos permitidos, motivo, estado e responsável anterior.
- [ ] Parceiro só vê/respondе conversas e produtos dentro de escopo explicitamente concedido; consumidor só vê sua própria conversa.
- [ ] Histórico persistente, retomada, ordenação, timestamps, estado enviado/recebido/lido quando tecnicamente verdadeiro.
- [ ] Templates/respostas rápidas, busca, anexos com tipo/tamanho/antivírus quando aplicável, bloqueio de abuso/spam, denúncia e limites.
- [ ] Fila/triagem por assunto e prioridade; timeout, indisponibilidade, reatribuição, escalonamento e encerramento.
- [ ] Notificações de nova mensagem e resposta com deep link seguro; preferências e quiet hours.
- [ ] FAQ continua disponível se WhatsApp/configuração externa falhar.
- [ ] WhatsApp é handoff externo, só depois de persistência bem-sucedida, com contexto mínimo e sem tokens/segredos.
- [ ] Avaliação de atendimento opcional após encerramento, sem condicionar suporte.
- [ ] Testes: duas contas, interlocutor não autorizado, admin takeover, transferência, anexo bloqueado, offline, retry, duplicidade, reabertura, remoção de acesso e isolamento RLS.

## P11 — Minha RUBI, perfis, identidade e selos premium

### Perfil do consumidor
- [ ] Foto/avatar, nome de exibição, dados pessoais estritamente necessários e opções de visibilidade.
- [ ] Resumo com atividade recente, favoritos, histórico, vídeos salvos, compras/acompanhar, mensagens, alertas, cupons e conquistas disponíveis.
- [ ] Abas existentes preservadas ao evoluir perfil; não remover funções ou dados durante integração.
- [ ] Preferências de conteúdo, categorias, personalização, aparência, acessibilidade, idioma se suportado, notificações e privacidade.
- [ ] Segurança: e-mail/telefone conforme fluxo existente, sessões/dispositivos, recuperação, logout, consentimentos e ações sobre dados.
- [ ] Atalhos para suporte/FAQ, política, guia e ajuda.
- [ ] Perfil público só existe se intencional e autorizado; não expor compras, e-mail, histórico, conversas ou dados sensíveis.
- [ ] Estado vazio e progresso explicados; nada de métricas fictícias.

### Papéis/identidades a representar sem duplicar contas
- [ ] Consumidor RUBI.
- [ ] Afiliado/vendedor afiliado.
- [ ] Parceiro comercial.
- [ ] Influencer/criador.
- [ ] Expert/especialista.
- [ ] Vendedor.
- [ ] Vendedor administrador RUBI Eagles/equipe comercial autorizada.
- [ ] Administrador de suporte.
- [ ] Administrador principal/Owner/Shadow Master.
- [ ] Uma conta pode acumular papéis concedidos, mas identidade, papel, função comercial, verificação, conquista e permissão continuam conceitos separados.
- [ ] Portais completos de outros perfis ficam fora do escopo; a jornada do consumidor pode mostrar status, identidade do interlocutor e progressão autorizada.

### Famílias de selos
- [ ] Selo de papel: identifica a função, não prova confiança nem concede acesso.
- [ ] Selo de verificação: identidade verificada, vendedor oficial, parceiro aprovado/ativo ou expert validado somente após critério verificável.
- [ ] Selo de conteúdo: conteúdo aprovado/licenciado, quando houver processo editorial.
- [ ] Selo de conquista: marcos de participação, formação, qualidade ou desempenho com regra pública.
- [ ] Estado: pendente, ativo, suspenso, expirado ou revogado, quando aplicável.
- [ ] Cada selo possui critério, emissor, escopo, data, validade, revisão, revogação, auditoria e texto acessível que explica o significado.
- [ ] “Vendedor administrador RUBI Eagles” é reservado à equipe autorizada; nunca autodeclarado ou atribuído por nome de perfil.
- [ ] Selos aparecem contextualmente em perfil, cabeçalho do chat, vitrine e identidade junto ao produto, sem poluir todas as telas.
- [ ] Badge não concede route/API/grant; autorização é server-side.
- [ ] Visual PM1: tamanho discreto, ícone + texto/tooltip, contraste, quebra de linha mobile, sem cortar avatar ou CTA; não depender só de cor.

## P12 — Evolução, missões e ativação de novos papéis

- [ ] Área “Minha evolução” no perfil com metas, missões, progresso, marcos, histórico e explicação de cada indicador.
- [ ] Separar XP/engajamento lúdico, qualidade, elegibilidade, candidatura e aprovação comercial.
- [ ] Critérios configuráveis, transparentes e versionados; mostrar o que falta sem revelar dados de terceiros.
- [ ] Convite/pop-up compacto, dispensável/minimizável, sem competir com suporte; oportunidade permanece acessível no perfil.
- [ ] Ao atingir marco, feedback discreto e acessível; não prometer renda/comissão ou aprovação automática.
- [ ] Solicitação de ativação explica requisitos, dados usados, status, prazo estimado quando conhecido e canal de ajuda.
- [ ] Estados: não elegível, elegível para solicitar, candidatura enviada, em análise, precisa de informação, aprovado, recusado com motivo, suspenso/revogado.
- [ ] Aprovação humana e auditada quando exigida; ferramenta só aparece após grant/escopo real.
- [ ] Possíveis caminhos: afiliado, influencer, expert, parceiro comercial e outros papéis aprovados. Não reduzir o ecossistema a afiliado.
- [ ] Preservar conta, perfil, histórico, favoritos, compras e identidade de consumidor após ativação.
- [ ] Atribuição first-touch de aquisição permanece 90 dias conforme regra vigente; não misturar com confirmação de venda ou pagamento.
- [ ] Comissão só é elegível sob regras existentes, produto autorizado/vitrine do parceiro, vínculo válido e confirmação exigida; não criar tabelas de comissão/payout/ledger nem guardar comissão no pedido.
- [ ] Métricas de clique, cadastro, cliente atribuído, intenção, venda importada/confirmada e comissão elegível devem permanecer separadas.

## P13 — Personalização e continuidade da experiência

- [ ] Preferências declaradas, categorias favoritas e temas de interesse editáveis pelo consumidor.
- [ ] Sinais comportamentais separados de preferências declaradas e de eventos comerciais.
- [ ] Explicar como a personalização funciona em linguagem simples e oferecer controles para reduzir/desativar finalidades opcionais.
- [ ] Ocultar tema/produto, ajustar recomendações e limpar histórico conforme política.
- [ ] Personalizar atalhos, coleções e canais/categorias de notificação quando suportado.
- [ ] Manter continuidade de navegação e reprodução entre sessões/dispositivos com autorização.
- [ ] Não inferir consentimento, perfil sensível ou intenção de compra de uma única ação.
- [ ] Testar opt-out, retirada de consentimento, conta nova, conta com histórico e alternância de dispositivo.

## P14 — Privacidade, segurança, confiança e acessibilidade

- [ ] Inventariar todos os writers, readers, eventos, RPCs, jobs, notificações, analytics e destinos externos por finalidade.
- [ ] Aprovar finalidade/base/retention antes de processar dados opcionais; consentimento separado e revogável por finalidade.
- [ ] Enforcement no writer/server-side; retirar consentimento interrompe futuros writes e canais aplicáveis.
- [ ] RLS/grants/SECURITY DEFINER revisados; negar acesso cruzado entre consumidores, parceiros e administradores sem escopo.
- [ ] Dados pessoais mínimos em eventos, links, logs, payloads e handoff; não registrar token/URL sensível.
- [ ] Exportação, correção e exclusão/anonimização conforme política aplicável e trilha auditável.
- [ ] Segurança de sessão, recuperação, dispositivos, anexos, links, rate limiting e abuso.
- [ ] Acessibilidade automatizada e manual: teclado, leitor de tela, foco, labels, contraste, zoom/reflow, tamanho de texto, alvos de toque, orientação, mensagens de erro, reduced motion e alternativa a gesto.
- [ ] Pop-up/bolha: pequeno, não bloqueante, pode ser fechado/minimizado ou recolhido lateralmente; gesto nunca é única forma de interação.
- [ ] Tutorial inicial explica como dispensar/recolher o pop-up, com botão acessível equivalente.
- [ ] Regras de retorno do popup: volta em visita/sessão futura conforme frequência definida, sem reaparecer em cada clique nem impedir o consumidor de trabalhar.
- [ ] Inspeção em dispositivo real e teste de teclado/leitor de tela; axe/Lighthouse não substituem homologação manual.

## P15 — Qualidade, operação, observabilidade e 100% real

- [ ] Matriz de rastreabilidade requisito → rota/componente → função/RPC/tabela/policy → teste → evidência → PR → SHA integrado.
- [ ] Unit, integração, contrato, banco descartável/replay, RLS, E2E anônimo/autenticado e testes negativos.
- [ ] Jornada mobile e desktop; quatro perfis quando a autorização compartilhada exigir.
- [ ] Build, typecheck, lint, migrations em ambiente descartável, testes de persistência e regressão.
- [ ] Revisão independente; nenhuma aprovação antiga conta em novo SHA sem revalidação.
- [ ] Inspeção visual PM1 em telas reais; anexar screenshots/recordings sanitizados.
- [ ] Acessibilidade automatizada e manual; falhas bloqueadoras corrigidas.
- [ ] Logs/telemetria sem dados pessoais desnecessários; alertas de falha, retries e recuperação.
- [ ] Nenhum workflow usa produção para escrita, nenhum segredo em logs, nenhuma migration de produção como atalho.
- [ ] Merge apenas com branch protection satisfeita, conflitos resolvidos, reviews, checks e dependências no SHA exato.
- [ ] Reexecutar gates integrados depois de cada merge relevante e recalcular score só com itens comprovados na `main`.

## PM1 — sistema visual transversal obrigatório

- [ ] Base visual: azul-marinho/azul RUBI, preto/grafite e azul-claro para interação; prata e dourado em acentos discretos; não usar rosa como identidade.
- [ ] Natal/Carnaval/outras temporadas são temas/campanhas configuráveis, com preview, agenda, fallback e rollback; não substituem a identidade RUBI.
- [ ] Hierarquia editorial: título, benefício, preço/condição, origem e CTA; evitar visual de planilha ou painel administrativo na área de consumidor.
- [ ] Cards e vitrines premium, imagens nítidas, recortes consistentes, placeholders e fallback; carrossel controlável e sem movimento forçado.
- [ ] Popups leves com acento azul-claro, botão de fechar, minimizar/recolher e opção acessível equivalente.
- [ ] Feedback de clique sutil; sem loop, pulsação constante, brilho excessivo ou animação que prejudique leitura.
- [ ] Não sobrepor preço, badge, imagem, CTA, avatar ou texto; sem texto vertical acidental, truncamento crítico ou scroll horizontal involuntário.
- [ ] Mobile-first com layout específico para tablet/desktop, breakpoints testados e toque confortável.
- [ ] Contraste, foco, tipografia, espaçamento, leitura e estados consistentes em todas as 20 superfícies.

## Entregáveis obrigatórios da Sprint-mãe

1. Inventário atualizado da `main` e mapa de reutilização (sem duplicações).
2. Matriz completa dos 15 pilares e de todas as caixas acima, com estado, evidência e responsável/PR.
3. Mapa de dependências e ordem de integração das PRs abertas.
4. PRs funcionais somente para gaps reais, com aceite testável e evidência.
5. Revisão independente, CI, E2E, privacidade/RLS, visual PM1 e acessibilidade.
6. Homologação integrada no SHA final da `main`.
7. Relatório final com contagem de critérios: aprovados, pendentes, bloqueados e não aplicáveis justificados; score objetivo de 100 pontos sem duplicar pontuação.

## Regra de continuidade da execução

A Sprint permanece aberta enquanto existir qualquer critério obrigatório sem evidência integrada. Não encerrar a conversa nem declarar a entrega concluída por ter terminado este documento. O trabalho segue por ondas/PRs, atualizando este mesmo caderno e a PR #503. Cada rodada deve registrar: o que foi auditado, o que foi alterado, commit/PR, checks, revisão, o que falta e próximo passo. Só parar quando os 15 pilares estiverem aprovados e integrados à `main`.

## Atualização operacional — 25/12/2026

### PR #512 — alerta de preço: diagnóstico E2E e correção

- A execução no commit `934a1e3ea846cfa9208ef2653c9e3259c8194345` concluiu Hub V1 integration QA com sucesso, mas o E2E autenticado falhou no cenário de ciclo de vida do alerta.
- A falha ocorreu antes da criação do alerta: a rota de detalhe do produto não carregou. O diagnóstico apontou seleção inexistente `videos.subtitle` (PostgREST `42703`), além de avisos independentes de telemetria (`track_event`, RPC não encontrada com os argumentos enviados) e leitura de `whatsapp_config` negada para o cliente.
- Correção aplicada no arquivo `src/routes/product/$slug.tsx`, commit `fa239319c4d3c9c5452f1df92c6766de3d2f9781`: removida a coluna inexistente `videos.subtitle` da seleção e do fallback de renderização; mantidos os campos canônicos `subtitle_text` e `subtitle_url`. Nenhuma migration, tabela, coluna ou permissão foi criada/alterada.
- No momento desta atualização, os workflows de build/TypeScript/lint e E2E autenticado foram iniciados no novo SHA e ainda estavam em andamento. Não considerar a correção homologada até ambos concluírem com sucesso no mesmo SHA.
- A ausência da RPC `track_event` com a assinatura chamada pelo shell e a leitura negada de `whatsapp_config` devem permanecer registradas como achados transversais para auditoria de telemetria e configuração pública do suporte. Não conceder SELECT amplo nem expor configuração administrativa para silenciar o erro; avaliar uma interface pública mínima e segura, ou fallback explícito.
- A PR #512 continua dependente da cadeia #507 → #508 → #509 → #510; nenhuma integração foi executada nesta atualização. Revisão independente e revalidação após retarget continuam obrigatórias.

### Atualização de evidências — 25/12/2026 (rechecagem)

#### PR #512 — alerta de preço
- Commit validado: `fa239319c4d3c9c5452f1df92c6766de3d2f9781`.
- Checks no mesmo SHA: `Install, build, TypeScript and lint` = success; `authenticated-local` = success.
- O log do E2E registra **19 passed**, zero unexpected, zero skipped e zero flaky. Cobertura inclui os quatro perfis em mobile/desktop, onboarding/retorno ao Feed, CRUD de produto pelo Master, Story→produto→limite de checkout HTTPS autorizado e ciclo do alerta de preço (criar/pausar/editar/retomar/excluir).
- A PR está mergeable/clean, porém permanece aberta e sem review registrada. Base atual: `feat/consumer-price-alert-duplicate-guard-20261224`; depende de #510, que depende de #509, #508 e #507. Não integrar fora dessa ordem.

#### PRs independentes/relacionadas — rechecagem de estado
- #504 (histórico de busca): base `main`, mergeable/clean; checks authenticated-local, build/TypeScript/lint e QA em success. Sem review registrada.
- #505 (remoção de favorito RUBI Store): base `main`, mergeable/clean; build/TypeScript/lint, contrato de ownership/persistência de notificações, QA e authenticated-local em success. Sem review registrada.
- #506 (remoção de itens RUBI Store dos favoritos): base #505, mergeable/clean; authenticated-local, build/TypeScript/lint e contrato de persistência em success. Sem review registrada. Preservar ordem #505 → #506.
- #507 (serialização de ações do centro de alertas): base `main`, mergeable/clean; authenticated-local, build/TypeScript/lint, QA e contrato de persistência em success. Sem review registrada.
- #511 (retomar conversas de suporte após recarga): base `main`, mergeable/clean; build/TypeScript/lint, authenticated-local e QA em success. Sem review registrada.
- #512: sem review registrada. Checks e E2E verdes no SHA acima.

#### Gate de integração
- Checks verdes e estado mergeable/clean são pré-requisitos, não substituem revisão independente, branch protection ou confirmação da ordem de dependências.
- Não foi executado merge nesta rechecagem. Antes de cada integração, atualizar base, verificar se o SHA mudou, conferir checks no SHA exato, review aprovada e política do repositório; depois revalidar os descendentes.
- PR #503 continua Draft e documento-orquestrador; a conclusão da Sprint exige implementação e evidência de todos os 15 pilares na `main`, não somente aprovação documental.

### Revisão de isolamento de suporte — 25/12/2026

- Durante a revisão funcional da PR #511 foi identificado um caso que os testes anteriores não cobriam: a mesma instância persistente do balão de suporte pode sobreviver a uma troca de conta no navegador. Sem reset explícito, o identificador da conversa poderia continuar em memória e as mensagens restauradas da conta anterior poderiam permanecer visíveis até a próxima atualização.
- Correção em andamento na branch da PR #511:
  - o persister agora associa o ID da conversa ao ID do proprietário autenticado e descarta o ID em logout ou troca de usuário;
  - o balão observa mudanças de autenticação, limpa a conversa exibida e restaura somente a conversa do usuário atual;
  - respostas de restauração antigas são invalidadas por geração para não sobrescrever a conversa da conta recém-autenticada;
  - a inscrição de auth é cancelada no cleanup do componente.
- Novo teste de contrato cobre alternância A → B → logout → A e verifica que uma atualização da conta B nunca usa o ID de conversa da conta A; outro teste verifica limpeza e invalidação de restauração obsoleta na interface.
- Commits de trabalho: `df99fe57a182c12c4d9313ed84ae9fa35836ce82`, `afb043db88fc0358ce2f5bc69d583b952f28571c`, `4c1a6c442e956c1d449edca2d9f762738569d07c`, `1daf7f6328eff6c51c2c82c7f99e3ca85385212f`.
- Estado no momento do registro: novo SHA `1daf7f6328eff6c51c2c82c7f99e3ca85385212f`; workflows ainda aguardando publicação/início. Não considerar #511 aprovada até build/TypeScript/lint, QA e E2E relevantes passarem no SHA final, incluindo teste de isolamento.

# Extensão transversal — cinco gates T1–T5 (25/12/2026)

## Por que esta extensão existe
Os 15 pilares originais permanecem como a matriz principal e obrigatória de aceite do Consumidor Final. Esta extensão não substitui pilares, não cria uma segunda pontuação e não autoriza duplicar rotas, tabelas, componentes, serviços ou políticas. Ela explicita domínios transversais que precisam ser mapeados para os pilares existentes e comprovados ponta a ponta. Se já houver implementação, reutilizar e homologar; se não houver, abrir lacuna objetiva com dependência e dono.

### T1.1 — Conta, autenticação e ciclo de vida da sessão
- Cadastro e classificação inicial inequívoca como consumidor final; não mostrar seletor confuso de três portais no primeiro acesso.
- Confirmação de e-mail, login, logout, recuperação de senha, troca de e-mail quando suportada, expiração/renovação de sessão e erros recuperáveis.
- Retorno seguro ao destino pretendido após login (Feed, produto, vídeo, Story ou pré-checkout), sem open redirect e sem perder contexto permitido.
- Idempotência em callbacks, links de confirmação e repetição de formulário; evitar conta duplicada e onboarding repetido.
- Troca A→B, logout e login em outro perfil limpam cache local sensível, conversas, alertas e estados privados; nunca misturar dados entre contas.
- Testes: anônimo, consumidor novo, consumidor existente, sessão expirada, conta alternada, link expirado/reutilizado, e-mail não confirmado e deep link malformado.

### T2.1 — Confiança, segurança comercial, denúncia e moderação
- Denunciar produto, vendedor, oferta, vídeo, Story, comentário, mensagem, perfil ou conteúdo inadequado conforme superfícies realmente existentes.
- Motivos estruturados, evidência mínima, confirmação de recebimento, status de análise, resultado permitido e canal de contestação quando aplicável.
- Bloqueio/ocultação e moderação com papéis autorizados, separação de funções e trilha auditável; usuário denunciado não acessa identidade/dados privados do denunciante.
- Conteúdo proibido, link malicioso, fraude, falsificação, produto indisponível e violação de direitos devem ter fluxo de revisão/takedown e propagação para Feed, busca, Story e compartilhamentos.
- Verificação de vendedor/parceiro/especialista não pode ser autoatribuída; selos não substituem autorização nem garantem produto.
- Testes negativos de autorização, abuso, duplicidade de denúncia, remoção, restauração e retenção mínima de evidências.

### T3.1 — Entrega, pós-venda e direitos do consumidor
- Distinguir claramente compra externa, pedido RUBI Store, redirecionamento, declaração do consumidor e confirmação por fonte autorizada.
- Exibir origem, vendedor, canal, condições, preço/frete/prazo/estoque apenas quando fornecidos por fonte válida e com data/estado.
- Acompanhamento de entrega, comprovantes, cancelamento, devolução, garantia e reembolso somente quando existir integração/processo real e autorizado.
- Se não houver integração, mostrar limite, instrução de contato e suporte sem inventar status ou prometer ação.
- Histórico de alterações de status com origem e timestamp; não sobrescrever confirmação com evento mais fraco.
- Testes para pedido externo, pedido Store, pagamento pendente, falha de confirmação, divergência CSV, devolução e suporte.

### T4.1 — Compartilhamento, indicação e aquisição orgânica
- Compartilhar produto, coleção, vídeo, Story e oferta por canais nativos/links quando suportados, com preview correto e fallback.
- Links HTTPS, allowlist/validação de destinos, proteção contra open redirect, parâmetros limpos e ausência de tokens/PII.
- Registrar eventos diferentes (share intent, share completed quando observável, click, redirect, return); nunca inferir compra a partir de compartilhamento.
- Preservar atribuição first-touch de 90 dias somente conforme consentimento, elegibilidade e regras documentadas; explicar limites do checkout externo.
- Convites/referrals com prevenção de autoindicação, spam, fraude e duplicidade; benefícios só quando regra, elegibilidade e fonte financeira existirem.
- Testes mobile/desktop, apps sem handler, link expirado, preview, deep link, UTM e remoção de parâmetros sensíveis.

### T5.1 — Confiabilidade, desempenho, resiliência e compatibilidade
- Orçamento de desempenho para carregamento inicial, Feed, busca, detalhe, imagem, vídeo e navegação; medir em dispositivos e rede realista.
- Paginação/infinite scroll sem perda de posição, duplicidade ou lacuna; cache com invalidação por conta e atualização de preço/disponibilidade.
- Skeleton, vazio, erro, retry, offline, timeout, fallback de mídia e estados de ação em andamento/sucesso/falha.
- Retry com idempotência para favoritos, alertas, suporte, notificações e pré-checkout; não repetir venda ou ação sensível.
- Compatibilidade Android/iOS suportados, navegadores desktop/mobile, tamanhos de tela, teclado e leitores de tela.
- Testes de rede lenta/intermitente, retorno do background, reload, concorrência, sessão expirada, asset quebrado e falha de serviço.

### T3.2 — Localização, moeda e regras regionais
- Idioma e formatos de data/hora, fuso horário, moeda e separadores coerentes com a região e com a origem da oferta.
- Preço em BRL não pode ser assumido para oferta externa em outra moeda; indicar moeda e conversão/data quando houver.
- Endereço, CEP, cobertura de entrega, disponibilidade e restrições regionais só quando fonte permitir.
- Campanhas, cupons, expiração e quiet hours usam timezone explícito e consistente entre servidor e interface.
- Conteúdo e acessibilidade textual em português brasileiro; internacionalização futura sem duplicar conteúdo ou quebrar layout.
- Testes de virada de dia, horário de verão/offset, expiração, moeda, localização indisponível e região sem cobertura.

### T5.2 — Governança de dados, observabilidade e resposta a incidentes
- Inventário de tabelas, views, RPCs, Edge Functions, jobs, eventos, logs, destinos e leitores/escritores por finalidade.
- Consentimento explícito quando necessário, revogação que interrompe futuras coletas, minimização, retenção, exportação, correção e exclusão/anônimização conforme política.
- Eventos com esquema versionado, origem, timestamp, idempotency key e taxonomia; evitar payload com PII, tokens, mensagens privadas ou segredo.
- Observabilidade técnica com correlação segura, métricas de falha/latência, alertas de indisponibilidade e runbooks; separar telemetria de produto de logs operacionais.
- RPCs devem ter assinatura, grants e validação compatíveis com o chamador; não conceder permissões amplas para silenciar erros. Configuração pública deve expor somente campos públicos mínimos.
- Testes de consentimento/revogação, RLS, SECURITY DEFINER, grants, anonimização, retenção, falha de telemetria e incidente sem exposição de dados.

### T4.2 — Crescimento e relacionamento de longo prazo
- Compartilhamento, convite, retorno ao app, campanhas e recomendações com frequência controlada e preferência do consumidor.
- Missões, XP, marcos, benefícios e badges com regras explícitas; separar engajamento, qualificação, aprovação comercial, venda confirmada e valor financeiro.
- Campanhas segmentadas com finalidade, elegibilidade, frequência, período, canal, prioridade, exclusão e rollback; não usar segmentação sensível.
- Reativação sem spam, opt-out fácil, deduplicação e respeito a quiet hours e canais habilitados.
- Medir retenção, retorno, conversão e satisfação com definições e denominadores claros; não apresentar métricas estimadas como resultado real.
- Testes de opt-out, frequência, atribuição, autoindicação, campanha expirada, duplicidade e usuário sem consentimento.

## Matriz de rastreabilidade dos cinco gates transversais
| Complemento | Pilares principais relacionados | Evidência mínima |
|---|---|---|
| T1.1 Conta/sessão | 1, 11, 13, 14, 15 | E2E de cadastro, confirmação, retorno, troca de conta e isolamento A/B |
| T2.1 Confiança/moderação | 4, 5, 10, 11, 14, 15 | Fluxo de denúncia/moderação, autorização negativa e auditoria |
| T3.1 Pós-venda/direitos | 5, 7, 8, 10, 14, 15 | Estados de pedido sustentados por fonte e teste de limites externos |
| T4.1 Compartilhamento/aquisição | 2, 3, 4, 5, 6, 12, 13 | Deep links/preview, segurança, consentimento e atribuição |
| T5.1 Resiliência/desempenho | 1–15 | Medições e testes em rede/dispositivos, retry e recuperação |
| T3.2 Localização/região | 3, 5, 7, 8, 9, 14 | Casos de timezone, moeda, validade e cobertura regional |
| T5.2 Governança/observabilidade | 9, 10, 13, 14, 15 | Inventário de dados, RLS/grants, finalidade, retenção e telemetria |
| T4.2 Crescimento/relacionamento | 2, 8, 9, 11, 12, 13 | Métricas reais, opt-out, campanhas e elegibilidade auditável |\n| T2.2 Direitos autorais/governança de mídia | 4, 5, 12, 15, 17 | Licença/escopo/validade, revogação propagada e takedown |\n| T5.3 Voz do consumidor/avaliações | 5, 7, 10, 14, 15, 17 | Compra verificada baseada em evidência, moderação e contestação |

## Regras de aceite e pontuação para os gates transversais
- A estrutura oficial é **15 pilares principais + 5 gates transversais T1–T5**. Os dez temas detalhados (T1.1–T5.3) são subcritérios desses cinco gates, não pilares independentes. A pontuação oficial continua sendo 100 pontos distribuídos uma única vez pelos 15 pilares principais; falha em gate transversal bloqueia os pilares relacionados, sem criar pontos extras nem permitir compensar privacidade com nota visual.
- Para cada requisito, registrar: estado (implementado, parcial, ausente, bloqueado, não aplicável justificado), rota/tela, componente, origem de dados, escritor/leitor, política/RPC, teste, evidência, PR e SHA.
- Não aplicável exige justificativa e confirmação de que a ausência não quebra direito, segurança ou jornada.
- Critério sem teste/evidência integrada permanece pendente. Teste verde em branch não é aceite final até retarget e revalidação na main.
- Não adicionar nova tabela, coluna, RPC, rota ou componente antes de pesquisar a implementação canônica e justificar tecnicamente a necessidade.
- A revisão transversal deve procurar lacunas adicionais (p.ex. acessibilidade cognitiva, fraude, recuperação de conta, compatibilidade, contingência, mídia e direitos autorais). Novas lacunas entram em T1–T5 com mapeamento, não como duplicatas.

## Registro da rodada — 25/12/2026
- PR #511 segue em estado de validação: no último snapshot, build/TypeScript/lint e QA estavam `in_progress` no SHA `1daf7f6328eff6c51c2c82c7f99e3ca85385212f`. Não marcar aprovada até conclusão.
- PR #512 permanece com E2E 19/19 e checks verdes no SHA `fa239319c4d3c9c5452f1df92c6766de3d2f9781`, mas sem review registrada e dependente da cadeia de alertas.
- Esta atualização acrescenta critérios e rastreabilidade; não representa implementação concluída dos novos pilares.

### Achado de QA e correção de contrato — PR #511 (25/12/2026)
- O QA do SHA `1daf7f6328eff6c51c2c82c7f99e3ca85385212f` falhou em 1 teste de contrato antigo (`support resume remains owner-scoped and anonymous sessions are not falsely restored`), pois ainda esperava retorno imediato `if (!user) return null`. A implementação reforçada agora também limpa `conversationId` e `conversationOwnerId` antes de retornar, que é a proteção necessária para logout/troca de conta.
- Os novos testes específicos de alternância A→B→logout→A e invalidação de restauração obsoleta passaram no mesmo job; a falha foi incompatibilidade da asserção estática legada, não falha observada no novo teste de isolamento.
- Atualização feita em `src/lib/support-whatsapp-handoff.test.mjs`, commit `073b86905bb5bf9d7373fb25ddbc39f7467d8022`, para validar o contrato reforçado (limpeza de ambos os IDs antes de retornar null).
- A nova execução ainda não apareceu no check-runs no momento da consulta. #511 continua pendente até QA e build/lint concluírem com sucesso no SHA atualizado.

## Subcritérios adicionais dos gates T2 e T5 (25/12/2026)

### T2.2 — Direitos autorais, licenças e governança de mídia
- Para cada foto, vídeo, áudio, música, depoimento, marca, imagem de produto e conteúdo de parceiro, registrar origem, titular/responsável, autorização/licença, escopo de uso, canais, território, prazo e atribuição exigida.
- Impedir publicação sem evidência de direito de uso; submissão de parceiro permanece pendente até aprovação e verificação.
- Expiração, revogação, reclamação de titular ou takedown devem propagar para Feed, busca, Stories, vídeos, vitrine, cache, preview e links compartilhados.
- Preservar trilha de auditoria de aprovação, alteração, licença, renovação, retirada e responsável; não manter cópia pública por cache depois de revogação.
- Testes: mídia sem licença, licença expirada, uso fora do escopo, denúncia do titular, takedown e restauração após regularização.
- Relaciona-se especialmente aos pilares 4, 5, 12, 15 e 17.

### T5.3 — Voz do consumidor, avaliações e qualidade percebida
- Distinguir avaliação verificada de compra, opinião não verificada, comentário, reação, reclamação, sugestão e pesquisa de satisfação.
- Só exibir selo de compra verificada quando houver evidência de pedido/pagamento válida; clique, redirect ou declaração do consumidor não bastam.
- Regras transparentes para nota, média, contagem, ordenação, moderação, denúncia, contestação, edição e remoção; não fabricar avaliações nem ocultar críticas legítimas.
- Coletar satisfação após atendimento/experiência com frequência controlada, opção de não responder e minimização de dados.
- Feedback deve alimentar fila de melhoria com categoria, severidade, superfície, versão, estado e resolução, sem expor dados privados.
- Testes: review sem compra, review verificada, duplicidade, abuso, moderação, contestação, remoção, média recalculada e satisfação recusada.
- Relaciona-se especialmente aos pilares 5, 7, 10, 14, 15 e 17.

### Consolidação da extensão
- O inventário oficial contém 15 pilares principais + 5 gates transversais T1–T5; os dez temas complementares foram preservados como subcritérios desses gates.
- A pontuação permanece única em 100 pontos nos 15 pilares principais. Os gates T1–T5 são transversais e obrigatórios; qualquer falha bloqueia os critérios principais relacionados.
- A matriz de rastreabilidade deve evitar dupla contagem e vincular cada requisito a uma evidência canônica.


## Atualização de execução — 25/12/2026 (snapshot posterior)
- Corrigida a estrutura editorial da matriz: o inventário é de **15 pilares principais + 5 gates transversais**. Direitos autorais/mídia e voz do consumidor/avaliações permanecem detalhados como subcritérios de T2 e T5, sem criar pilares extras.
- PR #511 HEAD atual: `073b86905bb5bf9d7373fb25ddbc39f7467d8022`. Sprint 33 QA run `51835147439`, Hub V1 integration QA run `51835147440` e RUBI Local Authenticated E2E — Four Profiles run `51835147452`: **todos success no mesmo SHA**. A implementação também inclui isolamento A→B→logout→A e invalidação de restauração assíncrona obsoleta.
- PR #511 continua **sem review independente**; checks verdes não equivalem a aprovação ou integração.
- PR #512 HEAD `fa239319c4d3c9c5452f1df92c6766de3d2f9781`: Hub V1 integration QA e E2E autenticado concluídos com success; dependência #510 e cadeia #507→#508→#509→#510→#512 permanecem obrigatórias; sem review registrada.
- PRs #504–#510 também permanecem sem review independente no snapshot consultado. Cadeia de favoritos #505→#506 e alertas #507→#508→#509→#510→#512 não deve ser integrada fora de ordem.
- PR #503 permanece Draft e documental; nenhum ponto de conclusão é atribuído por documentação ou por checks de branch.
- Total de PRs abertas no snapshot: **10 (#503–#512)**, sendo #503 sprint-mãe e nove PRs filhas.


## Padrão visual premium global — PM1 (aceite obrigatório para os 15 pilares e 5 gates transversais)

**Natureza:** contrato visual e matriz de homologação. Este texto não afirma que as telas abaixo já estejam visualmente concluídas. A implementação deve ser comparada com os componentes existentes na `main`, reutilizando tokens, variantes e padrões já presentes; qualquer lacuna vira correção pontual em PR própria.

### Identidade e princípios que não podem ser perdidos
- Identidade RUBI: azul-marinho, azul RUBI, preto/grafite e superfícies claras/escurecidas coerentes; azul-claro como acento de interação; prata e dourado discretos para detalhes premium. Não introduzir rosa como cor dominante nem descaracterizar a marca.
- Linguagem visual Premium 1 (PM1): editorial, sofisticada, limpa, confiável, comercialmente clara e consistente; hierarquia tipográfica evidente, espaçamento deliberado, alinhamento, respiro e densidade controlada.
- Cards, vitrines e galerias devem priorizar fotografia de produto de qualidade, recorte consistente, proporção adequada, fallback legível, preço e informação essencial em primeiro plano. Não esconder dados para obter aparência minimalista.
- Efeitos de interação discretos e rápidos; sem animação contínua, brilho excessivo, parallax obrigatório ou movimento que prejudique leitura. Respeitar `prefers-reduced-motion`.
- Preservar responsividade real em mobile, tablet e desktop, incluindo safe areas, teclado virtual, rolagem, orientação e zoom. Proibidos sobreposição, texto vertical acidental, corte de CTA, overflow horizontal e conteúdo inacessível atrás de popups.
- Tema sazonal (Natal, Carnaval e futuras campanhas) é uma camada temporária sobre a identidade RUBI, não substituição da marca. Deve ter preview, janela, prioridade, fallback, histórico e rollback; nenhum preset pode mudar preço, estoque, origem, regras de catálogo, autorização ou checkout.
- Não criar um segundo design system. Auditar e reutilizar os tokens, componentes e estilos existentes; alterar a fundação compartilhada somente com prova de lacuna transversal e análise de regressão.

### Matriz visual por pilar principal
| Pilar | Elementos PM1 que precisam ser homologados | Estados e comportamento obrigatórios |
|---|---|---|
| 1. Início e navegação | Hero, banner, Navbar, BottomNav, Footer, atalhos, módulos editoriais e cabeçalhos | Mobile/desktop, safe-area, menu aberto/fechado, rota ativa, scroll, carregamento, erro e fallback de banner |
| 2. Feed e descoberta | Hierarquia das prateleiras, cards, chips, recomendações, módulos de vídeo/Story e etiquetas de curadoria | Feed vazio/carregando/erro, paginação, repetição, ocultar conteúdo, continuidade de posição e foco |
| 3. Busca e categorias | Campo de busca, autocomplete, filtros, chips, breadcrumbs, tiles e resultados multicatálogo | Teclado aberto, filtros aplicados/removidos, sem resultado, erro/retry, loading, paginação e texto ampliado |
| 4. Vídeos e Stories | Player, controles, legenda, progresso, capas, overlays, Story viewer e carrossel de produtos | Play/pause/mute, foco/teclado, legenda, áudio, mídia lenta/quebrada, expirada, retirada e reduced motion |
| 5. Produtos, ofertas, Achadinhos e Store | Galeria, ProductCard, preço, economia válida, variações, selo de origem, vendedor, frete/condições, CTA e ficha | Preço ausente/inválido, indisponível, expirado, externo/interno, imagem quebrada, variação, estoque e CTA desabilitado |
| 6. Favoritos e histórico | Coleções, cartões salvos, timeline, ações de remover e cabeçalhos | Vazio, item indisponível, remoção confirmada/falha, sincronização e recuperação após login |
| 7. Compras e acompanhamento | Linha de status, resumo do produto, origem, histórico, comprovantes e suporte contextual | Aguardando conciliação, declaração não verificada, confirmação externa válida, atraso, erro e ausência de rastreio |
| 8. Cupons e campanhas | Carteira, chips de benefício, datas, regras, campanhas, banner e etiquetas | Ativo/usado/expirado/inelegível, período/timezone, limite, aplicação inválida e campanha encerrada |
| 9. Notificações e alertas | Central, badge, agrupamento, abas, cartões de alerta e preferências | Lida/não lida, todas lidas, pausado/ativo, duplicado bloqueado, falha, deep link e quiet hours |
| 10. RUBI Connect e suporte | Bubble existente, popup, FAQ, conversa, identificação de interlocutor, selos, anexos e transferência | Aberto/minimizado/recolhido/fechado, envio, falha, offline, retomada, takeover, transferência e escalonamento |
| 11. Perfil, identidade e selos | Avatar, cabeçalho, dados, resumo, badges, preferências, privacidade e segurança | Perfil incompleto, edição, validação, selo suspenso/expirado, sessão e conteúdo privado nunca exposto |
| 12. Progressão e ativação | Progresso, metas, marcos, missões, popup compacto e estados de elegibilidade | Não elegível/elegível/em análise/aprovado/rejeitado/suspenso; XP não pode parecer dinheiro ou comissão |
| 13. Personalização e continuidade | Preferências, explicações, atalhos, coleções e controles de personalização | Opt-in/opt-out, revogação, sem histórico, troca de dispositivo, conta nova e preferência restaurada |
| 14. Privacidade, segurança e acessibilidade | Diálogos de consentimento, permissões, configurações, alertas e controles acessíveis | Foco visível, teclado, leitor de tela, contraste, zoom, reduced motion, confirmação e erro compreensível |
| 15. Qualidade e operações | Estados globais, skeletons, feedback, erros, banners de sistema e consistência de componentes | Testes de regressão visual, screenshot por viewport, rede lenta, offline, falha parcial e recuperação |

### Critérios visuais transversais dos gates T1–T5
- **16 Conta/sessão:** formulários de cadastro/login, validação, recuperação, confirmação, loading e mensagens de erro; preservar contraste, rótulos e retorno ao destino sem confusão de portas.
- **17 Confiança/moderação:** denúncia, confirmação, revisão, bloqueio e contestação com linguagem neutra, sem expor denunciante ou transformar selo decorativo em permissão.
- **18 Pós-venda/direitos:** status e avisos distinguem claramente informação confirmada, declaração do consumidor e dado indisponível; não usar verde/ícone de sucesso para compra não confirmada.
- **19 Compartilhamento:** preview social com imagem, título, preço somente se atual e origem correta; links seguros e estados de cópia/compartilhamento acessíveis.
- **20 Resiliência:** skeleton, fallback de imagem, retry, timeout, offline e recuperação mantêm hierarquia e não deslocam controles críticos.
- **21 Localização:** moeda, data, horário e validade formatados conforme região/fuso; nunca truncar valores ou datas importantes.
- **22 Governança/observabilidade:** mensagens de erro voltadas ao consumidor não exibem IDs internos, SQL, stack trace, tokens ou dados de terceiros.
- **23 Crescimento:** convite, campanha, missão e benefício deixam regras, elegibilidade e frequência compreensíveis; sem urgência falsa ou promessa de renda.
- **24 Direitos de mídia:** créditos, atribuição, aviso de conteúdo e mídia removida/expirada aparecem de forma coerente; conteúdo sem direito não recebe tratamento visual de destaque.
- **25 Voz do consumidor:** avaliações, comentários e reclamações distinguem verificação real, moderação e resposta oficial; média e contagem legíveis, sem manipulação visual para esconder crítica.

### Componentes e padrões de interface que exigem revisão compartilhada
- Casca global: `src/routes/__root.tsx`, Navbar, BottomNav, Footer, popups e suporte flutuante.
- Descoberta: Home, Feed, Search, Categories, Deals/Offers/Trending, ProductCard e prateleiras editoriais.
- Conteúdo: player de vídeos, Stories, capas, mídia relacionada e compartilhamento.
- Comércio: ficha de produto, galeria, preço, variações, CTA e pré-checkout.
- Relacionamento: Favoritos, Histórico, Alertas, Notificações, Perfil e RUBI Connect.
- Campanhas: BannerCarousel, SeasonalMerchandising, seções da Store e editor administrativo existente.

### Protocolo de homologação visual
1. Inventariar componente e rota reais na `main`; identificar o token/variante compartilhado e os consumidores impactados antes de alterar.
2. Capturar baseline e screenshots após a mudança nos viewports mobile estreito, mobile amplo, tablet e desktop; usar a mesma fixture/dados para comparação.
3. Testar estados padrão, loading, vazio, erro, indisponível, disabled, hover/focus/pressed, autenticado/anônimo e conteúdo longo.
4. Verificar contraste, foco, teclado, leitor de tela, zoom/reflow, alvos de toque, alt text, legenda e reduced motion.
5. Conferir recorte de imagem, proporções, fallback, CLS/layout shift, peso/carregamento e legibilidade sobre imagem.
6. Confirmar que o visual não altera catálogo, origem, preço, desconto, estoque, disponibilidade, atribuição, consentimento, permissão, métricas ou destino de checkout.
7. Registrar evidências no PR com rota, viewport, estado, commit SHA e antes/depois; screenshot isolado não substitui teste funcional.
8. Reexecutar visual e funcional após integração; evidência antiga de branch não aprova um SHA diferente da `main`.

### Gate de aprovação PM1
- Nenhuma sobreposição, corte, overflow horizontal, texto vertical acidental ou CTA encoberto nos viewports testados.
- Hierarquia, leitura, preço, origem, condições e ação principal são claros sem depender apenas de cor ou ícone.
- Contraste/foco/teclado/leitor de tela e reduced motion passam nos critérios aplicáveis.
- Estados vazios, loading, erro, indisponível e fallback têm desenho consistente e ação útil.
- Não há dados comerciais, avaliações, urgência, estoque, entrega, confirmação ou confiança inventados.
- Nenhuma mudança de visual contorna consentimento, RLS, autorização, direitos de mídia ou limites do checkout externo.
- A aprovação visual exige revisão humana com evidência; automação de screenshot é complementar, não substituta.
- Falha PM1 em componente compartilhado bloqueia todos os pilares consumidores afetados até correção e regressão.

### Lacuna conhecida — central visual sazonal
A auditoria existente `docs/audits/consumer-seasonal-visual-admin-audit-2026-12-23.md` encontrou base parcial em banners, configurações, seções Store, Stories e merchandising sazonal, mas não comprovou painel unificado, preset visual versionado, preview de página inteira, publicação coordenada e rollback da campanha completa. A próxima implementação deve referenciar os registros canônicos existentes, não duplicá-los. O escopo administrativo serve para governar a experiência do consumidor e não transforma as demais áreas de login em prioridade desta Sprint.

### Evidência mínima antes de pontuar
Para cada superfície visual: rota/componente, token ou variante, screenshot antes/depois, viewport, estados testados, resultado de acessibilidade, resultado funcional, SHA e PR. Sem isso, estado permanece parcial/pendente; documentação e screenshot sem teste não contam como conclusão.


### Base visual existente na main — evidência de reutilização (25/12/2026)
A leitura direta da `main` no SHA `33f9003448cf560b4672e782d3f5171065628297` confirmou:
- `src/styles.css` já contém design tokens semânticos em Oklch, temas claro/escuro, superfícies/elevation, tipografia, safe-area, superfícies premium compartilhadas, estados de foco e regras de reduced motion.
- `src/lib/rubi-premium-hybrid-performance.test.mjs` cobre a camada compartilhada, foco acessível, redução de movimento, ProductCard sem efeitos contínuos de scan/pulse, Home premium, fallback de imagem e estados acessíveis de favorito.
- `docs/rubi-visual-experience-and-layout-customization.md` já define personalização segura por público, edição por blocos/slots, mídia licenciada, direção visual minimalista e critérios de conclusão por rota.
- `docs/audits/consumer-seasonal-visual-admin-audit-2026-12-23.md` identifica a lacuna específica de orquestração sazonal transversal.

**Interpretação correta:** há uma fundação de design system e testes premium reutilizáveis; isso não prova consistência visual homologada em todas as rotas dos 15 pilares. A próxima auditoria deve comparar cada rota real com os tokens e padrões existentes, identificar diferenças e corrigir somente as lacunas comprovadas. Não reescrever tokens globais nem ampliar efeitos sem evidência.


## Auditoria autoritativa da main — 28/12/2026

**SHA consultado da main:** 6b6ec40ad01c25402429b7bf3b3a1d42038a1d92. Esta seção substitui snapshots anteriores quando houver divergência; registros antigos permanecem como histórico e não devem ser usados como status atual.

### Estado das PRs relevantes na consulta
- Integradas na main: #504, #511, #513 e #514. Essas integrações não fecham automaticamente todos os critérios dos pilares; exigem regressão pós-merge e evidência específica.
- Fechadas sem merge: #505, #506, #507, #508, #509, #510 e #515. Não contar essas PRs como implementação incorporada. A existência de patches nessas branches não comprova que o código esteja na main.
- #512 permanece aberta e tem como base a branch da #510, que foi fechada sem merge. Portanto a cadeia de alertas está bloqueada para integração direta: primeiro identificar o que já existe na main, reaplicar apenas lacunas necessárias em uma base atual e validar novamente. Os workflows verdes da #512 são evidência do SHA da branch, não da main.
- #516, #517, #518 e #519 permanecem abertas em Draft e com conflito/divergência (mergeable=false, mergeable_state=dirty) na consulta. Seus workflows consultados nos SHAs registrados terminaram em sucesso, mas isso não elimina conflitos nem equivale a review.
- #503 permanece aberta em Draft. A comparação da branch sprint/consumer-100-closeout-20261224 com a main retornou diverged, ahead_by=160, behind_by=250, merge-base 33f9003448cf560b4672e782d3f5171065628297. Apesar de o GitHub indicar mergeable em consulta pontual anterior, essa divergência exige reconciliação deliberada antes de liberar a PR.

### Política de evidência e execução
- Testes que iniciam Supabase Local, aplicam migrations ou usam banco descartável são históricos e não aceitos como validação atual, conforme a estratégia operacional vigente. Não apagar o registro histórico, mas não pontuar nem aprovar com base nele.
- Não iniciar Supabase Local/Branching ou banco remoto de teste. Não executar escrita, migration, DDL, DML, grants, policies, Storage changes ou deploy no Supabase conectado/produção.
- Priorizar análise estática, TypeScript, ESLint, build, testes unitários/contratuais sem banco e auditorias estritamente read-only. RLS, grants, Storage e jornadas autenticadas persistidas continuam não comprovados se não houver método permitido que os valide.
- Não reduzir cenários, asserções ou timeouts, não ocultar falhas e não usar continue-on-error.
- Nenhuma PR é considerada aprovada sem review independente registrada. Nenhuma é considerada integrada sem merge confirmado, SHA da main pós-merge e revalidação dos gates exigidos.

### Meta operacional seguinte
1. Reconciliar #503 com a main atual sem reintroduzir os 250 commits já incorporados nem sobrescrever alterações recentes.
2. Inventariar na main os recursos de alertas e reaplicar apenas as lacunas comprovadas da cadeia #507–#512 em PRs com base atual.
3. Resolver os conflitos de #516–#519 individualmente e reexecutar os gates no novo SHA.
4. Atualizar os 15 pilares e gates T1–T5 somente com evidência válida; manter inspeção visual PM1 e acessibilidade manual como pendentes até comprovação real.
5. Solicitar revisão humana quando a PR estiver tecnicamente pronta; integrar apenas após aprovação e autorização explícita.

**Status de conclusão:** Sprint-mãe ainda não aprovada; Consumidor Final não declarado 100%; nenhuma aprovação ou integração é inferida desta auditoria documental.
