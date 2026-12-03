# RUBI Eagles — Inventário visual do ecossistema e mapa de lacunas

Data do corte original: 2026-12-02  
Atualização de release: 2026-12-03  
Branch de auditoria anterior: `audit/ecosystem-inventory-status-2026-12-02`  
Branch de auditoria atualizada: `audit/ecosystem-inventory-status-2026-12-03`  
Base funcional: `main` após merge confirmado da PR #418 (merge commit `c928cb75b64a80a35425dffdefd93fdcfc15e211`); PR filha #417 e release final #418 integradas.  
Objetivo: primeira reconciliação visual dos pilares, módulos, jornadas e evidências. Este documento é um inventário vivo; não declara produção certificada nem substitui a matriz V1.

## 1. Legenda de estado

- 🟢 **Verde — integrado / evidência técnica disponível:** código ou fluxo identificado na branch de auditoria, com teste, CI, E2E ou prova de banco correspondente quando indicado. Verde não significa necessariamente ativado em produção.
- 🟡 **Amarelo — parcial / pronto para teste / precisa revalidar:** implementação encontrada, mas falta fechar jornada, revisar evidência, homologar staging, validar dados reais ou completar integração.
- 🔴 **Vermelho — lacuna confirmada / bloqueio:** requisito funcional ou operacional não comprovado e explicitamente dependente de entrega, evidência ou integração.
- ⚪ **Cinza — decisão de escopo / não aplicável:** não construir até decisão do Owner; não é defeito técnico.

Cada item recebe também uma camada de maturidade: **código**, **teste local**, **CI**, **staging**, **produção/operação real**. Uma camada não implica a seguinte.

## 2. Painéis executivos independentes

### Painel A — Cobertura V1

- Denominador fixo: **48 critérios**.
- Baseline operacional canônica: **39,0/48 = 81,3%**.
- Gap aritmético: **9,0 pontos**.
- O score global está apoiado em decisões de fechamento aceitas, mas a distribuição autoritativa de todos os 48 valores atuais ainda não está reconciliada.
- Não redistribuir os 34,5 pontos restantes entre os 43 critérios sem evidência histórica/decisão por linha.

Critérios com valor atual explicitamente confirmado no ledger de fechamento:
| Critério | Valor aceito | Estado | Evidência/limite |
|---|---:|---|---|
| 02.4 — jornada Story | 0,5/1,0 | 🟡 | Story → mesmo produto → pré-checkout interno local. Staging HTTPS e round-trip do provedor ainda pendentes. |
| 07.4 — biblioteca de ativos licenciados | 1,0/1,0 | 🟢 | Fechamento técnico da Sprint 207. Não certifica que ativos/licenças comerciais reais foram fornecidos. |
| 08.3 — experimento A/B técnico | 1,0/1,0 | 🟢 | Contrato técnico, gates e isolamento aprovados. Não afirma lift, significância ou vendas reais. |
| 11.3 — auditoria administrativa | 1,0/1,0 | 🟢 | Fechamento Sprint 362, com inventário e provas transacionais definidos naquele escopo. PRs posteriores são hardening, não pontos adicionais. |
| 12.3 — E2E quatro perfis | 1,0/1,0 | 🟢 | Consumer, Merchant, Partner e Master descartável, mobile/desktop em ambiente local. Não equivale a certificação de produção. |

A soma destas cinco linhas é 4,5 pontos. As outras 43 linhas representam 34,5 pontos no agregado, mas sua alocação atual permanece **não reconciliada**. Isso é uma limitação de histórico/score ledger, não uma declaração de que todos esses critérios estejam vazios.

### Matriz nominal de 48 critérios — estado de auditoria, não score inventado

| ID | Critério | Estado atual da evidência | Próxima verificação |
|---|---|---|---|
| 01.1 | Cadastro dos três públicos | 🟡 | Revalidar onboarding e negativas atuais na main |
| 01.2 | Feed de descoberta | 🟡 | Revalidar ranking, catálogo elegível e estados vazios |
| 01.3 | Personalização por audiência | 🟡 | Consentimento, explicabilidade e qualidade dos sinais |
| 01.4 | Coortes e recompra pagas | 🔴 | Pedidos pagos/liquidados e coortes 30/60/90 dias |
| 02.1 | Histórico de produtos e vídeos | 🟡 | Confirmar persistência, privacidade e exclusão |
| 02.2 | Narrativa e vídeos da marca | 🟢 | Componentes Story/vídeo encontrados; validar conteúdo real e direitos |
| 02.3 | Movimentos Story versionados | 🟡 | Fechar rubrica 02.3, staging e aceite final |
| 02.4 | Jornada Story E2E | 🟡 0,5/1 | HTTPS staging e round-trip oficial |
| 03.1 | Vitrine e vídeos | 🟢 | Rotas de vitrine, Stories e vídeos encontradas; smoke hospedado pendente |
| 03.2 | UTM e roteamento | 🟢 | Links/campanhas rastreáveis encontrados; revalidar canais ativos |
| 03.3 | Distribuição multicanal confirmada | 🟡 | Publicação confirmada pelo canal, autorização e recibo externo |
| 03.4 | Comissões externas conciliadas | 🔴 | Relatório oficial de marketplace/provedor e venda conciliada |
| 04.1 | Catálogo de produtos e fornecedores | 🟢 | Catálogo e importação encontrados; conferir catálogo ativo real |
| 04.2 | Pré-checkout validado | 🟢 | Revalidação de produto/preço/host implementada; pagamento é etapa distinta |
| 04.3 | Landing editorial aprovada | 🟢 | Playbook, Story e landing identificados; validar publicação real |
| 04.4 | Checkout/host externo preparado e conciliado | 🟡 | Provedor oficial, callback/round-trip e reconciliação |
| 05.1 | Preços/quantidades no atacado | 🟢 | Wholesale e faixas de preço encontrados |
| 05.2 | Cotações e respostas | 🟢 | Módulo de cotações e respostas encontrado |
| 05.3 | Requisição de reposição | 🟢 | Retenção/follow-up B2B encontrado; confirmar operação |
| 05.4 | Pedido B2B pago e frete auditado | 🔴 | Pedido, pagamento, frete, entrega e reversão comprovados |
| 06.1 | Grants aprovados | 🟢 | Grants e autorização de catálogo identificados |
| 06.2 | Links e visitas individuais | 🟢 | Links e visitas atribuídas encontrados; conferir anti-fraude |
| 06.3 | Comissões e relatórios | 🟡 | Painéis e regras existem; validar origem, elegibilidade e conciliação |
| 06.4 | Compra externa atribuída e conciliada | 🔴 | Venda oficial atribuída e conciliada pelo marketplace/provedor |
| 07.1 | Playbook de ofertas | 🟢 | Offer Engine e preview identificados |
| 07.2 | Publicação e revogação segura | 🟢 | Fluxos de aprovação/publicação/revogação encontrados |
| 07.3 | Variantes persistidas e comparáveis | 🟢 | Variantes e comparação descritiva encontradas |
| 07.4 | Biblioteca de ativos reutilizáveis e licenciados | 🟢 1/1 | Fechamento técnico já contabilizado; conferir ativos/licenças reais antes de operação |
| 08.1 | Múltiplos movimentos por SKU | 🟢 | Movement Engine e movimentos por produto encontrados |
| 08.2 | Público/ângulo validado | 🟡 | Evidência de público real, amostra e revisão Master |
| 08.3 | Criativos/páginas e experimento A/B | 🟢 1/1 | Contrato técnico A/B fechado; resultados de negócio não certificados |
| 08.4 | Desempenho por público e movimento | 🟡 | Denominadores, retenção e conversão por audiência/variante |
| 09.1 | Admin tipos de ofertas complementares | 🟢 | Administração de ofertas complementares encontrada |
| 09.2 | Cross-sell e downsell separados | 🟢 | Regras separadas encontradas; verificar integração checkout |
| 09.3 | Bump cobrado no checkout Kairos | 🔴 | Checkout do provedor cobrando bump e evento reconciliado |
| 09.4 | Upsell pós-compra confirmado | 🔴 | Oferta pós-compra, segundo pagamento e pedido relacionado |
| 10.1 | Eventos de aquisição e pré-checkout | 🟢 | Eventos de aquisição/pré-checkout e testes encontrados |
| 10.2 | Painel orgânico canal/campanha | 🟢 | Dashboards e atribuição de campanhas encontrados; dados reais a validar |
| 10.3 | Comparação e retenção por variante | 🟡 | A correção Sprint 379 melhora ordenação de retenção; falta amostra operacional real |
| 10.4 | Compra paga e LTV reais | 🔴 | Pagamentos liquidados, reversões e coortes reais |
| 11.1 | Proteção server-side do Master | 🟢 | Guards server-side e controles Owner identificados |
| 11.2 | Gestão administrativa de catálogo | 🟢 | Hub Catalog/Admin identificado |
| 11.3 | Auditoria administrativa completa | 🟢 1/1 | Fechamento Sprint 362; manter regressões e inventário de novas mutações |
| 11.4 | Múltiplos masters sem hardcode | ⚪ | Conflita com a decisão aprovada de Shadow Master único e privado; revisar rubrica, não criar outro Master |
| 12.1 | CI TypeScript lint build testes | 🟢 | Workflows de CI e gates de build/TS/ESLint |
| 12.2 | Migrações e RLS protegidas | 🟢 | 292 migrations no repositório e smokes RLS; implantação remota é gate separado |
| 12.3 | E2E mobile/desktop dos quatro perfis | 🟢 1/1 | Fechamento técnico aceito; E2E local não é teste humano/hospedado |
| 12.4 | Pedido real, repasse e estorno | 🔴 | Pedido pago, repasse externo, estorno e conciliação com evidência real |

**Importante:** estados verdes/amarelos/vermelhos acima são a primeira classificação de auditoria por evidência disponível e limites conhecidos. Eles não substituem o valor de pontuação. As linhas históricas da Sprint 122 não são valores atuais. Os critérios sem decisão atual de score permanecem sem score individual até a reconciliação PR → critério → evidência → release.

## 3. Inventário por domínio do ecossistema

### 3.1 Consumidor — RUBI Eclipse
- 🟢 Rotas de feed, busca, categorias, produtos, favoritos, histórico, cupons, alertas e onboarding identificadas.
- 🟢 Ranking/interesses, jornadas de descoberta e contratos de personalização têm código/testes.
- 🟡 Consentimento, explicabilidade de recomendação, qualidade dos eventos e jornada hospedada precisam de auditoria.
- 🔴 Coortes de recompra/LTV com pedidos efetivamente pagos ainda não comprovadas.
- Arquivos âncora: `src/routes/feed.tsx`, `search.tsx`, `favorites.tsx`, `history.tsx`, `onboarding.tsx`; serviços `src/lib/rubi-audience-catalog-ranking.ts`, `rubi-unified-interest-ranking.ts`.

### 3.2 Store — marca própria, catálogo e fornecedores
- 🟢 Hub Catalog, catálogo, produtos, importação CSV, preview, Story e pré-checkout identificados.
- 🟡 Estoque, disponibilidade, frete e preço do fornecedor dependem de fonte real; checkout oficial precisa de round-trip.
- 🔴 Pedido pago/liquidado e ciclo completo de entrega/estorno não comprovados.
- Arquivos âncora: `src/routes/hub-shop.tsx`, `hub-product.$productId.tsx`, `product/$slug.tsx`, `src/lib/hub-catalog.functions.ts`, `rubi-precheckout.functions.ts`.

### 3.3 Achadinhos — aquisição orgânica
- 🟢 Vitrine, vídeos, links orgânicos, UTM, campanhas e métricas estão no código.
- 🟡 Publicação efetivamente confirmada por plataforma, permissões, entrega e prova de alcance.
- 🔴 Comissão/venda externa confirmada e conciliada por marketplace.
- Arquivos âncora: `src/routes/deals.tsx`, `videos.tsx`, `r/$code.tsx`, `src/lib/rubi-organic-campaigns.ts`, `rubi-movement-distribution.functions.ts`.

### 3.4 Partners — afiliados, criadores, influenciadores e experts
- 🟢 Portal, perfis públicos, grants, referral links, visitas, storefronts, creator studio, academy, equipes e dashboards identificados.
- 🟡 Jornada diferenciada por subtipo, recomendação de campanha, confirmação de venda e payout real precisam de homologação.
- 🔴 Conversão externa atribuída e liquidação/repasse real não comprovados.
- Arquivos âncora: `src/routes/partner/portal.tsx`, `statement.tsx`, `src/components/partner/`, `src/lib/partner-referrals.functions.ts`, `rubi-affiliate-commission-policy.ts`.

### 3.5 Business — lojistas e atacado
- 🟢 Wholesale, preços por faixa, quantidades, cotações, follow-up e retenção encontrados.
- 🟡 Pedidos, catálogo ativo, disponibilidade de fornecedor, frete e documentos precisam de jornada operacional.
- 🔴 Pedido B2B pago, entrega e conciliação auditada não comprovados.
- Arquivos âncora: `src/routes/wholesale.tsx`, `src/components/business/`, `src/lib/hub-business-quotes.functions.ts`.

### 3.6 Offer Engine
- 🟢 Playbook, preview, oferta complementar, publicação/revogação e integração com produto/Story identificados.
- 🟡 Checkout e versionamento de oferta devem continuar usando catálogo/variantes existentes, evitando tabelas duplicadas.
- 🔴 Bump e upsell cobrados/confirmados pelo provedor não comprovados.
- Arquivos âncora: `src/components/store/RubiOfferEngineAdmin.tsx`, `RubiComplementaryOffersAdmin.tsx`, `src/lib/rubi-offer-playbook.functions.ts`.

### 3.7 Movement Engine
- 🟢 Movimentos por produto, variantes, histórico de versões, aprovação, distribuição, arquivo lógico e restauração identificados.
- 🟢 Sprint 379 corrige a ordenação temporal de início/conclusão de vídeo; PR filha #417 aprovada nos três gates e integrada à branch Sprint 379.
- 🟡 Validação real de público/ângulo, amostra e desempenho por audiência continuam pendentes.
- Arquivos âncora: `src/components/store/RubiMovementEngineAdmin.tsx`, `RubiMovementVariantsAdmin.tsx`, `src/lib/rubi-movement-variants.functions.ts`, `rubi-movement-performance.functions.ts`.

### 3.8 Complementary Offers
- 🟢 Administração de ofertas complementares e cross-sell/downsell separados.
- 🟡 Integração com checkout e vínculo imutável com pedido.
- 🔴 Bump/upsell pagos e confirmados por provedor.
- Arquivos âncora: `src/components/store/RubiComplementaryOffersAdmin.tsx`, `RubiComplementarySuggestions.tsx`, `src/lib/rubi-complementary-offers.functions.ts`.

### 3.9 Carrinho, pedidos e checkout
- 🟢 Fundamentos, observabilidade comercial e validação de pré-checkout existem.
- 🟡 Cart/order e adaptadores precisam ser reconciliados com o fluxo de pagamento externo; separar pedido, pagamento, settlement, entrega e reversão.
- 🔴 Pagamento, repasse e estorno reais de ponta a ponta não comprovados.
- Documentos âncora: `docs/commerce/sprint-263-cart-order-production-baseline.md`, `sprint-266-cart-order-foundation.md`, `docs/finance/rubi-financial-control-center-foundation.md`.

### 3.10 Intelligence, métricas e experimentação
- 🟢 Eventos de aquisição/pré-checkout, painéis, A/B técnico e análises por movimento estão presentes.
- 🟡 Retenção temporal agora tem regra corrigida e teste; falta volume operacional real, validação de audiência e denominadores estáveis.
- 🔴 ROAS, LTV, recompra e conversão paga reais dependem de custos e pagamentos liquidados.
- Arquivos âncora: `src/components/admin/RubiAudienceConversionPulse.tsx`, `RubiThreeFunnelPulseAdmin.tsx`, `src/lib/analytics.ts`, `rubi-ab-exposure.ts`.

### 3.11 Shadow Master e administração
- 🟢 Shadow Master único, privado e protegido server-side; amplo conjunto de rotas, painel, catálogo, aprovações, finanças, auditoria e configuração.
- 🟢 Diversas mutações críticas usam RPCs Owner-gated, auditoria atômica e testes de rollback/concorrência.
- 🟡 Reconciliar inventário de cada rota de escrita com função, RPC/tabela, RLS/grants, evento de auditoria e teste; novas superfícies podem surgir.
- ⚪ Não implementar múltiplos Masters sem decisão explícita do Owner.
- Arquivos âncora: `src/routes/admin.tsx`, `src/routes/admin/`, `src/admin/audit/`, `src/lib/admin-audit.functions.ts`, `scripts/rubi-admin-mutation-inventory.mjs`.

### 3.12 Integrações, automações e fornecedores
- 🟢 Registry/Vault, conectores, canais, workflows e automações têm fundação de código.
- 🟡 Cada provedor/canal deve ser homologado com documentação oficial, credencial autorizada, assinatura, idempotência, retries, logs e evidência de ida/volta.
- 🔴 Não existe prova aqui de integração Kairos que confirme pagamento/liquidação; não inventar endpoint/webhook.
- Arquivos âncora: `src/routes/admin/integrations.tsx`, `src/lib/connectors.functions.ts`, `integrations.functions.ts`, `automation.functions.ts`.

### 3.13 Segurança, privacidade, UX, performance e operação
- 🟢 CI com TypeScript, ESLint, build, testes, RLS/grants, E2E local dos quatro perfis e smokes PostgreSQL descartável.
- 🟢 Sprint 379 executou build/TypeScript/ESLint, testes, fixture PostgreSQL e E2E autenticado mobile/desktop no HEAD da PR #417.
- 🟡 Deploy de migrations remotas, consentimento/retention LGPD, teste visual/humano hospedado, acessibilidade prática, Lighthouse e carga real exigem gates separados.
- 🔴 Não declarar produção certificada, operação financeira ou desempenho sob carga sem evidência do ambiente real.
- Arquivos âncora: `.github/workflows/`, `supabase/migrations/`, `scripts/rubi-local-*`, `docs/security/`.

## 4. Histórico de releases e integração

| PR | Objetivo | Destino | Estado confirmado |
|---|---|---|---|
| #390 | Release Sprint 363 | `main` | 🟢 Integrada |
| #402 | Checkout Story | `main` | 🟢 Integrada |
| #405 | Guard HTTPS/E2E | `main` | 🟢 Integrada |
| #411 | Revisão Master | `sprint/378-integration` | 🟢 Filha integrada |
| #413 | Prova transacional Story | `sprint/378-integration` | 🟢 Filha integrada |
| #414 | Release Sprint 378 | `main` | 🟢 Integrada |
| #415 | Auditoria ledger | `main` | 🟢 Integrada |
| #416 | Retenção de vídeo (tentativa anterior) | — | 🔴 Encerrada sem merge |
| #417 | Retenção de vídeo corrigida | `sprint/379-integration` | 🟢 Filha integrada |
| #418 | Release Sprint 379 | `main` | 🟢 Integrada em 2026-12-03; merge `c928cb75b64a80a35425dffdefd93fdcfc15e211`; gates #1194, #2262 e #638 SUCCESS no mesmo HEAD `45e5cdf34966c8a55b2dcac4473853c2fe05ec49` |

Merge da PR #417: `cd729b2af4930b01b63e57dc50b52a0311247333`.  
A PR #418 foi integrada à `main` após os três gates obrigatórios passarem no mesmo HEAD. O score V1 permaneceu inalterado (+0.0).

## 5. Inventário técnico observado

Snapshot inicial do repositório no corte de auditoria:
- 1.268 arquivos totais na árvore consultada antes da release final Sprint 379.
- 100 arquivos de rota em `src/routes/`.
- 159 componentes em `src/components/`.
- 395 arquivos em `src/lib/` (mistura de implementação, contratos e testes).
- 292 migrations em `supabase/migrations/`.
- 8 workflows em `.github/workflows/`.
- 98 documentos em `docs/`.

Esses números são inventário de arquivos, não quantidade de funcionalidades, cobertura nem maturidade. Devem ser atualizados após a release #418 e classificados por rotas, serviços, testes, migrations, domínios e dependências.

## 6. Dependências externas e regras de verdade

1. Kairos/checkout: sem documentação oficial e credenciais autorizadas, status desconectado/manual; não criar API presumida.
2. Marketplaces: cada plataforma precisa de contrato e relatório oficial para confirmar venda e comissão.
3. Redes sociais: publicação planejada ou link criado não prova publicação/entrega.
4. Financeiro: separar venda, pedido, pagamento autorizado/capturado, liquidação, comissão, payout, estorno e chargeback.
5. Fornecedor/logística: estoque, preço, prazo e entrega exigem fonte do fornecedor.
6. LGPD: consentimento, finalidade, minimização, retenção, exportação, revogação e exclusão precisam ser rastreáveis.
7. Supabase: CI descartável não atualiza produção; migrations remotas são gate separado e exigem autorização explícita.

## 7. Próximas ondas de auditoria

### Onda 1 — release Sprint 379 (concluída em 2026-12-03)
- Três workflows obrigatórios passaram no mesmo HEAD `45e5cdf34966c8a55b2dcac4473853c2fe05ec49`: Hub V1 #1194, Sprint 33 #2262 e E2E quatro perfis #638.
- PR #418 integrada à `main`; merge SHA `c928cb75b64a80a35425dffdefd93fdcfc15e211`.
- Delta V1 aceito: +0.0; baseline permanece 39.0/48 = 81.3%.

### Onda 2 — inventário por código e jornada
- Extrair rotas por perfil e permissão.
- Mapear cada rota para componente, server function, RPC/tabela, RLS/grant, auditoria e testes.
- Marcar cada item verde/amarelo/vermelho com link/arquivo e prova.
- Detectar rotas órfãs, módulos duplicados, telas sem ação, serviços sem consumidor e migrations sem release.
- Revisar mobile, desktop, loading/error/empty/success, acessibilidade e performance.

### Onda 3 — conciliação financeira e integrações
- Mapear cada fonte de pagamento, pedido, comissão, payout, refund e chargeback.
- Distinguir o que existe no código do que está aplicado no Supabase remoto.
- Homologar provedor apenas com documentação/credencial oficial e sandbox autorizado.

### Onda 4 — cobertura e priorização
- Reconciliar as 48 linhas com todas as releases após Sprint 207.
- Identificar critérios com maior chance de conversão parcial/completa.
- Criar sprints híbridas com PRs filhas e PR final de release.
- Priorizar vazios reais e dependências que destravam vários domínios.

## 8. Regras de atualização deste inventário

- Verde exige caminho/artefato e evidência identificável; código isolado não basta para declarar funcionamento.
- Amarelo indica parcialidade, dependência de teste, revisão, staging ou fonte externa.
- Vermelho exige lacuna confirmada; “não encontrei nesta busca” fica amarelo, nunca vermelho por suposição.
- Cinza exige decisão de escopo; não converter em backlog técnico automaticamente.
- Toda alteração de estado registra data, branch/commit, PR, evidência e maturidade.
- Não alterar score V1 neste documento. Score é atualizado somente no ledger formal após aceite e release na `main`.
- O painel do ecossistema não recebe percentual global até existir denominador de tarefas únicas, sem duplicidade, com critérios de aceite.

## 9. Próximo marco

Primeiro marco: **PR #418 aprovada e integrada à main** — concluído em 2026-12-03.  
Segundo marco: **inventário aprofundado de jornadas/perfis com rota → serviço → banco → autorização → teste** — em andamento.  
Terceiro marco: **reconciliação certificada das 48 linhas V1** — pendente de mapeamento PR → critério → evidência para as linhas ainda não alocadas.  
Objetivo final: 48/48 na V1 e conclusão operacional verificável de todos os domínios do ecossistema.


## 10. Atualização pós-release — 2026-12-03

- PR #418 está fechada e merged; merge commit: `c928cb75b64a80a35425dffdefd93fdcfc15e211`.
- Os três gates obrigatórios passaram no HEAD `45e5cdf34966c8a55b2dcac4473853c2fe05ec49`: Hub V1 #1194, Sprint 33 #2262 e E2E quatro perfis #638.
- O E2E executou a fixture PostgreSQL descartável e as jornadas autenticadas; não houve migration remota nem operação comercial real.
- A pontuação permanece **39.0/48 = 81.3%**, delta **+0.0** nesta release.
- A branch de auditoria original permanece preservada como histórico. Esta branch atualizada parte da nova `main` para evitar divergência criada pelo squash merge da release.
- O score ledger autoritativo é `docs/coverage/sprint-368-v1-score-ledger-reconciliation-2026-11-27.md`; a distribuição completa dos 48 valores ainda não está certificada e não será inventada.


## 11. Auditoria aprofundada — telemetria, consentimento e ciclo de vida de dados (2026-12-03)

### 11.1 Call graph confirmado na `main`

| Origem / arquivo | Escrita observada | Destino / finalidade aparente | Limite identificado |
|---|---|---|---|
| `src/routes/__root.tsx` | Cria/recupera `analytics_session_id` e `analytics_anonymous_id`; chama RPC `track_event` com `SESSION_START` ao iniciar sessão | Instrumentação global da sessão | Não consulta uma preferência geral de analytics antes de criar IDs e emitir evento |
| `src/components/PopupTimingController.tsx` | Chama `track_event` com `POPUP_TIMING_TRIGGER`; usa path, dispositivo e gatilho | Temporização de popup e comportamento de navegação | Não consulta preferência geral; cria/reutiliza session ID no browser |
| `src/lib/analytics.ts::trackEvent` | Insere em `analytics_events`; cria/reutiliza IDs anônimo e de sessão | Writer canônico para eventos de produto, descoberta, feed e funil | Exclui Owner, mas não tem gate global de consentimento/opt-out visível no arquivo auditado |
| `src/lib/personalization.functions.ts::updateInterestScore` | Após `verifyOptionalUser`, insere evento em `analytics_events`, altera `user_interests` e pode chamar `grant_points` em `video_complete` | Personalização/gamificação baseada em ações | Não há gate global de analytics visível no handler; a mutação de interesse precisa ser tratada separadamente de telemetria |
| `src/lib/rubi-onboarding-quiz.functions.ts` | Registra `RUBI_AFFILIATE_APPLICATION_SUBMITTED` via service role após onboarding concluído | Funil de candidatura de afiliado | Telemetria direta; deve ser classificada por finalidade e necessidade, sem bloquear onboarding |
| `src/lib/social-cross-promo.functions.ts::trackFollowIntent` | Registra `FOLLOW_CLICK` via service role para usuário autenticado | Intenção de seguir canal social | Evento direto fora do writer canônico; precisa de classificação de finalidade |
| Rotas/componentes que chamam `trackEvent` | Exemplos encontrados: busca, perfil, produto, pré-checkout, Stories, convite RUBI Indica, guia de conversão, kit Partner | Eventos de descoberta, intenção, UX e atribuição | A cobertura de chamadores precisa ser enumerada de forma exaustiva antes de mudar comportamento comum |

### 11.2 Controles de banco efetivamente encontrados

- Migration `20261126020000_rubi_analytics_events_owner_scoped_read_and_least_privilege.sql`: RLS habilitada; SELECT pessoal restrito a `auth.uid() = user_id`; preserva política de leitura Owner; INSERT autenticado limitado ao próprio usuário; INSERT anônimo exige `user_id IS NULL`; revoga grants amplos de `PUBLIC/anon/authenticated`, deixando para anon apenas INSERT e para authenticated SELECT/INSERT.
- `scripts/rubi-local-analytics-privacy-smoke.sql` verifica, em PostgreSQL descartável, RLS, leitura pessoal, leitura Owner, inserção autenticada própria, negação de atribuição cruzada, inserção anônima sem user_id e grants mínimos; a fixture termina com ROLLBACK.
- `src/lib/rubi-analytics-privacy-hardening.test.mjs` liga o contrato da migration, o smoke SQL e o workflow E2E local.
- `profiles.whatsapp_opt_in` e a RPC `set_whatsapp_opt_in` são consentimento de canal WhatsApp; não representam preferência geral de analytics.
- `getPersonalizedFeed` usa categorias explicitamente escolhidas e não deriva categoria de comportamento quando não há preferência explícita. Esse guardrail de personalização não interrompe por si só a coleta de telemetria.

**Conclusão técnica:** a camada de autorização/RLS para leitura e escrita de `analytics_events` recebeu hardening e tem smoke de banco descartável. Isso não equivale a consentimento geral, preferência granular, retenção, exportação, anonimização ou exclusão seletiva.

### 11.3 Classificação visual e maturidade

- 🟢 **Verde / M3:** isolamento RLS/grants de `analytics_events` e smoke PostgreSQL descartável ligado ao CI; leitura Owner preservada.
- 🟡 **Amarelo / M1–M2:** writer canônico e writers diretos identificados; ausência de gate global visível nos arquivos auditados; call graph ainda precisa de busca exaustiva e classificação evento a evento.
- 🟡 **Amarelo / M0–M1:** retenção, exportação, anonimização e exclusão seletiva não foram comprovadas nesta rodada; não classificar como inexistentes sem auditar todas as migrations, jobs, RPCs e fluxos de direitos.
- ⚪ **Cinza:** base legal, finalidades, prazos de retenção e escolha de opt-in/opt-out dependem de decisão formal de produto/privacidade e revisão jurídica; não presumir que uma única política sirva para todos os eventos.
- 🔴 **Vermelho:** nenhum estado vermelho declarado nesta etapa; a falta de localização em busca parcial não é prova de inexistência nem conclusão jurídica de não conformidade.

### 11.4 Próxima sprint de maior retorno — Sprint 380

**Tema escolhido:** Analytics Privacy & Consent Governance — inventário exaustivo, classificação de eventos e contrato técnico de preferências, sem interromper jornadas essenciais.

**Por que esta é a prioridade:** a telemetria atravessa Eclipse, Store, Achadinhos, Partners, Business, Movement Engine e Intelligence. Um gate correto pode proteger múltiplos pilares de uma só vez; um gate aplicado sem classificar finalidades pode, por outro lado, interromper segurança, auditoria, operação ou jornadas comerciais. É necessário mapear antes de alterar.

**Classificação inicial:** auditoria + habilitador de cobertura + upgrade transversal; pontuação V1 esperada nesta etapa: **+0.0**. Não existe critério V1 a pontuar automaticamente por adicionar preferências de privacidade.

**Plano híbrido proposto:**
1. PR filha de auditoria: enumerar todos os writers (client, RPC, server functions, workers e triggers), todos os chamadores, evento/campo, perfil, finalidade, dependência de produto e tabela; diferenciar telemetria opcional, personalização, antifraude/segurança, auditoria administrativa e eventos comerciais.
2. PR filha de contrato: definir estados e versão de preferência, comportamento default, consentimento granular, revogação, falha de leitura e armazenamento local/servidor; preservar UX e não criar IDs antes da permissão aplicável.
3. PR filha de integração: centralizar writers opcionais e aplicar a política na camada efetiva de gravação; manter writers de segurança/financeiro/auditoria separados e justificados; nenhuma mutação privilegiada baseada apenas em flag client-side.
4. PR filha de ciclo de vida: mapear e provar exportação, retenção, anonimização/exclusão e exceções legais, sem apagar histórico financeiro/auditável indevidamente.
5. PR final: CI, TypeScript, ESLint, testes de contrato, PostgreSQL descartável/RLS e E2E de visitante anônimo, usuário autenticado, recusa, aceite, revogação, falha de preferência, Owner e armazenamento indisponível; gates no mesmo HEAD.

**Guardrails:** não alterar produção, não aplicar migration remota, não apagar eventos, não desligar telemetria operacional essencial, não inferir base legal, não escolher prazo de retenção por suposição e não prometer conformidade LGPD. O comportamento final de consentimento fica condicionado à decisão do Owner e à revisão de privacidade/jurídica.

**Critério de entrada da sprint:** terminar a lista exaustiva de writers e separar eventos por finalidade antes de implementar o gate. Se a auditoria revelar que um mecanismo equivalente já existe, integrar/reutilizar em vez de criar outro.

### 11.5 Próximas prioridades posteriores

- **02.4 (+0.5 candidato):** é a conversão V1 mais próxima no ledger, mas bloqueada por HTTPS staging descartável, identidade/fixtures isoladas e sandbox oficial com round-trip verificável; redirect interceptado localmente não fecha o critério.
- **10.3 / 08.4:** a retenção temporal da Sprint 379 foi corrigida e os painéis de movimento já incorporam o componente de retenção; faltam dados operacionais válidos, amostra, exposição/atribuição e evidência hospedada. Não duplicar dashboards nem criar eventos sintéticos.
- **03.3:** publicação manual com permalink específico por plataforma é validada; ainda não comprova entrega, alcance ou publicação confirmada pelo canal.
- **03.4 / 06.4 / 04.4 / 09.3 / 09.4 / 12.4:** dependem de integração/documentação/sandbox oficial e evidência financeira externa; manter em bloqueio explícito até haver fonte autorizada.
