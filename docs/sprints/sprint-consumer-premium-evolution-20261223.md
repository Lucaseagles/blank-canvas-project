# Sprint — Evolução Premium do Consumidor Final (2026-12-23)

**Status:** planejamento criado; auditoria inicial da `main` em andamento; implementação funcional ainda não iniciada.  
**Branch de integração:** `sprint/consumer-premium-evolution-20261223`  
**PR final/container:** #488 (Draft)  
**Base:** `main` no momento da criação da branch.  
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

Auditar e, quando necessário, melhorar:
- abertura/fechamento, acessibilidade por teclado e leitor de tela;
- estados de envio, erro, confirmação e retomada;
- contexto da página/produto para reduzir repetição pelo consumidor;
- clareza de canais, horários e expectativas de resposta, sem prometer SLA inexistente;
- integração com a base de conhecimento existente e experiência mobile.

**Limites obrigatórios:** preservar a base de conhecimento e as RPCs administrativas auditadas; não expor conteúdo interno nem permissões Owner ao consumidor; não duplicar FAQ, tickets ou canais de suporte.

## Evidências verificadas na main

- `src/components/store/RubiPreCheckout.tsx` existe e já implementa a jornada de pré-checkout, convite opcional, retorno correlacionado quando há exatamente uma tentativa, declaração autenticada de compra e eventos de observabilidade.
- `src/lib/rubi-precheckout.functions.ts` revalida produto/fornecedor/checkout; o checkout de parceiro permanece fechado até existir atribuição oficial confirmada.
- `src/lib/rubi-checkout-validation.test.mjs` cobre allowlist exata de host, HTTPS e casos de URL malformada.
- `src/lib/rubi-consumer-conversion-onboarding.test.mjs` cobre convite opcional, continuidade de retorno e jornada consumer-first.
- `docs/commerce/rubi-commerce-journey-observability.md` separa evento comportamental, pedido comercial, evidência de pagamento e liquidação financeira. Evento/retorno não prova pedido ou pagamento.
- O bubble global é `src/components/support/SupportFloatingBubble.tsx`, montado uma única vez em `src/routes/__root.tsx`; seu CSS está em `src/components/support/SupportFloatingBubble.css`.
- O bubble já oferece FAQ/IA, persistência de conversas autenticadas e encaminhamento para WhatsApp. Não criar outro widget.
- A base de conhecimento é `src/support/SupportKnowledgeBase.tsx` e `src/lib/support-faq-admin.functions.ts`; administração Owner-gated e RPC auditada. O teste `src/lib/support-faq-atomic-audit.test.mjs` cobre esses contratos.
- `src/lib/rubi-premium-hybrid-performance.test.mjs` já cobre a camada premium compartilhada, foco acessível e redução de movimento.
- Home, feed, busca, card e ficha já possuem superfícies consumer-first em `src/routes/index.tsx`, `src/routes/feed.tsx`, `src/routes/search.tsx`, `src/components/product/ProductCard.tsx` e `src/routes/hub-product.$productId.tsx`.

## Achados concretos para investigar antes de implementar

1. **Suporte — handoff WhatsApp:** em `SupportFloatingBubble.tsx`, a navegação para WhatsApp ocorre antes de aguardar `persistConversation`; o navegador pode interromper a gravação do handoff. Candidato a correção pequena, com teste de regressão.
2. **Suporte — contexto:** o texto de handoff é genérico e não carrega contexto seguro da página/produto. Avaliar um contexto mínimo e sanitizado, sem expor dados privados.
3. **Pré-checkout:** o fluxo revalida prontidão antes do redirecionamento e evita duplo clique por estado local. Completar auditoria dos estados visuais, do CTA e do bloco de declaração de compra antes de propor alterações.
4. **Visual premium:** as superfícies têm estilos editoriais e componentes existentes; a auditoria deve procurar inconsistências e problemas concretos, não substituir a identidade já presente.
5. **Cobertura:** os testes existentes são majoritariamente de contrato/estrutura; identificar quais cenários reais mobile/desktop e E2E faltam.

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

## Auditoria de maturidade do Consumidor Final — baseline da main (2026-12-23)

**Referência auditada:** branch `main`, comparada com a branch da Sprint no mesmo momento.  
**Resultado preliminar:** **62,5/100 — aproximadamente 63% de maturidade funcional estimada; 37,5% (aproximadamente 37%) de evolução ainda necessária.**  
**Natureza da nota:** avaliação de maturidade por domínio, não percentual de linhas cobertas por testes, nem certificação de produção. A nota considera presença funcional no código, coerência da jornada, validação/testes observáveis e dependências. Cada domínio tem peso igual; notas parciais refletem implementação presente, mas com validação ou capacidades ainda incompletas.

### Entregas integradas à main identificadas

- **#486 — vitrine, busca, favoritos e histórico:** integração de storefront de demonstração, busca específica de ofertas RUBI Store e favoritos/histórico para produtos HUB. A PR registra separação entre `hub_products` e `products`; migrations foram incluídas no código, sem aplicação em produção.
- **#487 — jornada do consumidor + Video Commerce multicatálogo:** integrou os escopos funcionais das #479, #480 e #475 em uma única entrega. A PR registra 15/15 checks verdes no HEAD `5a57e7a80fb697d88d3e8f2f31b95389a2bcd931`, incluindo build/TypeScript/lint, QA Hub V1, E2E autenticado, homologação privada e smoke multicatálogo. Isso valida aquele HEAD, não automaticamente toda a main atual nem produção.
- **#469 — callback de indicação do consumidor:** preserva `ref`/`campaign_id` em OAuth/confirmação de e-mail e mantém separado `partner_ref`.
- **#467 — feed unificado de vídeos:** integra vídeos nativos e vídeos-ponte, mantendo origem e catálogo.
- **#466 — contexto HUB no acompanhamento:** apresenta produto HUB relacionado à declaração do consumidor, mantendo o estado aguardando conciliação externa.
- **#327 — onboarding consumer-first no pré-checkout:** convite de cadastro opcional e retorno à oferta, sem bloquear checkout externo.
- **#329/#305 e entregas E2E relacionadas:** estabelecem evidência de jornadas autenticadas em mobile/desktop para os quatro perfis em ambiente local descartável; não equivalem a homologação de compra real em fornecedor.

PRs antigas #475/#479/#480 não devem ser contadas como entregas separadas adicionais: seus escopos foram consolidados pela #487. PRs abertas ou branches não integradas também não pontuam como concluídas.

### Nota por domínio

| Domínio | Nota | Leitura da auditoria |
|---|---:|---|
| Entrada, home e descoberta | 8/10 | Vitrine consumer-first, coleções e caminhos de descoberta já existem; falta validar consistência de conteúdo real e jornadas completas. |
| Busca, categorias e catálogo | 7/10 | Busca e filtros existem, incluindo busca HUB separada; faltam validações mais amplas de relevância, paginação/escala e estados reais. |
| Ficha e decisão de produto | 7/10 | Ficha HUB, preço cadastrado, vídeos, Stories, sugestões e pré-checkout conectados; ainda precisa auditoria de consistência entre superfícies e dados comerciais. |
| Feed, vídeos e continuidade | 7/10 | Feed e Video Commerce multicatálogo integrados; dependências de conteúdo publicado, direitos, elegibilidade e associação real limitam a completude. |
| Favoritos e histórico | 7/10 | Persistência e contexto HUB existem; falta comprovar todos os cenários de sincronização, remoção/inativação e recuperação em E2E abrangente. |
| Perfil e personalização | 7/10 | Preferências explícitas, gamificação, notificações, histórico e indicação estão presentes; experiência e governança de sinais ainda precisam ser fechadas. |
| Cadastro, login e onboarding | 8/10 | Jornada consumer-first, convite opcional e retorno após login/callback estão implementados; ainda requer matriz E2E completa de provedores e estados de sessão. |
| Pré-checkout e redirecionamento | 6/10 | Revalidação de fornecedor/host, HTTPS, estados de prontidão, tentativa/retorno e sugestões existem. A experiência ainda depende do checkout externo e precisa revisão E2E de falhas e continuidade. |
| Pós-compra e acompanhamento | 4/10 | Declaração do próprio consumidor e histórico de declarações existem; não há confirmação automática de pedido/pagamento comprovada pelo checkout externo. Conciliação é dependência operacional externa. |
| Suporte e comunicação | 4/10 | Bubble, FAQ/IA, conversas e WhatsApp existem. Na versão lida na main, o redirecionamento para WhatsApp ocorre antes da persistência; correção candidata está na #489, ainda não integrada. |
| Privacidade, consentimento e transparência | 4/10 | Há controles específicos de prova social/notificações e preferências explícitas; auditoria anterior identificou ausência de um gate geral consistente de consentimento para telemetria/personalização. |
| Qualidade, acessibilidade e validação real | 6/10 | Existem testes de contrato, build e E2E local em mobile/desktop; cobertura visual/funcional de ponta a ponta e homologação comercial real ainda não estão demonstradas de forma integral. |
| **Total** | **75/120 = 62,5%** | **37,5% de maturidade estimada ainda por fechar.** |

### Pendências prioritárias para transformar em Sprints

1. **Compra e pré-checkout (prioridade máxima):** auditar e2e os caminhos direto/parceiro, convidado/autenticado, Google/e-mail, retorno ambíguo/múltiplas tentativas, checkout indisponível, URL rejeitada, falha de telemetria e repetição de clique. Melhorar a clareza de fornecedor, preço, condições e próximos passos. Não criar pedido/pagamento fictício nem presumir API/webhook do Kairos.
2. **Pós-compra e conciliação:** definir fluxo operacional verificável para evidência externa e conciliação autorizada; deixar estados e limites claros ao consumidor. Não transformar declaração ou retorno em venda confirmada.
3. **Privacidade e personalização:** fechar a auditoria de consentimento por finalidade, telemetria, perfil de interesse, notificações e prova social; implementar gates coerentes somente após validar os contratos e a base existente.
4. **Suporte:** concluir #489 com CI e revisão, integrar à branch da Sprint após aprovação e depois melhorar contexto seguro, recuperação de falha, histórico e acessibilidade no mesmo bubble.
5. **Visual premium e UX:** auditar home/feed/busca/cards/ficha em viewport mobile e desktop, corrigindo inconsistências reais, acessibilidade, estados vazios/loading/erro e desempenho sem criar outro design system.
6. **E2E consumidor final:** criar/expandir cenários dedicados do consumidor com fixtures descartáveis, evidência de persistência e regressões negativas. Separar claramente o que foi validado localmente do que depende de homologação externa.
7. **Dependências de produção:** manter o Share Studio bloqueado até reconciliação própria das tabelas ausentes `share_templates`, `share_card_config` e `share_history`; não usar essa pendência como justificativa para alterações improvisadas nesta Sprint.

### Como interpretar o 61%

- **62,5% (aproximadamente 63%)** é a estimativa atual de maturidade do conjunto de domínios auditados na main, com base na leitura de código e nos registros de integração disponíveis.
- **37,5% (aproximadamente 37%)** é a parcela estimada de evolução que falta para uma experiência consumer-first mais completa, não uma contagem literal de tarefas nem promessa de que 39% de código falta.
- Uma área só sobe de nota quando a implementação e os testes correspondentes forem verificados no mesmo HEAD. PR Draft, código em branch filha, documentação ou check isolado não contam como entrega integrada.
- A nota deve ser recalculada após cada PR filha incorporada à Sprint e novamente após o merge final da Sprint à main.
