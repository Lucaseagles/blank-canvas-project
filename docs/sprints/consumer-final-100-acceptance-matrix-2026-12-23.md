# RUBI Eagles — Critérios de conclusão 100% do Consumidor Final

Data: 2026-12-23  
Branch de integração: `sprint/consumer-premium-evolution-20261223`  
Escopo exclusivo: experiência pública do consumidor final e controles administrativos que governam essa experiência.

## 1. Definição de 100%

A área do consumidor final só poderá ser declarada 100% concluída quando **todas as superfícies públicas incluídas no escopo** estiverem:

1. funcionalmente completas nos fluxos principais e nos estados de carregamento, vazio, erro, indisponibilidade e retorno;
2. consistentes visualmente em mobile, tablet e desktop;
3. acessíveis por teclado e leitor de tela, com contraste e redução de movimento;
4. alimentadas por fontes canônicas, sem duplicar catálogos, componentes, eventos, regras ou motores;
5. administráveis pelo Owner dentro dos limites de conteúdo e apresentação seguros;
6. observáveis por métricas com origem e significado explícitos;
7. cobertas por testes específicos e E2E integrados no mesmo SHA;
8. protegidas por autorização server-side, RLS/grants e auditoria nas operações administrativas;
9. sem afirmações comerciais ou financeiras que não tenham evidência;
10. integradas à branch central da Sprint e, depois, à main somente mediante autorização explícita.

**Não é 100%**: ter uma rota, um card, um editor parcial, um workflow verde isolado, uma PR aberta, um documento ou uma prévia estática. A pontuação de maturidade não sobe por documentação, branch ou PR ainda não integrada.

## 2. Fronteira do escopo

### Incluído agora
- Consumidor anônimo e autenticado.
- Descoberta, navegação, busca, conteúdo, favoritos, histórico, alertas e perfil.
- Marketplace e RUBI Store como catálogos distintos, com jornadas explicitamente tipadas.
- Vídeos e Stories nos contratos realmente suportados.
- Pré-checkout e retorno do consumidor, mantendo o checkout externo identificado como externo.
- Painel Owner/Shadow Master que administra apenas os elementos públicos do consumidor e as configurações que governam esses elementos.
- Inteligência de apoio à decisão administrativa, baseada em fontes existentes e evidências.

### Fora desta Sprint
- Portal e operações de comerciantes/lojistas.
- Logística e suprimentos B2B.
- Portal, aquisição, árvore, grants e finanças de parceiros.
- Administração de permissões comerciais desses perfis, salvo preservar os guards existentes.
- Integrações externas ou APIs que não estejam documentadas e comprovadas.

Esses domínios continuam preservados e não devem ser removidos ou misturados ao painel do consumidor.

## 3. Matriz de cobertura por superfície pública

| Superfície | Contrato funcional a provar | Controle administrativo esperado | Assistência algorítmica | Evidência para 100% |
|---|---|---|---|---|
| Casca global / Navbar / Footer / BottomNav | Navegação, sessão, menus, safe areas, links e suporte | Identidade, itens visíveis permitidos, tema e conteúdo institucional | Detectar links quebrados e inconsistência visual | E2E de navegação em todos os breakpoints e sessão anônima/autenticada |
| Home | Hero, banners, categorias, ofertas, módulos, estados e links | Composição, ordem, visibilidade, conteúdo, mídia e janela de publicação | Sugerir ordem/conteúdo com base em sinais observados, nunca publicar | Preview de página inteira, testes de composição e links |
| Feed | Relevância, interesses, mix, anti-repetição, paginação e estados | Conteúdo editorial e parâmetros do algoritmo já permitidos | Explicar sinais, mix, cobertura e repetição; apontar dados insuficientes | Testes de ranking, consentimento, anti-repetição e feed real |
| Vídeos | Player, reprodução, controles, associação tipada e CTA | Conteúdo, capa, aprovação/direitos e associação permitida | Identificar conteúdo sem associação, baixa qualidade técnica ou falta de dados | E2E de reprodução, origem e destino correto do produto |
| Categorias | Taxonomia, filtros, contagens, busca e fallback | Nome, imagem, ícone, cor, ordem e publicação | Sugerir categoria/ordem com evidência; aprovação Owner | Testes de filtro, ordenação, acessibilidade e RPC auditada |
| Ofertas / Em alta | Preço, elegibilidade, ordenação, disponibilidade e origem | Destaques e apresentação, sem editar fatos comerciais sem fonte | Detectar preço ausente/desatualizado e sinais inconsistentes | Contratos de preço, elegibilidade e fonte |
| Busca | Consulta, filtros, resultados, paginação e vazio | Textos auxiliares, conteúdo editorial e configuração permitida | Sugerir sinônimos/termos a partir de consultas agregadas e permitidas | Testes de relevância, filtros, estados e privacidade |
| Favoritos | Adicionar/remover, sincronização, sessão e vazio | Textos e apresentação, não dados privados individuais | Sinais agregados, sem expor lista pessoal ao Owner | E2E anônimo/autenticado e isolamento por usuário |
| Histórico | Registro, consulta, limite, limpeza e privacidade | Apenas textos e estados informativos | Diagnóstico agregado permitido, sem revelar histórico individual | Testes de isolamento, consentimento e exclusão |
| Alertas | Criar, editar, pausar, excluir e notificar | Conteúdo visual e parâmetros de apresentação permitidos | Detectar falha de entrega ou alertas sem condição válida | E2E de ciclo de vida, notificações e preferências |
| Perfil | Dados, preferências, segurança e configurações | Conteúdo institucional e apresentação, nunca dados pessoais do consumidor | Insights agregados e consentidos | E2E de autorização, edição própria e privacidade |
| RUBI Store | Catálogo HUB, coleções, filtros, busca e seções | Seções, ordem, mídia, conteúdo e agenda; reaproveitar editor existente | Candidatos de coleção e sinais de qualidade com origem explícita | E2E de catálogo HUB e ausência de mistura com Marketplace |
| RUBI Stories | Conteúdo, reprodução, aprovação, direitos, produto e preço | Capa, título, publicação e vínculos já autorizados | Sugerir destaque; não aprovar direitos ou conteúdo automaticamente | Testes de aprovação, direitos, CTA e vínculo canônico |
| Catálogo Marketplace | Busca, filtros, paginação, origem e estados de `products` | Conteúdo de apoio e configuração permitida, sem misturar a RUBI Store | Detectar lacunas de dados e filtros sem resultado | E2E do catálogo Marketplace e isolamento de `products` |
| Detalhe de produto Marketplace | Slug, preço, disponibilidade, mídia, avaliações e CTA de `products` | Conteúdo editorial e apresentação dentro da fonte canônica Marketplace | Detectar dados ausentes/antigos e explicar recomendação | E2E de `/product/$slug`, origem e contrato de preço |
| Detalhe de produto RUBI Store | ID, conteúdo, preço cadastrado, mídia e CTA de `hub_products` | Conteúdo editorial e apresentação dentro da fonte canônica RUBI Store | Detectar dados ausentes/antigos sem consultar Marketplace como fonte | E2E de `/hub-product/$productId` e isolamento de `hub_products` |
| Pré-checkout / retorno | `RubiPreCheckout` em `/r/$code` (indicação) e `/hub-product/$productId` (Store); revalidação, destino, estados, login e marcador de retorno na mesma página | Textos e conteúdo permitido, sem controlar checkout externo | Diagnosticar saída/retorno observados sem declarar compra | E2E de URL segura, intenção, retorno same-browser, tentativas ambíguas e status desconhecido; sem presumir rota `/checkout/return` |
| Suporte / FAQ | `SupportFloatingBubble` global montada em `src/routes/__root.tsx`; conversa, FAQ, handoff e estados de erro (sem rota pública `/support` comprovada) | Base de conhecimento e comunicação dentro dos contratos existentes | Ajudar a identificar perguntas sem resposta e lacunas de conteúdo | E2E da bolha global, persistência, handoff, acesso e estados de erro |

## 4. Matriz de administração do Shadow Master

O Owner deve ter um painel unificado para descobrir e abrir o editor oficial de cada superfície. Não é necessário concentrar todos os formulários em uma tela; é obrigatório haver navegação clara, cobertura rastreável e ausência de controles órfãos.

| Capacidade administrativa | Requisito de conclusão |
|---|---|
| Inventário de superfícies | Mapa de todas as rotas, módulos, estados e responsáveis técnicos |
| Editor de conteúdo | Títulos, descrições, imagens, vídeos, links, textos alternativos e conteúdo editorial, conforme contrato existente |
| Composição/layout | Ordem, visibilidade, variantes e limites de módulos sem HTML/JS/CSS arbitrário |
| Identidade visual | Tokens permitidos para paleta, tipografia, superfícies, bordas, raio, elevação e foco |
| Mídia | Upload/seleção, direitos, formato, tamanho, foco/crop, alt text e fallback |
| Segmentação | Público e dispositivo apenas quando a regra e o consentimento permitem |
| Agenda | Início/fim, timezone, prioridade e conflito determinístico |
| Preview | Página e jornada completas em mobile/tablet/desktop, isoladas do público |
| Publicação | Revisão, confirmação explícita, validação e escrita server-side auditada |
| Histórico | Autor, data, motivo, antes/depois, versão e origem da alteração |
| Rollback | Restauração como nova operação auditada, sem apagar histórico |
| Acessibilidade | Contraste, foco, teclado, leitor de tela, movimento reduzido e texto alternativo |
| Qualidade | Links, mídia, estado de publicação, dependências e fallback antes de publicar |
| Segurança | Owner-only no servidor, RLS/grants preservados e fail-closed |
| Relatórios | Métricas reais, definição, período, origem, cobertura e limitações explícitas |

## 5. Assistente inteligente do administrador

A inteligência administrativa deve evoluir em camadas verificáveis:

### Camada 1 — Observabilidade existente
- Reutilizar `getAdminIntelligenceData`, `getCommandCenterPulse`, `getEngagementIntelligence`, `getPersonalizedFeed`, `planRubiFeedMix`, coleções inteligentes e pesos configurados.
- Mostrar origem, janela, denominador, atualização e estado de erro.
- Distinguir zero real, ausência de dado, fonte indisponível e métrica não suportada.

### Camada 2 — Diagnóstico explicável
- Apontar queda/subida de eventos, lacunas de conteúdo, produto não publicado, campanha sem dados, feed desequilibrado e mídia/links inválidos apenas quando a fonte comprovar.
- Cada recomendação deve incluir evidência, regra aplicada, confiança/limitação e ação administrativa sugerida.
- Nunca apresentar correlação como causalidade.

### Camada 3 — Copiloto de planejamento
- Permitir ao Owner pedir análise de uma superfície/campanha.
- Gerar rascunhos de textos, composição, calendário, variantes e hipóteses de teste.
- Comparar proposta com tokens, acessibilidade, políticas, catálogo e conteúdo aprovado.
- Exigir preview e aprovação humana antes de salvar/publicar.

### Camada 4 — Experimentos controlados
- Usar A/B testing já existente quando houver atribuição persistente e métricas adequadas.
- Definir hipótese, variante, segmento elegível, janela, métrica primária, guardrails e regra de parada.
- Não otimizar somente CTR quando isso puder degradar qualidade, disponibilidade, confiança ou experiência.

### Proibições da inteligência
- Não criar vendas, receita, comissão, estoque, avaliações, urgência, prova social ou conversão fictícias.
- Não inferir pagamento de clique, visualização, redirect, retorno, tempo de tela ou declaração do consumidor.
- Não usar dados pessoais sensíveis nem expor comportamento individual ao Owner sem finalidade, autorização e base adequadas.
- Não alterar parâmetros de ranking, feature flags, conteúdo ou campanha sem aprovação explícita.
- Não misturar Marketplace `products` com RUBI Store `hub_products` sem contrato tipado e revisão.
- Não chamar heurística determinística de IA generativa.

## 6. Regras de edição — o que pode e o que não pode

**Pode ser editável, quando houver contrato seguro:** identidade visual, conteúdo editorial, ordem/visibilidade de módulos, banners, capas, imagens, títulos, descrições, categorias, vitrines, Stories, textos de apoio, agendamento e parâmetros algorítmicos já autorizados.

**Não pode ser alterado por um editor visual:** preço factual sem fonte comercial, estoque, disponibilidade, direitos de mídia, avaliação/verificação, status de vendedor, autorização de usuário, dados pessoais, consentimentos, atribuição, status de pagamento, pedidos, comissões ou ledger.

Toda edição deve ser limitada por schema tipado, autorização Owner no servidor, validação de conteúdo e RPC/auditoria existente. Se o contrato não existir, o painel deve mostrar "não disponível — requer implementação e aprovação", em vez de simular um controle.

## 7. Critérios transversais obrigatórios

- Mobile-first, com layout validado em larguras pequenas, médias e grandes.
- Acessibilidade WCAG aplicável: foco visível, teclado, labels, contraste e reduced motion.
- Desempenho: imagens responsivas, lazy loading quando apropriado, sem animação contínua desnecessária.
- Resiliência: skeleton, vazio, erro, retry e fallback seguro.
- Internacionalização e formatação pt-BR onde a interface do consumidor exigir.
- Telemetria minimizada e governada por finalidade/consentimento.
- Catálogo tipado em cada referência de produto.
- Nenhuma alteração de produção ou migration nesta Sprint sem decisão e gate separados.

## 8. Gates de conclusão e evidências

| Gate | Evidência mínima |
|---|---|
| G0 — Inventário | Rotas e componentes confirmados no código da branch candidata |
| G1 — Funcional | Testes unitários/contrato para fluxos e estados |
| G2 — Segurança | Owner/server guards, RLS/grants e testes negativos |
| G3 — Visual | Preview real e inspeção em três breakpoints |
| G4 — Acessibilidade | Testes automatizados + revisão manual de teclado/leitor de tela |
| G5 — Algoritmo | Fontes, pesos, mix, sinais, consentimento e explicabilidade comprovados |
| G6 — Administração | Edição, validação, preview, publicação, histórico e rollback comprovados onde aplicáveis |
| G7 — Jornada | E2E anônimo/autenticado para descoberta, vídeo, produto, favoritos, alertas, suporte e pré-checkout |
| G8 — Integridade comercial | Provas de que preço, catálogo, origem, checkout e estados financeiros não são falsificados |
| G9 — Integração | Todas as PRs necessárias integradas à branch da Sprint; build, TS, lint, testes e E2E verdes no mesmo SHA |
| G10 — Main | PR final revisada e merge explícito autorizado; sem confundir merge na Sprint com main |

## 9. Estado de execução conhecido nesta revisão

Esta matriz define critérios de aceite; não é relatório de homologação nem declaração de conclusão.

### Estrutura da Sprint
- #488 é a PR central, base `main`, e permanece Draft.
- #489–#500 são as 12 PRs filhas e têm como base a branch central da Sprint.
- As PRs #492, #493, #496 e #499 foram integradas à branch central por squash merge; as PRs #489–#491, #494–#495, #497–#498 e #500 permanecem abertas e Ready for Review.
- A `main` não foi alterada; #488 continua Draft.
- Não foram encontradas reviews humanas submetidas nas consultas de #489–#500; Ready for Review não equivale a aprovação humana.
- HEAD central após a integração parcial: `72ed78b01d9c14638e7639bf3237eb6094c31e63`. Nenhum workflow foi retornado para esse SHA na consulta pós-integração; os gates integrados ainda precisam ser executados no mesmo SHA.

### Evidência e limites
- #495: no HEAD `d7b35ac74e970512107b19df076197a3a625a0ce`, Hub V1 Integration QA e Four Profiles E2E passaram; Consumer Demo Homologation não é acionado pelos caminhos alterados, conforme filtros do workflow.
- #497: o hub sazonal é uma central de navegação e referência; não implementa preview global, tema persistido, publicação coordenada ou rollback.
- #498: oferece diagnósticos determinísticos iniciais, não copiloto generativo completo nem publicação automática.
- #499: esta matriz cobre 18 superfícies e define os gates, mas documentação não comprova implementação.
- #500: inventário estático de 18 superfícies; rotas de alertas, pré-checkout, retorno e suporte foram conferidas e descritas conforme os componentes reais. Não é auditoria automática.
- Os três catálogos/jornadas de produto permanecem separados: catálogo Marketplace, detalhe Marketplace e detalhe RUBI Store.
- Preview global, tema versionado, publicação multissuperfície, histórico e rollback ainda não estão comprovados como prontos.
- O assistente administrativo em camadas 2–4 permanece objetivo futuro; heurísticas determinísticas não devem ser chamadas de IA generativa.
- Nenhuma pontuação de maturidade deve aumentar até os critérios serem implementados, testados e integrados no mesmo SHA da branch central.

## 10. Sequência de conclusão

1. Fechar os gates e dependências das PRs #489–#498; corrigir qualquer falha no mesmo SHA antes de integrar.
2. Integrar as entregas aprovadas à branch central em ordem de dependência e reexecutar os gates integrados.
3. Completar central visual: preview, tokens, campanha Natal privada, agendamento, histórico e rollback.
4. Expandir a auditoria funcional de todas as superfícies públicas, incluindo os estados não cobertos por testes atuais.
5. Conectar o copiloto administrativo às fontes de inteligência reais com saídas explicáveis e rascunhos aprováveis.
6. Completar E2E e inspeção visual de jornada completa em mobile/tablet/desktop.
7. Atualizar a nota de maturidade somente com critérios comprovados e integrados.
8. Preparar a PR final da Sprint e aguardar autorização explícita para main.

## 11. Declaração de encerramento

A área do consumidor final estará concluída quando o Owner puder administrar, auditar e melhorar de forma segura toda a experiência que o consumidor vê, com ajuda explicável do algoritmo, sem criar fontes paralelas nem interferir nas jornadas comerciais de lojistas e parceiros. Até que todos os gates acima tenham evidência, o status permanece **em evolução**, não 100%.


### Precisão do inventário de rotas — 23/12/2026
A auditoria do código confirmou que alertas usam `/alerts` (não `/notifications`); pré-checkout de indicação usa `/r/$code` e renderiza `RubiPreCheckout`; o fluxo Store usa o mesmo componente em `/hub-product/$productId`; o retorno é observado na página do produto, sem rota independente `/checkout/return` comprovada; e o suporte é a `SupportFloatingBubble` global montada em `src/routes/__root.tsx`, sem rota `/support`. A matriz foi atualizada para descrever rotas e componentes reais, sem inventar endpoints. Esta atualização documental ainda requer validação integrada.

## Snapshot operacional que prevalece — 23/12/2026

Este snapshot substitui os estados históricos anteriores desta matriz quando houver divergência:

- #488 está aberta, Draft, base `main`, HEAD validado `cbb95c1c030d758153673958f15a5d0b500ab3d8`; não mesclada.
- Das 12 PRs filhas, 9 (#489–#494, #496, #497 e #499) estão fechadas e mescladas na branch central. #495, #498 e #500 seguem abertas e não mergeable; o conteúdo útil foi reconciliado seletivamente na central, mas as PRs originais não contam como mescladas.
- Os quatro workflows integrados no HEAD acima passaram. O relatório E2E delimitado registra 8/8 testes aprovados, incluindo jornada autenticada do consumidor em mobile/desktop. Isso não cobre todas as 18 superfícies, todos os estados ou todos os breakpoints.
- O catálogo local registrou 144 tabelas, nenhuma com RLS desabilitada e nenhuma política de escrita irrestrita para PUBLIC. A ausência de política RLS em tabelas específicas é fail-closed para acesso por linha; não deve ser descrita isoladamente como exposição. O snapshot não é produção.
- Permanecem pendentes os gates G3 (inspeção visual real em três breakpoints), G4 (revisão manual de acessibilidade), G7 (E2E abrangente das jornadas públicas e estados), complementação dos testes RPC sob roles anon/authenticated e revisão independente. G9 está parcialmente demonstrado para o conjunto de testes executado neste SHA, mas não para a matriz completa. G10 não autorizado nem executado.
- Não declarar o consumidor 100% concluído nem elevar a nota de maturidade com base apenas nesses gates automatizados.


## Atualização de implementação — suporte do consumidor final, 23/12/2026

### Achado corrigido
A auditoria de `SupportFloatingBubble` encontrou uma condição de corrida na persistência do histórico autenticado: a mensagem do consumidor era persistida sem aguardar a primeira gravação, enquanto a resposta da IA e o handoff podiam tentar persistir a mesma conversa em paralelo. Como o identificador da conversa só era mantido em estado React após o insert, chamadas concorrentes podiam observar `conversationId=null` e tentar criar conversas separadas.

### Correção aplicada na branch da Sprint
- Substituído o estado tardio do identificador por uma referência síncrona da conversa criada.
- Introduzida uma fila serial de persistência por instância do chat.
- A primeira gravação cria a conversa; as gravações seguintes aguardam a fila e atualizam o mesmo ID.
- Falhas continuam propagadas ao chamador; a fila recupera a capacidade de processar a próxima gravação sem transformar falha em sucesso.
- O handoff para WhatsApp continua aguardando a persistência antes de navegar; usuários anônimos continuam recebendo a mensagem explícita de que o histórico não foi salvo.

### Teste de contrato acrescentado
`src/lib/support-whatsapp-handoff.test.mjs` agora verifica a fila serial, o uso do ID síncrono, a atualização da conversa existente e a ausência do estado antigo. O teste foi escrito, mas ainda não foi executado no HEAD atual; não conta como gate aprovado.

### Estado dos gates
- G1 funcional: melhoria implementada e contrato adicionado; execução pendente.
- G2 segurança: sem mudança de política, grants, RLS ou RPC; ainda requer os testes negativos sob roles reais já previstos.
- G3/G4: visual e acessibilidade manual continuam pendentes.
- G7: jornada completa de suporte, incluindo persistência concorrente, handoff e retomada, ainda precisa de E2E.
- Nenhuma mudança em comerciantes, lojistas, parceiros ou Shadow Master; nenhuma alteração em produção.


### Complemento do suporte — atalhos de FAQ para o consumidor

A bolha global agora apresenta até quatro perguntas frequentes configuradas/ativas como atalhos na primeira tela da conversa. Os atalhos usam a mesma rotina de envio e a mesma camada de resposta já existente; não criam um segundo FAQ, não expõem dados internos e não alteram a fonte administrativa. Botões têm nome visível, área mínima de toque e foco visível. Teste de contrato adicionado ao arquivo `support-whatsapp-handoff.test.mjs`; execução ainda pendente no HEAD atual.


## Incremento visual e evidência de regressão — Favoritos e Histórico (23/12/2026)

A auditoria das jornadas do consumidor encontrou superfícies ainda com a paleta rosada anterior, apesar da direção azul já aprovada:

- `/favorites`: hero, brilho decorativo, selo, texto de apoio e CTA utilizavam rosa/vinho. Foram substituídos por azul-gelo, azul-claro, azul-marinho e CTA azul.
- `/history`: hero mantinha gradiente rosado no tema claro e ameixa no escuro. Ambos foram substituídos por azul-gelo/azul-marinho, preservando a estrutura e os recursos da página.
- Criado `src/lib/rubi-consumer-blue-theme-contract.test.mjs` para detectar regressão dessas paletas nas duas superfícies.

O teste foi adicionado, ainda não executado. Isso não comprova renderização visual, contraste real em todos os estados nem homologação responsiva. Funcionalidades de favoritos e histórico foram preservadas; não houve alteração em dados, permissões ou regras.


## Continuação da auditoria — 23/12/2026, consumidor final

### Alertas, suporte e perfil

| Superfície | Achado | Ação na branch central | Evidência/limite |
|---|---|---|---|
| Centro de Alertas | A rota não diferenciava sessão ainda não verificada de usuário anônimo; falhas de leitura de monitores/notificações caíam no mesmo caminho visual de lista vazia. Exclusão de monitor não tinha feedback explícito de falha. | Adicionado estado de verificação da sessão, estados de erro com retry separados para monitores e notificações e feedback de erro na exclusão. | Código atualizado em `src/routes/alerts.tsx`; execução de testes e E2E ainda pendente. |
| Suporte global | O Sprint 33 QA falhou em um teste de contrato que exigia o padrão antigo de escrita. A implementação já usa fila serial e referências síncronas para o ID. | Atualizadas as asserções para reconhecer o fluxo atual de update/insert e propagação de erro, sem enfraquecer a verificação de persistência. | `src/lib/support-whatsapp-handoff.test.mjs`; correspondência estática das expressões confirmada, execução após a correção ainda pendente. |
| Perfil | O cabeçalho ainda usava gradiente rosa/ameixa, destoando da identidade aprovada. | Substituída a paleta do hero no tema claro e escuro por azul-gelo/azul-marinho. | `src/routes/profile.tsx`; homologação visual em mobile/tablet/desktop pendente. |

### Busca — pendências identificadas para a próxima rodada

A inspeção de `src/routes/search.tsx` encontrou consultas de categorias, sugestões, Marketplace e RUBI Store sem estados de erro/retry apresentados ao consumidor. Nesta rodada foram adicionados estados de erro e retry para a consulta principal de Marketplace, para categorias e para RUBI Store. As fontes continuam independentes e `products` e `hub_products` permanecem catálogos distintos. A consulta de sugestões ainda merece uma etapa própria de diagnóstico/feedback; a preservação de resultados anteriores durante falha de atualização também deve ser validada.

### Snapshot CI e integração

- HEAD da PR #488 após correção de busca e exclusão segura de alertas: `20db254678bf72a1987a847d54f3e23138f856d0`.
- PR #488 permanece Draft, aberta, não mesclada; 94 commits à frente e 0 atrás de `main`; `mergeable=true` no refresh.
- No HEAD anterior `93f512f...`, Sprint 33 QA falhou no teste de contrato de persistência do suporte; a falha foi localizada e o contrato corrigido.
- Para o HEAD atual, quatro workflows foram iniciados/enfileirados: Consumer Demo Homologation em execução; Sprint 33 QA e Hub V1 integration QA enfileirados; E2E Four Profiles pendente. Nenhum resultado final ainda.
- Não há review independente registrada (0 reviews e 0 threads no snapshot consultado).
- Não houve merge, alteração de `main`, migration remota ou escrita em Supabase produção.
- A maturidade percentual não aumenta nesta rodada: correções estão na branch e aguardam CI, E2E e homologação manual no mesmo SHA.


### Complemento de busca — correção aplicada na branch

- `src/routes/search.tsx`: erros de consulta do Marketplace agora são diferenciados de busca sem resultados e oferecem retry.
- Erros ao carregar categorias recebem aviso próprio e nova tentativa.
- Falhas no catálogo RUBI Store têm mensagem e retry independentes, sem misturar seu resultado com o Marketplace.
- Testes, build e validação de tipos após esta alteração ainda pendentes.
- HEAD atualizado para `64c66b6eeb88a8caa874622c6c54ef3ccc0a0225`; PR #488 continua Draft e não mesclada. A consulta de Actions imediatamente após o push ainda não retornou execuções associadas a este SHA.


### Integridade do ciclo de vida de alertas

A auditoria da função server-side confirmou middleware de autenticação e filtro por `user_id` nas leituras e mutações de alertas/notificações; a criação valida UUID do produto e preço finito/positivo. Foi corrigido um caso adicional na exclusão: antes, uma operação sem erro de banco podia retornar sucesso mesmo quando nenhum alerta do usuário era encontrado. Agora a função seleciona a linha removida e falha explicitamente quando não há correspondência autorizada. A execução do gate correspondente e testes de integração continuam pendentes.


### Favoritos e avaliações — integridade e transparência

- A leitura de favoritos Marketplace já filtrava por `user_id`, mas a alternância de favorito ignorava o erro retornado pela consulta inicial. Isso podia interpretar uma falha de leitura como “não favoritado” e tentar inserir duplicado ou retornar erro de conflito pouco claro.
- Corrigido `toggleFavorite`: agora propaga falha da consulta inicial, confirma a linha removida e falha explicitamente quando nenhuma linha autorizada foi removida. A função já exige autenticação e valida UUID.
- Adicionado teste de contrato para falha fechada na leitura e confirmação da exclusão. Teste escrito; ainda não executado.
- `toggleHubFavorite` já verificava o erro da consulta inicial, e `getFavorites` separa Marketplace de RUBI Store, filtrando produtos da RUBI Store por status ativo, checkout verificado e validação do destino aprovado.
- `ProductReviews` informa que nota/quantidade vêm do marketplace e não apresenta selo de verificação. Ainda não existe contrato suficiente para afirmar que cada comentário individual foi verificado; a UI não deve sugerir isso. A origem por marketplace e a ausência de selo indevido têm teste de contrato existente.
- Próxima validação: testar favorito adicionar/remover/duplicidade, conta A versus conta B, produto Marketplace versus hub_product, remoção de produto desativado e consistência após refresh. Avaliações: validar origem, datas, conteúdo vazio e comportamento com nota sem quantidade.

**Snapshot da rodada:** alteração de favoritos e teste na branch central; sem execução de teste/build/CI confirmada neste SHA. Não há evidência para aumentar a pontuação de aceite ainda.

## Registro de evidência E2E consumer-first — 23/12/2026

### Execução confirmada no HEAD `2dfc759a9c251bf0ad017b7b07459c8be95dccb1`

- Workflow: `RUBI Local Authenticated E2E — Four Profiles`, run [51457466486](https://github.com/Lucaseagles/blank-canvas-project/actions/runs/51457466486).
- Job `authenticated-local` (ID `159015324693`): `completed / success`.
- Relatório Playwright autenticado: **8 esperados, 8 aprovados, 0 inesperados, 0 ignorados e 0 flaky**.
- Cobertura efetivamente registrada:
  1. Master cria, publica, edita e retira produto visível na loja do consumidor.
  2. Novo consumidor confirma e-mail, conclui onboarding e retorna ao Feed no login seguinte.
  3. Consumidor autentica e alcança jornada protegida em mobile.
  4. Mesmo fluxo autenticado em desktop.
  5. Story aprovada → produto correspondente → limite HTTPS do checkout oficial permitido em mobile.
  6. Mesmo limite de navegação em desktop.
  7. Story com revisão obsoleta é ocultada no mobile.
  8. Mesmo bloqueio de revisão obsoleta no desktop.
- O gate rejeita relatórios incompletos e exige pelo menos seis verificações da jornada, sem falhas, skips ou flakiness.
- Evidência sanitizada publicada: artefato `rubi-local-e2e-sanitized-evidence` (ID `17716320430`); catálogo administrativo read-only local: `rubi-local-admin-audit-catalog` (ID `17715862298`).
- O Supabase local descartável foi encerrado e descartado com sucesso.

### Limite da aprovação

Este gate comprova os oito cenários acima, no banco local descartável e no SHA indicado. **Não** cobre sozinho as 18 superfícies listadas nesta matriz, todos os estados de erro/vazio, a jornada anônima completa, tablet, inspeção visual manual, teclado/leitor de tela, execução em dispositivos físicos ou compra/pagamento real no Kairos. Os perfis merchant, partner e Master não tiveram suas jornadas autenticadas completas como parte desta milestone; foram adiados e não bloqueiam a etapa consumer-first.

### Estado dos gates de 100%

- E2E automatizada delimitada mobile/desktop: **aprovada**.
- Build/TypeScript/ESLint e workflows integrados no mesmo HEAD: **aprovados pelos quatro workflows complementares**, além do workflow E2E, no SHA acima.
- Homologação visual/funcional manual das superfícies e estados críticos: **pendente**.
- Testes complementares de execução anon/authenticated para RPCs permitidas e negadas: **pendentes**.
- Cobertura E2E ampliada por superfície (incluindo busca, favoritos, histórico, alertas, suporte, detalhes Marketplace e RUBI Store, vídeo e estados de recuperação): **pendente**.
- Revisão independente registrada: **pendente**.

**Conclusão:** milestone automatizada E2E consumer-first aprovada; matriz de aceitação permanece em evolução e não deve receber 100% nem aumento de pontuação com base apenas neste gate. PR #488 permanece Draft e não mesclada; nenhuma alteração em `main` ou Supabase de produção.


## Auditoria adicional — linguagem e ciclo de vida dos alertas (23/12/2026)

### Correção aplicada
- A tela anônima de `/alerts` apresentava linguagem interna ("perfil de operador", "Sinal Negado", "sincronização"), inadequada ao consumidor final. O texto foi substituído por orientação direta para entrar/criar conta e acompanhar alertas.
- O cabeçalho anunciava "MONITOR DE PREÇO ATIVO" e "rastreamento em tempo real", embora a tela não prove que exista monitor ativo nem entrega em tempo real. Os textos agora descrevem apenas o acompanhamento dos alertas configurados e notificações da conta.
- Foi acrescentado contrato automatizado ao teste `rubi-consumer-history-event-contract.test.mjs` e registrado no script `test:rubi-consumer-journey-contract`.

### Lacuna funcional identificada — não marcar como concluída
A implementação atualmente exposta em `/alerts` permite consultar alertas e excluir/desativar um alerta; não há fluxo visível comprovado nesta rota para criar, editar ou pausar/reativar alertas individualmente. O backend possui `createPriceAlert`, mas a tela auditada não o utiliza. A matriz exige o ciclo de vida completo (criar, editar, pausar, excluir e notificar), portanto o critério permanece **parcial/pendente**. Antes de implementar, deve-se confirmar e reutilizar a UI/fluxo de criação existente em outras superfícies, sem duplicar formulário ou contrato.

### Validação
- Correção de copy e teste estão na branch; o teste foi incluído no comando de contrato de jornada do consumidor.
- A execução do novo teste, build, TypeScript, lint e workflows no HEAD resultante ainda precisa concluir.
- A E2E de oito cenários anterior não cobre o ciclo de vida integral dos alertas e não pode ser usada para marcar esse critério como aprovado.


## Recuperação global de erros e páginas inexistentes — 23/12/2026

### Achados e correções
- A tela global de erro usava títulos e botões em inglês ("Runtime Anomaly", "Recalibrate", "Return to Base", "Sentinel Active"), incompatíveis com a experiência pt-BR.
- O Error Boundary global repassava `error.message` diretamente à interface, podendo expor detalhes internos de exceções.
- A tela de página inexistente também usava texto técnico em inglês.
- `PremiumError.tsx` agora usa mensagens e ações em português: "Tentar novamente" e "Voltar ao início".
- `__root.tsx` agora apresenta mensagens genéricas e úteis, sem exibir a mensagem bruta da exceção; a página inexistente também foi localizada.
- Adicionado teste de contrato ao `rubi-consumer-history-event-contract.test.mjs`, que já integra o comando `test:rubi-consumer-journey-contract`.

### Limite
A correção estática de texto e exposição de exceção não substitui a validação visual do Error Boundary em mobile/tablet/desktop, nem a execução real de uma rota com erro e de uma rota 404. Esses cenários continuam pendentes para homologação E2E/manual.


## Busca — integridade das sugestões e recuperação (23/12/2026)

- A consulta de sugestões anteriormente ignorava os campos `error` das consultas de histórico e catálogo. Uma falha de fonte podia ser interpretada como lista vazia, sem feedback.
- A rota agora propaga falhas de histórico/catálogo, diferencia erro de ausência de sugestões e oferece retry explícito.
- Teste de contrato adicionado a `rubi-consumer-filter-states.test.mjs`, arquivo já coberto pelo conjunto de regressões de consumidor.
- Limite: preservação de resultados anteriores ao trocar termo e falha da consulta principal ainda requerem E2E; o teste estático não comprova o comportamento visual nem persistência da busca.

 
### Auditoria de precisão funcional e acessibilidade da Central de Alertas — 23/12/2026

- A consulta canônica retorna `is_active` e `triggered_at`; a interface agora apresenta o estado como “Ativo”, “Inativo” ou “Alerta disparado”, sem inferir status apenas comparando o preço atual com o preço-alvo. O schema confirma um estado booleano, mas o fluxo de UI ainda não oferece ação própria de pausar/reativar.
- A ação disponível na Central chama `deletePriceAlert` e exclui o registro. O feedback agora diz “Alerta de preço excluído”, não “desativado”; excluir não é pausar.
- Removidas as promessas “Vigilância Automática”, “avisos assim que o valor cair” e “vigilância em tempo real” dos metadados/estado vazio. O código examinado não comprova monitoramento contínuo nem entrega garantida de notificações.
- O cadastro de alerta continua disponível no detalhe de produto Marketplace. Esta alteração não cria um segundo formulário nem duplica o fluxo canônico.
- O ato de marcar uma notificação como lida passou a ter botão explícito e acionável por teclado, em vez de depender de clique em um contêiner não interativo.
- O botão de exclusão recebeu nome acessível e fica desabilitado durante a mutação.
- Testes de contrato foram ampliados para proteger a nomenclatura, a semântica de exclusão e a ausência de promessas de tempo real.
- **Ainda não comprovado:** editar alerta, pausar/reativar, política de disparo, frequência de verificação, entrega efetiva de notificação, preferências de canal e E2E completo do ciclo. Esses pontos permanecem pendentes; não representam falha corrigida por esta alteração.

- **Confirmação e correção da origem de notificações:** a migration histórica define uma função de notificação ligada a `price_history`, mas a comparação de `OLD.price` em um trigger `INSERT` não fornece a linha anterior e, portanto, não comprova disparo efetivo. A migration nova move a avaliação para a atualização de `products.current_price`, mantendo a função existente `record_price_history()` e seu trigger de histórico. O mecanismo in-app passa a ser coerente com a fonte real de atualização de preço no schema; a eficácia ainda depende de execução em banco descartável e de integração, não foi comprovada em produção.

 
### Correção de defeito no disparo de alertas — 23/12/2026

- **Defeito identificado na migration histórica:** `on_price_drop` era executado `AFTER INSERT ON price_history`, mas a função comparava `NEW.price < OLD.price`. Em um trigger INSERT, `OLD` não representa a linha anterior; portanto, a condição de queda não podia ser avaliada corretamente e o disparo não era confiável.
- **Correção aditiva preparada nesta branch:** a nova migration `20261223194500_rubi_price_alert_product_update_trigger.sql` remove o trigger antigo de `price_history` e move a avaliação para `AFTER UPDATE OF current_price ON products`, onde compara `OLD.current_price` e `NEW.current_price` diretamente.
- Quando o preço cai e alcança o alvo, a função cria a notificação in-app e marca o alerta como disparado/inativo na mesma transação do update. Se não atingir o alvo, mantém o alerta ativo.
- Teste de contrato adicionado para impedir regressão do contexto OLD/NEW e confirmar a nova origem do trigger.
- **Gate ainda necessário:** aplicar a migration apenas em ambiente descartável/local, executar teste de integração real com queda acima/abaixo do alvo, confirmar isolamento por usuário e validar atomicidade. Esta migration está somente na branch da PR; não foi aplicada ao Supabase de produção.

- **Consistência de tipo da notificação:** a migration grava o tipo `price_alert`, enquanto a interface reconhecia apenas `price_drop` para o ícone de queda. A UI agora trata ambos como notificação de preço; teste de contrato incluído.

- **Verificação de encadeamento:** a migration base confirma que `record_price_history()` já insere histórico em resposta a INSERT/UPDATE de `products`. A migration corretiva mantém esse writer, remove somente o trigger defeituoso de alertas em `price_history` e cria um trigger independente em `products.current_price`. Teste de contrato protege essa relação e impede criação de tabela paralela.
