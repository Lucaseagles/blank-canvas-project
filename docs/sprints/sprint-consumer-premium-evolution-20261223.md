# Sprint — Evolução Premium do Consumidor Final (2026-12-23)

**Status:** planejamento e auditoria inicial; implementação funcional ainda não iniciada.  
**Branch de integração:** `sprint/consumer-premium-evolution-20261223`  
**Base:** `main` no momento da criação da branch.  
**Release:** uma PR final desta branch de integração para `main`.  
**Prioridade:** consumidor final; preservar jornadas de lojista, parceiro e Shadow Master.

## Objetivo

Evoluir a experiência do consumidor final com melhorias reais e coerentes no visual premium, na jornada de compra/pré-checkout e no suporte/comunicação já existente. Reutilizar componentes, funções, eventos, tabelas, políticas e RPCs existentes. Não criar uma segunda implementação para algo que já existe.

## Método de execução

1. Auditar `main` e as entregas unificadas anteriores antes de cada alteração.
2. Classificar cada achado como existente e adequado, existente mas incompleto, defeituoso, ausente ou bloqueado por dependência externa.
3. Implementar apenas lacunas demonstradas no código e nos testes.
4. Manter PRs filhas independentes apontando para esta branch de integração.
5. Executar os testes da PR filha e, depois, os gates integrados no mesmo SHA candidato.
6. Promover à `main` somente por uma PR final da Sprint, sem merge automático.

## Pacotes de PR previstos

### PR-A — Jornada de compra e pré-checkout do consumidor

**Foco:** revisar e melhorar o fluxo já existente em `RubiPreCheckout`, sem criar outro checkout.

Auditar e, quando necessário, melhorar:
- clareza de preço, produto, fornecedor e destino antes do redirecionamento;
- estados de carregamento, indisponibilidade, erro e prevenção de clique duplicado;
- retorno seguro após login/cadastro, preservando produto e contexto da jornada;
- recomendações complementares já existentes, sem misturar catálogos;
- acessibilidade, mobile e continuidade da compra;
- eventos e idempotência sem transformar intenção/retorno do navegador em pedido ou pagamento.

**Limites obrigatórios:** Kairos continua sendo checkout externo. Não presumir API, webhook, split ou confirmação de pagamento. Não criar carrinho persistente, pedido, comissão ou ledger sem desenho e evidência próprios. Preservar validação do destino HTTPS e allowlist do fornecedor, atribuição de parceiro e bloqueio de fallback que perca atribuição.

### PR-B — Experiência visual premium do consumidor

**Foco:** aprimorar as superfícies reais já usadas na descoberta e ficha de produto.

Auditar e, quando necessário, melhorar:
- consistência visual entre home/feed, busca, categorias, cards e ficha;
- hierarquia editorial, imagens, tipografia, espaçamento e estados vazios;
- responsividade mobile/desktop, acessibilidade e reduced motion;
- desempenho de imagens e componentes, evitando efeitos contínuos e peso visual excessivo;
- continuidade entre descoberta, produto, Story/Video Commerce e pré-checkout.

**Limites obrigatórios:** reutilizar design tokens e componentes existentes; não introduzir uma segunda camada de design system; não inventar descontos, avaliações, estoque, urgência ou benefícios.

### PR-C — Suporte e comunicação do consumidor

**Foco:** melhorar o pop-up/bubble de suporte existente, sem criar um segundo canal concorrente.

Primeiro localizar o ponto de entrada real do suporte no app shell e mapear seu fluxo. Depois auditar e, quando necessário, melhorar:
- abertura/fechamento, acessibilidade por teclado e leitor de tela;
- estados de envio, erro, confirmação e retomada;
- contexto da página/produto para reduzir repetição pelo consumidor;
- clareza de canais, horários e expectativas de resposta, sem prometer SLA inexistente;
- integração com a base de conhecimento existente e experiência mobile.

**Limites obrigatórios:** preservar a base de conhecimento e as RPCs administrativas auditadas; não expor conteúdo interno nem permissões Owner ao consumidor; não duplicar FAQ, tickets ou canais de suporte.

## Evidências já verificadas na main

- `src/components/store/RubiPreCheckout.tsx` existe e já implementa a jornada de pré-checkout, retorno, declaração de compra e eventos de observabilidade.
- `src/lib/rubi-precheckout.functions.ts` revalida produto/fornecedor/checkout; o checkout de parceiro permanece fechado até existir atribuição oficial confirmada.
- `src/lib/rubi-checkout-validation.test.mjs` cobre allowlist exata de host, HTTPS e casos de URL malformada.
- `src/lib/rubi-consumer-conversion-onboarding.test.mjs` cobre convite opcional, continuidade de retorno e jornada consumer-first.
- `docs/commerce/rubi-commerce-journey-observability.md` separa evento comportamental, pedido comercial, evidência de pagamento e liquidação financeira. O contrato documenta que evento/retorno não prova pedido ou pagamento.
- `src/support/SupportKnowledgeBase.tsx` e `src/lib/support-faq-admin.functions.ts` existem; a administração é Owner-gated e usa RPC auditada. O teste `src/lib/support-faq-atomic-audit.test.mjs` cobre esses contratos.
- `src/lib/rubi-premium-hybrid-performance.test.mjs` já cobre a camada premium compartilhada, foco acessível e redução de movimento.

## Pendências da auditoria inicial

- Mapear o componente exato do pop-up/bubble de suporte e sua ligação ao app shell; os dois caminhos inicialmente tentados não existem e não serão presumidos.
- Ler integralmente o fluxo de pré-checkout, identificar lacunas funcionais/UX e validar a cobertura E2E atual.
- Mapear as rotas e componentes reais da home/feed, busca e ficha para escolher mudanças visuais com impacto e sem duplicação.
- Confrontar os achados com a cobertura dos testes existentes e com a integração #487 na main.

## RUBI Fast Lane 2.0 v1.2 (estudo Claude)

Usar como referência metodológica para acelerar auditoria, classificação, execução paralela segura, cache/artefatos por SHA, deduplicação e Merge Gate. A v1.2 ainda possui bloqueadores de prontidão identificados no estudo; portanto, não ativar como gate obrigatório nem alegar automação operacional completa antes de fechar esses bloqueadores, validar privilégios efetivos read-only e obter aprovação do Owner para a fase de execução. Até lá, aplicar os princípios manualmente com evidências verificáveis.

## Gates de aceite da Sprint

- Cada PR filha tem escopo único, revisão técnica, testes específicos e sem duplicação.
- Build, TypeScript, lint, testes de contrato e E2E aplicáveis passam no mesmo SHA.
- Jornada do consumidor funciona em mobile e desktop; estados de erro/vazio/carregamento são cobertos.
- Segurança, RLS, grants, RPCs auditadas e segregação de perfis permanecem preservadas.
- Nenhuma migration remota ou alteração de dados de produção é executada pela Sprint.
- Checkout externo continua identificado como externo; nenhum evento é promovido a prova financeira.
- A PR final documenta commits, arquivos, gates, riscos, exclusões e pendências fora do escopo.
- Integração à `main` exige autorização explícita e gates finais verdes.

## Regra de encerramento

PR filha integrada à branch da Sprint não é integração à `main`. A Sprint só é considerada integrada depois do merge confirmado da PR final para `main`.