# Sprint — Evolução Premium do Consumidor Final (2026-12-23)

**Status atualizado em 23/12/2026:** consolidação central validada por CI no HEAD `cbb95c1c030d758153673958f15a5d0b500ab3d8`; 9/12 PRs filhas mescladas na branch da Sprint, 3 abertas com conteúdo reconciliado seletivamente; #488 permanece Draft enquanto faltam homologação visual/funcional manual, testes complementares de RPC sob roles reais e revisão independente.  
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

### Como interpretar os 62,5%

- **62,5% (aproximadamente 63%)** é a estimativa atual de maturidade do conjunto de domínios auditados na main, com base na leitura de código e nos registros de integração disponíveis.
- **37,5% (aproximadamente 37%)** é a parcela estimada de evolução que falta para uma experiência consumer-first mais completa, não uma contagem literal de tarefas nem promessa de que 37,5% de código falta.
- Uma área só sobe de nota quando a implementação e os testes correspondentes forem verificados no mesmo HEAD. PR Draft, código em branch filha, documentação ou check isolado não contam como entrega integrada.
- A nota deve ser recalculada após cada PR filha incorporada à Sprint e novamente após o merge final da Sprint à main.


## Backlog ampliado — caminho dos 62,5% aos 100%

Este backlog transforma os domínios abaixo da nota máxima em critérios verificáveis de aceite. É um mapa de evolução: itens serão confirmados por auditoria de código antes de implementação, e não autorizam criar funcionalidades duplicadas ou prometer capacidades de terceiros.

### Pacote A — Compra, pré-checkout e continuidade (meta do domínio: 10/10)

- Apresentar resumo consistente do produto/oferta, fornecedor, preço cadastrado, variações/condições disponíveis e destino externo antes do CTA; ocultar campos não fornecidos em vez de inventar informação.
- Padronizar estados de CTA: pronto, validando, redirecionando, indisponível, erro recuperável e tentativa já em andamento.
- Garantir proteção contra clique duplo, retorno repetido, URL alterada e tentativa expirada; revalidar no servidor no momento adequado.
- Preservar contexto e destino depois de login/cadastro, incluindo retorno seguro e tratamento de sessão expirada, sem aceitar URLs arbitrárias.
- Cobrir matriz de cenários: convidado/autenticado; e-mail/Google; produto direto/parceiro elegível; parceiro sem atribuição; checkout inválido/indisponível; rede lenta; falha de persistência/telemetria; retorno sem tentativa, com uma tentativa e com múltiplas tentativas.
- Tornar sugestões complementares úteis e transparentes, respeitando catálogo de origem, elegibilidade e disponibilidade real.
- Melhorar acessibilidade, teclado, leitores de tela, foco, feedback e layout em telas pequenas.
- Critério 10/10: fluxo E2E completo em desktop e mobile, testes negativos, nenhuma perda de atribuição e nenhuma conversão de evento de navegador em prova de pedido/pagamento.

### Pacote B — Pós-compra e acompanhamento (meta do domínio: 10/10, condicionado a evidência externa)

- Descrever estados com linguagem inequívoca: declaração enviada, aguardando verificação, evidência recebida, confirmada por fonte autorizada, cancelada/contestada quando houver fonte para isso.
- Separar visualmente declaração do consumidor, visita/retorno, pedido comercial, evidência de pagamento e liquidação.
- Definir procedimento auditável de conciliação com evidência externa importada por pessoa autorizada, com origem, data, identificador de referência permitido e trilha de auditoria; evitar duplicação e permitir correção/reconciliação.
- Exibir ao consumidor somente estados autorizados e explicação do próximo passo; não mostrar comissão, dados de outros clientes ou informação financeira interna.
- Se o Kairos não fornecer API/webhook verificável, manter a dependência explicitamente manual; não fabricar confirmação automática.
- Critério 10/10: estados coerentes e testados ponta a ponta, trilha de auditoria e fonte de verdade identificada. A nota de automação fica limitada pelo que o fornecedor realmente oferece.

### Pacote C — Privacidade, consentimento e transparência (meta do domínio: 10/10)

- Inventariar todos os usos de dados no consumidor: conta, preferências, personalização, telemetria, notificações, prova social, histórico, indicação e suporte.
- Mapear finalidade, base/justificativa aplicável, dados coletados, retenção, compartilhamentos, opt-in/opt-out e impacto de recusa.
- Reutilizar preferências e controles existentes; criar um gate único e coerente apenas se a auditoria confirmar que não existe solução equivalente.
- Permitir revisar e alterar escolhas, respeitar revogação nas rotinas futuras e não bloquear funções essenciais sem necessidade.
- Minimizar dados em URL, analytics, logs, WhatsApp e handoff de suporte; nunca transportar dados sensíveis ou tokens em contexto compartilhado.
- Garantir que personalização e prova social não exponham inferências sensíveis ou dados de outros consumidores.
- Critério 10/10: inventário completo, testes de consentimento/revogação, minimização, retenção e controles documentados.

### Pacote D — Suporte e comunicação (meta do domínio: 10/10)

- Concluir #489: persistência do handoff antes de abrir WhatsApp, erro visível e retry seguro; só considerar entregue depois de review e integração na branch da Sprint.
- Adicionar contexto mínimo e sanitizado de página/produto, sem PII, sessão, token, endereço ou dados de pagamento.
- Melhorar estados de envio, persistência, erro, retomada e confirmação; não perder conversa em mudança de rota ou retorno do app quando tecnicamente possível.
- Melhorar teclado, foco, leitor de tela, tamanho de toque, posicionamento em mobile e comportamento de abertura/fechamento.
- Tornar FAQ/IA transparente sobre limites; oferecer encaminhamento humano/canal externo sem prometer SLA inexistente.
- Auditar segurança da base de conhecimento, permissões administrativas e separação entre conteúdo público e interno.
- Critério 10/10: testes de falha/retry, acessibilidade e fluxo mobile/desktop sem canal duplicado.

### Pacote E — Visual premium e experiência consistente (meta dos domínios visuais: 10/10)

- Fazer auditoria visual comparativa da home, feed, busca, categorias, card, ficha, Stories/Video Commerce, favoritos, histórico, perfil, pré-checkout e suporte.
- Definir uma matriz de componentes/tokens existentes: cores, tipografia, raios, sombras, espaçamento, ícones, botões, badges e estados. Corrigir divergências usando a base atual.
- Melhorar hierarquia editorial: primeiro o que ajuda decidir; reduzir ruído, excesso de caixas, informação repetida e CTAs concorrentes.
- Aprimorar cards com imagem responsiva, proporção consistente, fallback, carregamento progressivo, nome/preço legíveis e informação de disponibilidade somente quando real.
- Aprimorar ficha: galeria, conteúdo, especificações disponíveis, fornecedor, perguntas frequentes pertinentes, recomendações e CTA persistente sem encobrir conteúdo.
- Melhorar busca: filtros ativos compreensíveis, limpar filtros, estados sem resultado, sugestões de consulta e preservação da pesquisa ao voltar da ficha.
- Melhorar feed/vídeos: controles acessíveis, pausa, som, carregamento eficiente, associação inequívoca com produto e fallback sem vídeo.
- Projetar estados vazios, skeletons, erro, offline/rede lenta e conteúdo indisponível como parte da experiência, não como telas improvisadas.
- Revisar breakpoints reais, orientação, safe areas, teclado virtual e alvos de toque; garantir desktop sem esticar conteúdo.
- Respeitar reduced motion, contraste, zoom, foco visível e navegação por teclado; animações sutis e acionadas por interação, sem movimento decorativo contínuo.
- Critério 10/10: revisão visual em viewports definidos, testes de acessibilidade automatizados e manuais, performance sem regressões e consistência entre jornadas.

### Pacote F — Descoberta, catálogo e decisão (meta dos domínios: 10/10)

- Verificar relevância, ordenação, paginação, filtros, pesquisa vazia e tolerância a erros de digitação sem inventar ranking ou dados.
- Deixar explícita a origem do item (Marketplace ou RUBI Store) e preservar as regras e identificadores de cada catálogo.
- Cobrir produto removido, inativo, sem imagem, sem preço disponível, fornecedor indisponível e link de checkout inválido.
- Garantir que favoritos e histórico sobrevivam a refresh/login/logout conforme as regras atuais, sem duplicar itens e sem ressuscitar produtos indisponíveis.
- Melhorar transição feed → produto → pré-checkout → retorno, mantendo contexto e evitando navegação quebrada.
- Critério 10/10: jornadas de descoberta verificadas com dados representativos e testes de persistência, catálogo misto e estados extremos.

### Pacote G — Perfil, preferências e personalização (meta do domínio: 10/10)

- Unificar a apresentação de preferências, notificações, favoritos, histórico e indicações sem duplicar fonte de verdade.
- Explicar por que uma recomendação aparece quando houver sinal disponível e permitido; oferecer controle para reduzir/desativar personalização.
- Garantir que gamificação não interfira em preço, ordem comercial, elegibilidade ou decisão de compra.
- Melhorar edição de perfil, estados de sessão, recuperação de conta e feedback de salvamento, conforme os fluxos já suportados.
- Auditar notificações: preferências, frequência, deduplicação, deep links seguros, estado lido/não lido e opt-out.
- Critério 10/10: preferências persistentes, reversíveis e respeitadas em todas as superfícies, com testes de sessão e consentimento.

### Pacote H — Cadastro, autenticação e onboarding (meta do domínio: 10/10)

- Testar criação de conta, login, logout, confirmação de e-mail, OAuth Google, retorno ao destino, sessão expirada e tentativas interrompidas.
- Eliminar telas mortas, loops de redirecionamento, perda de contexto e duplicação de cadastro.
- Melhorar mensagens de erro e recuperação sem revelar se um e-mail existe quando isso criar risco de enumeração.
- Garantir que o perfil consumidor final seja atribuído corretamente e não conceda privilégios de lojista, parceiro ou Owner.
- Critério 10/10: matriz E2E do consumidor concluída em mobile/desktop, controles de autorização e retorno seguro.

### Pacote I — Qualidade, acessibilidade, performance e observabilidade (meta do domínio: 10/10)

- Criar uma matriz E2E dedicada ao consumidor final, separada dos critérios de lojista, parceiro e Shadow Master.
- Cobrir caminhos felizes e negativos, persistência após reload, concorrência, rede lenta, erros de backend e recuperação.
- Medir Core Web Vitals/performance nas rotas mais usadas; otimizar imagens, divisão de código, carregamento de vídeo e consultas somente com evidência de gargalo.
- Auditar acessibilidade com teclado, leitor de tela, contraste, foco, zoom e reduced motion.
- Padronizar logs e eventos com nomes existentes, sem duplicar eventos ou registrar PII; separar eventos de UX de eventos comerciais.
- Produzir evidência por SHA: testes, screenshots de viewport quando disponíveis, logs, riscos e pendências.
- Critério 10/10: gates verdes no mesmo SHA, cobertura E2E de jornadas críticas e nenhuma regressão de segurança, acessibilidade ou performance.

### Pacote J — Dependências e limites de terceiros (critério transversal)

- Manter checkout Kairos como externo enquanto não houver documentação/API/webhook formal e testável.
- Não marcar venda como confirmada por retorno, UTM, clique, declaração ou visita.
- Manter Share Studio e qualquer integração dependente de schema/serviço ausente bloqueados até auditoria própria.
- Documentar claramente o que o RUBI controla, o que é evidência do consumidor e o que depende de fornecedor/Owner.
- Critério 10/10: nenhuma tela promete uma capacidade que a integração atual não entrega; cada dependência tem responsável, evidência e fallback seguro.

## Organização ampliada das PRs filhas da Sprint

A Sprint pode crescer em mais PRs filhas, mantendo cada uma pequena, auditável e sem sobreposição:

- **PR-A1 — Suporte handoff confiável:** já existe como #489; concluir gates/review antes de integrar à branch da Sprint.
- **PR-A2 — Pré-checkout e estados de jornada:** auditoria profunda e melhorias de CTA, estados, contexto, retorno e acessibilidade.
- **PR-A3 — Matriz E2E da compra do consumidor:** cenários diretos/parceiro, convidado/autenticado, erros e retorno ambíguo.
- **PR-B1 — Auditoria visual e consistência de design:** inventário de superfícies/tokens e correções demonstradas.
- **PR-B2 — Descoberta, busca e ficha premium:** melhorias de UX e estados de conteúdo.
- **PR-B3 — Feed e Video Commerce:** continuidade, acessibilidade, performance e fallback.
- **PR-C1 — Suporte contextual e acessível:** evolução do bubble existente depois da #489.
- **PR-D1 — Privacidade e preferências:** inventário e controles por finalidade, condicionado à auditoria dos mecanismos atuais.
- **PR-D2 — Pós-compra e conciliação:** clareza de estados e trilha auditável, sem simular confirmação automática.
- **PR-E1 — Perfil, favoritos, histórico e notificações:** consistência, persistência e preferências.
- **PR-Q1 — Qualidade transversal:** acessibilidade, performance, regressões e evidências por SHA.

As PRs acima são pacotes de trabalho propostos, não PRs já criadas nem funcionalidades implementadas. Antes de abrir cada uma, conferir sobreposição e dependências com as demais. Cada PR filha deve apontar para a branch de integração desta Sprint; somente a PR final #488 aponta para `main`.

## Critérios para declarar 100%

A nota de 100% só será concedida quando todos os domínios alcançarem o critério de aceite documentado, os cenários críticos forem validados em mobile e desktop, os gates passarem no mesmo SHA, e as dependências externas estiverem resolvidas ou explicitamente classificadas como fora do controle do RUBI sem promessas falsas. Uma capacidade bloqueada por terceiro não será mascarada como concluída: será registrada como dependência externa com evidência e limite de responsabilidade.


## Auditoria técnica inicial — suporte e pré-checkout (23/12/2026)

Esta seção registra leitura direta dos arquivos da `main` e do estado atual da PR #489. Não representa homologação de produção.

### PR-A1 — #489: handoff de suporte

- Estado atual consultado: aberta, Draft; head `b617f7de1d7af0aa653c2f24231e0d2dd1242a0b`; três workflows consultados concluídos com sucesso: E2E autenticado de quatro perfis, Hub V1 integration QA e Consumer Demo Homologation.
- Reviews formais e threads inline: nenhuma encontrada na consulta.
- O GitHub retornou `mergeable: true` na consulta mais recente. A comparação entre branches mostrou divergência de histórico (3 commits à frente e 3 atrás); isso não é, por si só, prova de conflito, mas requer rechecagem do estado antes de integrar.
- A alteração espera a persistência antes do redirecionamento, propaga erros de gravação, bloqueia clique repetido e mostra feedback.
- **Lacuna encontrada antes de aprovar:** `persistConversation` retorna silenciosamente quando não existe usuário autenticado. Nesse caso, `handleWhatsApp` continua para o WhatsApp sem persistir a conversa. O teste novo cobre ordem de gravação, erro e repetição, mas não cobre o cenário anônimo. O texto/escopo da PR precisa distinguir persistência autenticada de handoff anônimo, ou a implementação precisa tratar explicitamente esse caso sem bloquear indevidamente o atendimento humano.
- Decisão: manter Draft; adicionar teste e comportamento explícito para sessão anônima; solicitar revisão independente; só então integrar à branch da Sprint.

### PR-A2 — pré-checkout: achados verificados na main

Arquivos lidos: `RubiPreCheckout.tsx`, `rubi-precheckout.functions.ts`, `rubi-checkout-validation.ts`, testes de validação e contrato de observabilidade.

**Já existe e deve ser reutilizado:**
- validação server-side de produto ativo, fornecedor ativo, checkout verificado, preço positivo e URL HTTPS no host aprovado;
- revalidação imediatamente antes do redirecionamento;
- estado de carregamento, indisponibilidade, erro e tentativa de nova verificação;
- prevenção de clique repetido durante o redirecionamento;
- registro de intenção e telemetria com falhas não bloqueantes;
- histórico local limitado de tentativas, observação de retorno apenas quando a correlação é inequívoca e declaração autenticada separada de pagamento;
- catálogo relacionado restrito a produtos HUB publicados e elegíveis.

**Lacunas/decisões para implementação:**
1. A falha de `rubi_record_checkout_intent` é absorvida para preservar a navegação. Nessa condição, o RUBI cria um ID local, marca `serverIntentRecorded: false` e não oferece declaração vinculada ao retorno. Falta feedback/estado claro para o consumidor de que o checkout abriu, mas o acompanhamento dessa tentativa não pôde ser registrado.
2. O resumo mostra nome, descrição e preço do produto, mas o tipo público e a consulta atual não apresentam um nome legível do fornecedor. Avaliar exposição segura do nome comercial do fornecedor, sem revelar custo ou campos internos.
3. A prontidão do checkout de parceiro permanece deliberadamente fechada até existir link oficial e atribuição verificável. Não substituir pelo link direto nem anunciar compra de parceiro como disponível.
4. Os testes atuais cobrem contratos de validação e observabilidade, mas não demonstram por si só a matriz E2E completa de convidado/autenticado, falhas de rede/persistência, retorno com múltiplas tentativas e viewports reais.
5. A UI diferencia indisponibilidade e erro de consulta, mas ainda precisa revisão visual/acessível dos estados em mobile/desktop e da continuidade após sessão expirada.

**Limites preservados:** retorno do navegador, UTM, clique, declaração e evento de analytics não são prova de pedido, pagamento ou liquidação. Nenhuma migration, alteração de RLS/grants, criação de tabela de pedido/carrinho ou integração presumida com Kairos está autorizada nesta etapa.

### Efeito sobre a nota de maturidade

A nota global permanece **62,5% estimados** até que existam correções implementadas e validadas. Esta auditoria torna mais precisos os critérios dos pacotes A e D, mas não aumenta a nota: análise e documentação não contam como entrega funcional integrada.


## Execução após auditoria — PR-A2 aberta

- **PR #490 — Sprint PR-A2 — Transparência no acompanhamento do pré-checkout**
- URL: https://github.com/Lucaseagles/blank-canvas-project/pull/490
- Branch filha: `sprint/consumer-precheckout-observability`
- Base: `sprint/consumer-premium-evolution-20261223` (PR final #488)
- Head consultado: `a1c036bfb7c552ee227e3f40798065f18508ffc2`
- Estado: aberta, Draft; GitHub retornou `mergeable: true` na consulta mais recente.
- Escopo: feedback explícito quando a tentativa não é persistida no servidor, mantendo o checkout externo válido; teste de contrato incluído no comando existente de observabilidade.
- CI: ainda sem workflow associado ao HEAD nas consultas `pull_request` e `push`; portanto, **não validada por CI** e não elegível para integração neste momento.
- Não altera migrations, RLS, grants, tabelas, pagamentos ou integrações externas.

A PR #490 é uma entrega funcional pequena e delimitada, não fecha o pacote inteiro de pré-checkout. A matriz E2E ampla, a apresentação do fornecedor e a revisão visual/acessível permanecem pendentes.


## Atualização de execução — reforço E2E e handoff anônimo (23/12/2026)

### PR-A1 / #489 — complemento funcional
- Head atual: `b1d2fba72252929637eabe28bb1a2e3b749f7fa8`.
- A auditoria encontrou que a persistência retorna sem erro quando não há usuário autenticado. O handoff agora recebe um resultado explícito: para visitante anônimo, o WhatsApp ainda pode ser aberto, mas a mensagem informa que o histórico não foi salvo no RUBI; para conta autenticada, o encaminhamento só sai depois da gravação confirmada.
- O insert sem ID retornado agora é tratado como falha, em vez de parecer persistência bem-sucedida.
- Teste de contrato adicional cobre o caso anônimo.
- Os três workflows foram iniciados novamente para o HEAD atualizado; ainda não há conclusão registrada nesta consulta.
- Reviews formais/threads continuam ausentes. Manter Draft até CI e revisão independente.

### PR-A2 / #490 — complemento E2E
- Head atual: `06b32b300d051151dc02a9b7db0479940b88e96d`.
- Além do feedback acessível quando a RPC de intenção falha, o E2E Playwright do consumidor agora simula a falha apenas no endpoint local `rubi_record_checkout_intent`, preserva a prontidão do fornecedor, exige a mensagem de transparência e verifica que o navegador ainda solicita o redirecionamento HTTPS aprovado.
- O teste intercepta e satisfaz localmente a navegação externa; não contata checkout real nem cria pedido/pagamento.
- Três workflows foram enfileirados/iniciados para este HEAD; aguardar conclusão antes de considerar a PR validada.
- PR segue Draft e sem review formal independente.

### Evidência e limites
- As duas PRs continuam filhas da Sprint #488; a divergência de histórico em relação à branch-base é documentada, mas o GitHub retornou mergeability positiva nas consultas mais recentes. Revalidar imediatamente antes de qualquer merge.
- Nenhuma das duas PRs está integrada à branch da Sprint ou à `main`.
- A nota de maturidade permanece **62,5% estimados** até a implementação ser revisada, aprovada e incorporada à branch da Sprint. Nenhum aumento de nota por documentação ou por CI isolado.


### PR-B2 — clareza e acessibilidade dos cards

- **PR #491:** https://github.com/Lucaseagles/blank-canvas-project/pull/491
- Branch filha `sprint/consumer-product-card-a11y`, baseada na branch de integração da Sprint; compare: 3 commits à frente, 0 atrás no momento da criação.
- Head registrado: `d237ad7916d13474499581b862a6a45081688a1a`.
- Alterações: nome acessível/estado pressionado no botão de favoritos; fallback de imagem em português; remoção da pontuação técnica interna da interface pública sem remover a prop nem alterar o ranking.
- Teste incluído no comando existente `test:rubi-flagship`, para que o gate Hub V1 execute o novo contrato junto aos testes da vitrine.
- CI observado: Hub V1 QA enfileirado; Consumer Demo Homologation em execução; E2E autenticado pendente. Nenhum resultado final nesta atualização.
- PR Draft, sem revisão formal independente; não integrada.

**Status consolidado das PRs filhas:** #489, #490 e #491 estão abertas e Draft. O GitHub retornou `mergeable: true` na última consulta de cada uma, mas as branches continuam divergentes por commits de documentação da Sprint em alguns casos. Nenhuma será incorporada até concluir CI no HEAD exato e revisão independente. A nota de maturidade permanece 62,5%.


## Revisão de gates — estado ao final desta execução

- **#489:** os três workflows passaram no HEAD `b1d2fba72252929637eabe28bb1a2e3b749f7fa8`; PR foi convertida de Draft para Ready for review. Ainda sem review independente/APPROVED e sem merge na branch Sprint.
- **#490:** Hub V1 e Consumer Demo Homologation passaram no HEAD `06b32b300d051151dc02a9b7db0479940b88e96d`; Local Authenticated E2E continua pendente. Mantida Draft.
- **#491:** Hub V1 e Consumer Demo Homologation em execução/enfileirados na última consulta; Local Authenticated E2E pendente. Mantida Draft.
- **#488:** segue Draft, branch Sprint 8 commits à frente e 0 atrás da `main` na comparação consultada; contém apenas o documento de planejamento. Nenhuma feature filha foi integrada ainda.
- **Privacidade D1 — auditoria inicial:** os mecanismos existentes são específicos e não equivalentes: opt-out de prova social (#420), avisos locais, opt-in WhatsApp, categorias explicitamente escolhidas, preferências de push/reengajamento e RLS de analytics. O writer canônico `trackEvent` ainda cria IDs anônimos/de sessão e tenta inserir eventos sem consultar uma preferência geral; `updateInterestScore` registra sinais e pode conceder pontos de vídeo sem gate geral de finalidade. A documentação de inventário já classifica consentimento geral, retenção, exportação e exclusão seletiva como pendências/decisões separadas.
- **Decisão:** não introduzir um booleano geral nem migration antes de classificar eventos operacionais vs. opcionais e definir default/consentimento com Owner. Próxima tarefa D1 é consolidar inventário por finalidade e fluxo de revogação; nenhuma nova tabela ou alteração remota nesta fase.

A maturidade estimada segue em **62,5%**. PR em Ready for review, workflow verde isolado ou auditoria documental não aumenta a nota até revisão/integração e aceite do domínio.


## Retificação de estado — conferência em 23/12/2026

Esta retificação prevalece sobre snapshots históricos de CI/status acima, que foram registrados durante a execução e ficaram desatualizados. O histórico foi preservado para rastreabilidade.

| PR | HEAD conferido | Workflows no HEAD | Estado da PR |
|---|---|---|---|
| #489 | `3f2c4736f1b3abb97fa20739a9c4d4a300840428` | Consumer Demo Homologation, Hub V1 Integration QA e E2E Four Profiles: sucesso | Ready for Review; sem review humano |
| #490 | `f7536254351b8a66cf8509c6915c598a33ea332e` | Os três workflows: sucesso | Ready for Review; sem review humano |
| #491 | `78d982d9ed51a7fdce095706e1c9418544689a0f` | Os três workflows: sucesso | Ready for Review; sem review humano |
| #495 | `977dd1640eaaa7c8f5120c9ea858091f63f7d823` | Hub V1 Integration QA e E2E Four Profiles: sucesso; Consumer Demo Homologation não consta na execução consultada | Draft; investigar cobertura antes de promover |
| #500 | `a5551b9adb8caada89a0291e31f3603a6f93531e` | Os três workflows: sucesso | Ready for Review; sem review humano |

As PRs #489–#500 permanecem filhas da branch de integração e nenhuma está incorporada nela. A #488 continua Draft para `main`. Nenhum review independente foi encontrado nas 12 PRs filhas. `mergeable: true` não equivale a aprovação nem a integração.

**Escopo e limite:** os workflows foram consultados por SHA exato. Checks verdes isolados não substituem revisão humana, validação integrada do conjunto nem aceite funcional. A maturidade permanece em **62,5% estimados**; sem migrations, DDL ou alterações de dados em produção nesta Sprint.


## Atualização operacional — 23/12/2026, HEAD validado

- PR central #488: aberta, Draft, base `main`, branch `sprint/consumer-premium-evolution-20261223`, HEAD `cbb95c1c030d758153673958f15a5d0b500ab3d8`; não mesclada.
- PRs filhas: #489, #490, #491, #492, #493, #494, #496, #497 e #499 fechadas/mescladas na branch central. #495, #498 e #500 permanecem abertas e não mergeable; conteúdos úteis foram reconciliados seletivamente na central, sem alterar o estado das originais.
- Quatro workflows no mesmo HEAD concluíram com sucesso: Consumer Demo Homologation, Hub V1 integration QA, Sprint 33 QA e RUBI Local Authenticated E2E.
- Evidência E2E sanitizada: 8 esperados, 8 passados, 0 inesperados, 0 ignorados, 0 flaky. O gate dedicado priorizou o consumidor final em mobile/desktop e adiou os demais perfis.
- Catálogo local: 144 tabelas, 0 RLS desabilitada, 0 políticas de escrita irrestrita para PUBLIC; 56 tabelas com RLS ativa sem políticas (fail-closed por linha); 62 funções SECURITY DEFINER, apenas duas com EXECUTE concedido a roles browser, ambas autenticadas e com guardas/grants documentados.
- Limites ainda abertos: homologação visual manual em breakpoints, E2E abrangente de superfícies/estados, testes reais de RPC anon/authenticated permitidas/negadas e revisão independente. O catálogo é de Supabase local descartável, não de produção.
- Nenhuma migration remota, alteração de dados de produção ou merge para `main` foi executado nesta etapa.


## Continuação da auditoria consumer-first — suporte e integridade de conversa

Em revisão adicional de superfícies públicas, foi encontrada uma corrida na gravação do histórico de suporte autenticado: mensagens e handoff podiam disparar persistências concorrentes antes de o estado React receber o ID da conversa. A branch agora serializa as gravações e mantém o ID criado em referência síncrona, para que o primeiro insert seja seguido de updates na mesma conversa. Foi acrescentado teste de contrato em `src/lib/support-whatsapp-handoff.test.mjs`. O teste ainda não foi executado no HEAD atual.

Escopo preservado: nenhuma alteração de regra de negócio, canal externo, autenticação, RLS, grants ou produção. O handoff para WhatsApp continua condicionado à persistência quando há usuário autenticado; o caso anônimo continua explicitando que o histórico não foi salvo. A experiência de lojistas, comerciantes e parceiros permanece fora desta etapa.


### Complemento do suporte — atalhos de FAQ para o consumidor

A bolha global agora apresenta até quatro perguntas frequentes configuradas/ativas como atalhos na primeira tela da conversa. Os atalhos usam a mesma rotina de envio e a mesma camada de resposta já existente; não criam um segundo FAQ, não expõem dados internos e não alteram a fonte administrativa. Botões têm nome visível, área mínima de toque e foco visível. Teste de contrato adicionado ao arquivo `support-whatsapp-handoff.test.mjs`; execução ainda pendente no HEAD atual.
