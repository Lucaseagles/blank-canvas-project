# RUBI Eagles — checklist operacional de fechamento do consumidor final
**Data de abertura:** 26/12/2026  
**PR central:** #503 — branch `sprint/consumer-100-closeout-20261224`  
**Regra:** este documento é o índice único de trabalho. Fechar um item significa apresentar evidência verificável; não basta existir componente, PR aberta ou workflow verde isolado.

## Como usar (sempre igual)
Cada linha recebe um destes estados:
- [ ] **Pendente** — ainda não auditado ou não implementado.
- [~] **Parcial** — existe uma parte, mas falta requisito, teste, revisão ou integração.
- [x] **Fechado** — implementação + teste adequado + revisão independente quando aplicável + integração na `main` + revalidação no SHA integrado.
- **N/A** só com justificativa e aprovação registrada na PR #503.

Em cada rodada: escolher **um pilar**, percorrer suas linhas de cima para baixo, conferir o código canônico e os dados/RLS, corrigir a lacuna na PR filha apropriada, testar, revisar e atualizar este checklist. Não marcar [x] por CI verde de branch. Guardar para cada fechamento: PR, SHA, teste/execução, revisão e SHA da main. Itens dependentes ficam bloqueados até o pai fechar.

**Limites permanentes**
- Escopo imediato: consumidor final. Lojista, parceiros e Shadow Master não bloqueiam, salvo integridade compartilhada.
- Sem merge na main sem autorização explícita da usuária; sem escrita em produção.
- Sem duplicar rota, componente, tabela, RPC, editor, importador ou catálogo. Estender o canônico quando possível.
- `products` (Marketplace/Achadinhos) e `hub_products` (RUBI Store) são catálogos distintos; não inferir correspondência por UUID/título.
- Kairos é checkout externo. Clique, redirect, UTM ou intenção não provam venda/pagamento. Importação CSV manual e evidência externa devem permanecer explícitas.
- Demonstrações devem ser identificadas como demonstração; nunca inventar vendas, estoque, avaliações, descontos, frete, cupom ou prova social.
- ChatGPT atua nesta conversa como operador editorial manual; não presumir API paga, integração automática nem envio de dados privados.
- Nunca compartilhar PII, credenciais/tokens, dados privados de pedido/consumidor ou custo/preço de fornecedor.

## Painel de execução
| Pilar | Peso / gate | Estado | PR/branch/SHA | Evidência | Próxima lacuna |
|---|---:|---|---|---|---|
| 01 Início e navegação | Principal | [~] | #513, #518, #519 | #513 HEAD `76ad708`: 3/3 workflows + E2E 18/18; #519 HEAD `e227e8a`: novo teste montado de navegação mobile/desktop em CI; #518 HEAD `4042641`: auth QA + Sprint 33 success, E2E/Hub pendentes | Fechar E2E same-HEAD #518/#519, review independente, homologação visual PM1 e acessibilidade manual; revalidar integrado |
| 02 Feed e descoberta | Principal | [~] | #514, #515 | #515 composto sobre #514; HEAD `d049ab9`: Hub/build/TS/lint + E2E success, artefato 18/18 sem falhas/skips/flaky | Review independente; testes comportamentais específicos do Feed para A→B, TOKEN_REFRESHED, resposta atrasada, erro/vazio/falha auxiliar/retry; visual/a11y e integração autorizada |
| 03 Busca e categorias | Principal | [~] | #504 | Busca multicatálogo preservando `products`/`hub_products`, histórico com contagem combinada; categoria “Mais produtos” por contagem real; selo “Em alta” removido | CI same-HEAD após últimos commits, revisar filtros/erro/retry/combinações, review independente, visual/a11y; marca/estoque bloqueados por ausência de campos no schema |
| 04 Vídeos e Stories | Principal | [ ] | A mapear | Editor de Stories identificado | Jornada completa, licença, moderação e associação |
| 05 Marketplace e Achadinhos | Principal | [ ] | A mapear | Importador canônico existente | Catálogo, origem, links, vídeo, filtros e segurança |
| 06 RUBI Eagles Store | Principal | [ ] | A mapear | Importador canônico `hub_products` | Catálogo, vitrine, produto, preço/estoque confiáveis e pré-checkout |
| 07 Favoritos e histórico | Principal | [~] | #505/#506 + #513 | Main tem policy SELECT `auth.uid() = user_id`, policy Owner preservada e smoke PostgreSQL; cache ContinueBrowsing inclui userId e observa auth state; #513 HEAD `fa20590d` corrige parsing do teste A→B→A na mesma SPA/QueryClient; No SHA `fa20590d`: Hub V1 integration QA e Sprint 33 QA concluídos com sucesso; Install/build/TypeScript/ESLint concluído com sucesso; Four Profiles E2E ainda em execução no passo 67 | Aguardar E2E/build same-head da nova prova, confirmar query B sem item A e retorno de A no mesmo QueryClient; logout/unmount, favoritos/histórico ponta a ponta, persistência, idempotência e UX |
| 08 Compras e acompanhamento | Principal | [~] | #517 | 4 workflows verdes no SHA consultado | Provar estados sem confundir intenção com pagamento |
| 09 Cupons, benefícios e campanhas | Principal | [ ] | A mapear | — | Regras, validade, elegibilidade, transparência e não duplicação |
| 10 Notificações e alertas | Principal | [~] | #507–#510/#512 | PRs existentes a reconciliar | Preferências, preço-alvo, persistência, leitura, concorrência |
| 11 RUBI Connect, mensagens e suporte | Principal | [~] | #511 + lacuna a abrir | Suporte global e persistência existentes | Conversa comprador-vendedor contextual, identidade e handoff |
| 12 Perfil, identidade e selos | Principal | [~] | A mapear | Perfil e preferências existentes | Selos reais, identidade do vendedor, privacidade e edição |
| 13 Ativação e progresso do consumidor | Principal | [~] | A mapear | XP/missões/indicação existentes | Regras, antifraude, candidatura, aprovação e histórico |
| 14 Personalização e continuidade | Principal | [~] | #514/#515 | Coordenador de sessão e personalização existentes | Preferências, anti-repetição, falhas e troca de conta |
| 15 Privacidade, segurança e acessibilidade | Principal | [~] | #516 | 4 workflows verdes no SHA consultado | Review, RLS ponta a ponta, consentimentos, teclado/leitor |
| T1 Identidade, sessão, privacidade, segurança e acessibilidade | Gate transversal | [~] | #513–#515, #516, #519 | Guardas de sessão, políticas e controles existentes | A→B/logout/unmount, consentimentos por finalidade, RLS, teclado/leitor e revisão independente |
| T2 Confiança, moderação e direitos de mídia | Gate transversal | [~] | A mapear | Denúncia/moderação e mídia existentes a auditar | Bloqueio, revisão, abuso, seller trust, origem/licença/consentimento/retirada |
| T3 Pós-venda, entrega, direitos do consumidor e localização | Gate transversal | [ ] | A mapear | Fluxos e limites externos existentes | Status confiável, devolução/cancelamento, suporte, Kairos, BRL/locale/fuso/regras regionais |
| T4 Compartilhamento, aquisição, crescimento e relacionamento | Gate transversal | [~] | A mapear | Share Studio e convite/indicação existentes | Schema/templates, links/UTM, consentimento, frequência, opt-out, retenção e atribuição |
| T5 Desempenho, resiliência, governança, observabilidade e voz do consumidor | Gate transversal | [~] | #503–#517 | Workflows/auditorias e estruturas de feedback existentes | Rede lenta/retry/concorrência, logs seguros, rollback, evidência same-SHA, avaliações verificadas e qualidade |

## Checklist detalhado por pilar

**Estrutura oficial:** 15 pilares principais (01–15) + 5 melhorias/gates transversais (T1–T5). Os dez blocos detalhados abaixo são subcritérios agrupados nesses cinco gates; não são pilares adicionais e não recebem pontuação duplicada.

### 01 — Início e navegação
- [ ] Home abre corretamente para consumidor autenticado e visitante permitido.
- [ ] Onboarding termina na Home/Feed; não solicita login repetidamente.
- [ ] Navegação para Feed, Vídeos, RUBI Store, Achadinhos, Busca, Categorias, Favoritos, Histórico, Perfil e suporte.
- [ ] Estado ativo, voltar, deep link, refresh e rota inexistente funcionam.
- [ ] Retomar navegação/continue browsing usa a implementação canônica.
- [ ] Conteúdo demonstrativo é rotulado; nenhuma métrica fictícia é apresentada como real.
- [ ] Mobile, tablet e desktop sem sobreposição, corte ou rolagem horizontal indevida.
- [ ] Teclado, foco, leitor de tela, contraste e reduced-motion verificados.

### 02 — Feed e descoberta
- [ ] Feed carrega produtos elegíveis do catálogo correto (`products`).
- [ ] Cards mostram título, imagem, preço/origem e CTA com dados verdadeiros.
- [ ] Estado loading, vazio legítimo, erro e retry são distintos.
- [ ] Falha de sinais auxiliares não esconde catálogo elegível.
- [ ] Falha de fonte essencial não é apresentada como Feed vazio.
- [ ] Personalização respeita preferências e consentimentos.
- [ ] Anti-repetição/reapresentação respeita histórico e limites.
- [ ] Prova social/afinidade só aparece com lastro e política aprovada.
- [ ] Troca de usuário, refresh de token, logout e resposta obsoleta não vazam dados.
- [ ] Feed preserva cards em TOKEN_REFRESHED da mesma identidade.
- [ ] Teste real do componente montado com resposta A→B atrasada.
- [ ] Cards, carrosséis, imagens e CTAs homologados em mobile/desktop.

### 03 — Busca e categorias
- [ ] Busca por nome, termo, marca e categoria com normalização.
- [ ] Filtros, ordenação e paginação/scroll coerentes.
- [ ] Sugestões, recentes e limpar histórico conforme privacidade.
- [ ] Estado sem resultados, erro, retry e loading.
- [ ] Categorias/subcategorias sem duplicação ou rotas concorrentes.
- [ ] Marketplace e RUBI Store mantêm catálogo e origem separados.
- [ ] Links e parâmetros são validados; nenhum destino malicioso.
- [ ] Acessibilidade e responsividade testadas.

### 04 — Vídeos e Stories
- [ ] Feed/lista de vídeos carrega conteúdo autorizado e ativo.
- [ ] Stories têm criação/revisão/publicação e expiração conforme regra definida.
- [ ] Associação vídeo↔produto preserva ID e tipo de catálogo.
- [ ] CTA leva ao produto correto e informa origem/plataforma.
- [ ] Upload/link externo valida HTTPS, domínio, formato e disponibilidade.
- [ ] Direitos autorais, licença, autorização de imagem/voz e remoção documentados.
- [ ] Moderação, denúncia e conteúdo indisponível tratados.
- [ ] Reprodução acessível, legendas quando disponíveis, pausa e reduced-motion.
- [ ] Conteúdo demonstrativo identificado e sem falsa prova de venda.

### 05 — Marketplace e Achadinhos
- [ ] Produtos externos exibem marketplace/origem claramente.
- [ ] Link de afiliado/externo validado e direcionado ao destino esperado.
- [ ] Não promete checkout RUBI quando a compra ocorre fora.
- [ ] Importador canônico `products` reaproveitado; sem terceiro importador.
- [ ] CSV valida cabeçalhos, limite, categoria, marketplace, preço, URL e duplicatas.
- [ ] Importação cria rascunho; não publica automaticamente.
- [ ] IDs/origem/UTM e associação de mídia preservados.
- [ ] Estoque, frete, cupom, desconto e avaliações não são inventados.
- [ ] Segurança contra CSV malformado, fórmula, HTML/script e URL maliciosa.
- [ ] Filtros, categorias, busca, vídeo e favoritos funcionam.

### 06 — RUBI Eagles Store
- [ ] Catálogo `hub_products` permanece separado de `products`.
- [ ] Vitrine, banners, campanhas e categorias mostram apenas conteúdo aprovado.
- [ ] Página de produto mostra detalhes, preço, disponibilidade e condições verificadas.
- [ ] Importador canônico de fornecedor cria rascunho inativo/não verificado/sem checkout.
- [ ] Custo, atacado, margem e dados de fornecedor nunca vazam ao consumidor ou ao ChatGPT.
- [ ] Alteração de preço/estoque exige permissão, validação e auditoria.
- [ ] Pré-checkout respeita produto, Owner, elegibilidade e permissões.
- [ ] Bump/cross-sell/down-sell só aparecem quando aprovados e válidos.
- [ ] Preview de página e CTA mobile/desktop homologados.

### 07 — Favoritos e histórico
- [ ] Favoritar/desfavoritar idempotente e com feedback.
- [ ] Persistência vinculada ao usuário e protegida por RLS.
- [ ] Marketplace e Store guardam tipo/ID sem colisão.
- [ ] Visitados/histórico respeitam consentimento e retenção.
- [ ] Remover item, limpar histórico e estados vazios.
- [ ] Sincronização entre dispositivos e sessão.
- [ ] Falha/retry/offline sem duplicação.
- [ ] Testes de concorrência, isolamento A/B e acessibilidade.

### 08 — Compras e acompanhamento
- [ ] Diferenciar clique, intenção, pré-checkout, declaração, confirmação externa e pagamento.
- [ ] Nunca tratar redirect, UTM ou abertura de checkout como venda.
- [ ] Kairos permanece externo; RUBI não afirma controlar pagamento após redirecionamento.
- [ ] Popup de confirmação é declaração do consumidor, não prova bancária.
- [ ] Importação manual de CSV Kairos tem origem, data, deduplicação e auditoria.
- [ ] Estados aguardando evidência, confirmado, cancelado/estornado conforme fonte confiável.
- [ ] Histórico e detalhes sem expor dados privados a terceiros.
- [ ] Acesso/alteração protegido por Owner e permissões adequadas.
- [ ] Testes para duplicidade, CSV inválido, rollback e auditoria atômica.

### 09 — Cupons, benefícios e campanhas
- [ ] Cupom tem origem, validade, regras e condições verificáveis.
- [ ] Elegibilidade e limites aplicados no servidor.
- [ ] Cupom expirado/inválido/indisponível tem mensagem clara.
- [ ] Campanhas sazonais têm período, público e aprovação.
- [ ] Não inventar frete grátis, desconto, escassez ou estoque.
- [ ] Benefícios não conflitam entre marketplace externo e Store.
- [ ] Histórico/auditoria de alterações e rollback.
- [ ] Preview responsivo antes da publicação.

### 10 — Notificações e alertas
- [ ] Preferências por tipo/canal/frequência e consentimento.
- [ ] Alertas de preço só com preço-alvo e fonte válida.
- [ ] Persistência, lido/não lido, exclusão e histórico.
- [ ] Deduplicação, idempotência, retry e concorrência.
- [ ] Não enviar notificações após opt-out.
- [ ] Deep link leva ao produto certo e valida catálogo.
- [ ] Estados de permissão do navegador/dispositivo.
- [ ] Acessibilidade e testes entre sessões/dispositivos.

### 11 — RUBI Connect, mensagens e suporte
- [ ] Manter uma única bolha global de suporte RUBI.
- [ ] Separar suporte/FAQ/IA/WhatsApp de mensagens comprador↔vendedor.
- [ ] “Falar com vendedor” na página do produto e contexto da compra.
- [ ] Conversa identifica vendedor e tipo: afiliado, parceiro, influenciador, expert ou admin RUBI.
- [ ] Perguntas sobre produto, quantidade, personalização, disponibilidade e pedido.
- [ ] Transferência/encaminhamento autorizado, com histórico e responsável visível.
- [ ] Isolamento de conversas por usuário e autorização no servidor/RLS.
- [ ] Troca de conta/logout/unmount invalida respostas assíncronas.
- [ ] Falha, retry, bloqueio, denúncia e encerramento tratados.
- [ ] Notificações de mensagem com preferências e estado lido.
- [ ] Mobile/desktop, teclado, foco e leitor de tela.

### 12 — Perfil, identidade e selos
- [ ] Nome, foto, dados editáveis e validação.
- [ ] Preferências, privacidade, consentimento e exclusão conforme política.
- [ ] Selos refletem critérios reais e auditáveis.
- [ ] Diferenciar comprador, afiliado, parceiro, influenciador, expert e vendedor admin.
- [ ] Não atribuir selo/autoridade sem aprovação.
- [ ] Vitrine pública controla o que é exibido.
- [ ] Sessão e dados pessoais isolados entre contas.
- [ ] Estados de conta e suporte claros.

### 13 — Ativação e progresso do consumidor
- [ ] XP/pontos têm eventos elegíveis, limites e idempotência.
- [ ] Missões, metas, níveis e badges têm critérios transparentes.
- [ ] Não premiar evento duplicado, fraudulento ou não confirmado.
- [ ] Indicação/referral preserva atribuição e regras aprovadas.
- [ ] Convite para parceiro/afiliado é candidatura, não aprovação automática.
- [ ] Estados candidatura: rascunho, enviada, em análise, aprovada, recusada, suspensa.
- [ ] Histórico, recurso e comunicação de decisão.
- [ ] Ranking respeita privacidade, opt-out e critérios verificáveis.

### 14 — Personalização e continuidade
- [ ] Preferências explícitas e sinais comportamentais com finalidade definida.
- [ ] Opt-out interrompe o uso de sinal correspondente.
- [ ] Recomendações explicáveis e sem atributos sensíveis.
- [ ] Anti-repetição e fallback sem degradar catálogo.
- [ ] Persistência e isolamento por usuário.
- [ ] Troca de identidade não carrega estado anterior.
- [ ] Falhas auxiliares degradam com segurança; essenciais são visíveis.
- [ ] Limites e desempenho sob volume e rede lenta.

### 15 — Privacidade, segurança e acessibilidade
- [ ] Inventário de dados, finalidade, retenção e consentimento.
- [ ] RLS, grants e RPCs revisados; SECURITY DEFINER auditada.
- [ ] Nenhuma credencial/token em cliente, log ou pacote editorial.
- [ ] Dados mínimos em analytics e eventos.
- [ ] Exclusão/retificação/exportação conforme escopo e política.
- [ ] Teclado, foco visível, nomes acessíveis, contraste e leitor de tela.
- [ ] Zoom, texto ampliado, alvos de toque e orientação.
- [ ] Reduced-motion e ausência de animação repetitiva obrigatória.
- [ ] Testes mobile/desktop e navegação sem mouse.

#### T1.1 — Identidade e sessão
- [ ] Onboarding, confirmação de e-mail e retorno ao destino original.
- [ ] Sessão persistente sem login repetido.
- [ ] Refresh de token não apaga estado da mesma conta.
- [ ] Troca A→B limpa dados privados de A.
- [ ] Logout e expiração limpam estado.
- [ ] Respostas antigas não atualizam UI nem persistem para outra conta.
- [ ] Quatro perfis e permissões testados em mobile/desktop.
- [ ] Rota protegida e deep link testados.

#### T2.1 — Confiança, segurança e moderação
- [ ] Denunciar produto, vídeo, Story, perfil, mensagem e avaliação.
- [ ] Bloqueio/ocultação e revisão com trilha de auditoria.
- [ ] Prevenção de spam, abuso, fraude e manipulação de avaliações.
- [ ] Critérios de vendedor/conteúdo confiável transparentes.
- [ ] Remoção, contestação e reincidência tratados.
- [ ] Não publicar alegações sem fonte.

#### T3.1 — Entrega, pós-venda e direitos do consumidor
- [ ] Identificar quem vende e quem entrega.
- [ ] Status de envio/rastreio só com fonte confiável.
- [ ] Cancelamento, devolução, troca e reembolso com orientação clara.
- [ ] Não prometer prazo/garantia não comprovados.
- [ ] Atendimento contextual e histórico.
- [ ] Diferenciar marketplace externo de operação RUBI Store.
- [ ] Limites de controle pós-checkout explícitos.

#### T4.1 — Compartilhamento e aquisição
- [ ] Reutilizar Share Studio e estruturas canônicas.
- [ ] Verificar schema de `share_templates`, `share_card_config` e `share_history`.
- [ ] Links, UTMs e atribuição com origem preservada.
- [ ] Preview e personalização aprovados pelo Owner.
- [ ] Compartilhamento acessível e sem dados pessoais indevidos.
- [ ] Auditoria, versionamento e rollback.
- [ ] Não criar segundo editor/gerador/tabela sem prova de lacuna.

#### T5.1 — Desempenho e resiliência
- [ ] Orçamento de carregamento e imagens responsivas.
- [ ] Rede lenta/offline, timeout, retry e cancelamento.
- [ ] Concorrência e respostas fora de ordem.
- [ ] Paginação/limites sem consultas excessivas.
- [ ] Falhas parciais com fallback seguro.
- [ ] E2E mobile/desktop e quatro perfis.
- [ ] Logs e métricas sem PII.
- [ ] Teste de regressão no SHA integrado.

#### T3.2 — Localização, moeda e regras regionais
- [ ] Português brasileiro consistente.
- [ ] BRL, separadores, arredondamento e exibição de preço.
- [ ] Datas, horários e fusos sem ambiguidade.
- [ ] CEP/endereço somente quando necessário e autorizado.
- [ ] Regras regionais de disponibilidade, entrega e campanha.
- [ ] Links externos e termos localizados.

#### T5.2 — Governança e observabilidade
- [ ] Eventos auditáveis para operações sensíveis.
- [ ] Logs sem segredos/PII e com correlação útil.
- [ ] Alertas para falhas relevantes.
- [ ] Rollback testado em ambiente descartável.
- [ ] Replay de migrations e schema snapshot.
- [ ] RLS/grants e SECURITY DEFINER verificados.
- [ ] Read-only na produção; sem migrações ou DML de auditoria.
- [ ] Evidência ligada a SHA, execução e ambiente.

#### T4.2 — Crescimento e relacionamento
- [ ] Preferências e frequência de comunicação.
- [ ] Opt-out respeitado em todos os canais.
- [ ] Indicação sem promessa de comissão não aprovada.
- [ ] Conteúdo e campanhas segmentados por finalidade válida.
- [ ] Retenção e reativação sem assédio.
- [ ] Métricas não fabricadas e atribuição auditável.

#### T2.2 — Direitos autorais, licenças e mídia
- [ ] Origem de imagem/vídeo/texto registrada.
- [ ] Licença, autorização e prazo de uso conhecidos.
- [ ] Consentimento para imagem/voz quando aplicável.
- [ ] Música e material de terceiros liberados.
- [ ] Procedimento de denúncia, retirada e substituição.
- [ ] Metadados de licença preservados em importação/exportação.
- [ ] ChatGPT não inventa autorização nem remove marca d'água.

#### T5.3 — Voz do consumidor, avaliações e qualidade
- [ ] Avaliação vinculada a compra/experiência verificável quando declarada como verificada.
- [ ] Identificar avaliação não verificada sem sugerir compra confirmada.
- [ ] Moderação, denúncia e resposta.
- [ ] Prevenir duplicidade, incentivo indevido e manipulação.
- [ ] Média/contagem calculada de fonte válida.
- [ ] Opt-out/remoção e política de retenção.
- [ ] Pesquisa de satisfação e feedback acessíveis.
- [ ] Prova social não se confunde com avaliação.

## Registro obrigatório de fechamento (copiar para cada subitem)
| Campo | Valor |
|---|---|
| Pilar/subitem | |
| Implementação canônica / caminho | |
| PR e branch | |
| SHA testado | |
| Testes (nome + execução + resultado) | |
| Revisão independente | |
| SHA integrado na main | |
| Revalidação na main | |
| Resultado | Pendente / Parcial / Fechado |
| Risco residual / rollback | |

## Regras de pontuação
1. Os 15 pilares principais recebem a pontuação oficial definida na matriz central; os 10 gates transversais são critérios obrigatórios de liberação e não recebem peso duplicado.
2. Subitem [x] só conta como fechado depois de integração e revalidação na `main`.
3. Um pilar só fecha quando todos os subitens aplicáveis estiverem [x] ou N/A justificado e aprovado.
4. A nota global só é calculada quando todos os subitens estiverem inventariados e reconciliados com a matriz oficial; mostrar separadamente implementação em branch, validação e integração.
5. Nenhuma aprovação automática: autorização da usuária continua necessária para merge.

## Histórico de rodadas
| Data | Pilar trabalhado | Itens fechados nesta rodada | Evidência/PR/SHA | Próximo passo |
|---|---|---:|---|---|
| 26/12/2026 | Estrutura inicial do checklist | 0 | PR #503 | Iniciar pilar 01 e seguir sequencialmente |


## Primeira inspeção sequencial — pilares 01 e 07 (26/12/2026)

### Pilar 01 — Início e navegação: estado parcial, nenhum subitem fechado
- Evidência de código na `main`: `src/routes/index.tsx` contém Home de consumidor, loader com fallback de erro, identidade sincronizada por `getSession` + `onAuthStateChange`, hero natalino PM1, CTA para Feed e RUBI Store, e áreas de continuidade/descoberta.
- Evidência complementar: PR #513 reconecta o componente canônico `ContinueBrowsing`; três workflows estavam verdes no SHA consultado, mas falta review independente e homologação visual/acessível completa.
- Pendências: confirmar todas as rotas e destinos; fluxo de onboarding e retorno pós-login; comportamento para visitante/autenticado; deep links/refresh/voltar; erro/loading/vazio; teste real mobile/tablet/desktop; teclado/leitor de tela/reduced-motion.
- Decisão: [~] Parcial. Não marcar nenhum subitem [x] antes de teste e revalidação na main.

### Pilar 07 — Favoritos e histórico: risco de autorização a confirmar
- Componentes canônicos encontrados: `src/components/product/ContinueBrowsing.tsx` e `src/routes/history.tsx`. Eles consultam `analytics_events` filtrando `user_id` do usuário autenticado, distinguem `products`, `hub_products` e vídeos por metadados, e usam `hidden_from_recently_viewed` para ocultação individual.
- Alerta de auditoria herdado: `docs/coverage/sprint-309-v1-48-row-reconciliation.md` relata que a policy SELECT efetiva de `analytics_events` permitia Owner apenas, o que poderia impedir consumidores comuns de ler o próprio histórico. É evidência histórica, não confirmação do estado atual.
- Próximo passo obrigatório: inspecionar migrations/policies e snapshot atual da main em ambiente read-only; provar consumidor A lê apenas eventos próprios, B não lê A, e usuário comum consegue carregar histórico sem Owner. Não abrir policy ampla: qualquer ajuste deve limitar `auth.uid() = user_id`, revisar grants/RPCs e evitar exposição de analytics.
- Também validar ocultar/remover item, histórico de vídeos, catálogo separado, falha/retry e troca de sessão.
- Decisão: [~] Parcial até resolver ou descartar formalmente o alerta com evidência atual.

| Data | Pilar trabalhado | Itens fechados nesta rodada | Evidência/PR/SHA | Próximo passo |
|---|---|---:|---|---|
| 26/12/2026 | Estrutura inicial do checklist | 0 | PR #503, commit `fe80e4fd21cd96282acefe9ed86ef1d1a8f968eb` | Pilar 01: completar navegação e jornada; Pilar 07: confirmar RLS do histórico |


## Registro de auditoria detalhada — Pilar 01 (26/12/2026)

**Base inspecionada:** `main` conforme conteúdo recuperado nesta rodada; Home `src/routes/index.tsx`, shell `src/routes/__root.tsx`, rotas geradas `src/routeTree.gen.ts`, `Navbar.tsx`, `BottomNav.tsx`, `auth.tsx`, `register.tsx`, `onboarding.tsx` e `feed.tsx`. Esta inspeção de código não substitui execução visual ou testes E2E.

### Evidências confirmadas
- [x] Existe uma única rota raiz de Home em `/`; o shell global usa `Outlet`, Navbar, Footer, BottomNav, popups e bolha de suporte existentes.
- [x] Home possui CTA explícito para Feed e RUBI Store, busca, vídeos, alertas, perfil, categorias, Achadinhos e Store.
- [x] Home permite exploração sem cadastro e apresenta CTA opcional de autenticação/cadastro; visitante não é bloqueado só por não estar logado.
- [x] Home aplica identidade da sessão via `getSession` e `onAuthStateChange`, com limpeza do listener no unmount.
- [x] Login/cadastro preservam `audience` e `returnTo` em caminhos de e-mail/OAuth; para consumidor com perfil existente, o destino padrão é `/feed`; consumidor sem perfil segue para onboarding e, ao concluir, vai para Feed (ou retorno interno permitido).
- [x] Onboarding de consumidor aceita categorias opcionais e permite concluir sem selecioná-las (`answers = {}`).
- [x] Rotas de Feed, Vídeos, Categorias, Busca, Favoritos, Histórico, Perfil e demais áreas consumidoras constam no route tree gerado; existência de rota não prova seu comportamento.
- [x] BottomNav mobile tem cinco destinos (Início, Feed, Vídeos, Favoritos, Perfil), foco visível e alvos com mínimo declarado de 44 px.
- [x] Home diferencia explicitamente Marketplace/Achadinhos externos de RUBI Store e informa que preço, estoque, frete e condições finais devem ser conferidos no destino externo.

### Lacunas e riscos encontrados — permanecem abertos
- [ ] **Navegação consumer-first inconsistente:** Navbar usa termos internos como “Operador”, “Perfil Neural” e “Desconectar”; cadastro/login usam “Novo Operador”, “Alias” e “Protocolo”. Revisar microcopy para linguagem de consumidor sem alterar papéis/permissões.
- [ ] **Cobertura de destinos desigual:** menu desktop/mobile e BottomNav não expõem todos os destinos do consumidor com a mesma clareza. Histórico e RUBI Store, por exemplo, não aparecem como entradas primárias no menu observado; definir hierarquia sem sobrecarregar mobile e sem duplicar menus/rotas.
- [ ] **Busca no Navbar:** Enter usa `window.location.href` em vez de navegação do router; validar perda de estado, query encoding, teclado e comportamento em mobile. Preferir navegação SPA se o teste confirmar impacto.
- [ ] **Estado de sessão na Navbar:** `applySession` faz chamada assíncrona a `has_role` sem token de geração/identidade antes de aplicar `isOwner`; resposta atrasada da conta A pode chegar após troca para B. Exigir teste A→B/logout e alinhar com o coordenador canônico de identidade já desenvolvido em #514, sem reintroduzir listener/estado concorrente.
- [ ] **Dados de Navbar:** notificações/favoritos são carregados em efeito separado e polling de 30 s; validar cancelamento/isolamento quando usuário troca de conta durante a requisição e comportamento de falha/empty state.
- [ ] **Home e Feed:** ambos exibem superfícies de descoberta e cards personalizados; confirmar se a repetição de produtos é intencional e se a retomada/continue browsing está ligada à Home/Feed no ponto certo. Não remover nem duplicar prateleira sem teste de jornada e confirmação de produto.
- [ ] **Home e navegação:** o hero usa imagem sazonal natalina; verificar comportamento após período sazonal, fallback de campanha e consistência com tema ativo administrável. Não assumir que a página já está conectada a agendamento/rollback global.
- [ ] **Rodapé da Home:** contém atalho de onboarding de comerciante; validar se a chamada não confunde o consumidor e se permanece discreta, respeitando a prioridade consumidor-final.
- [ ] **Acessibilidade/visual:** código contém labels/aria e alguns estados de foco/reduced-motion, mas não há evidência nesta inspeção de teste real por teclado/leitor de tela, zoom, contraste, tablet, mobile estreito e desktop. Permanecem pendentes screenshots e homologação manual.
- [ ] **Jornada:** falta evidência E2E atual no mesmo SHA para visitante → cadastro consumidor → confirmação de e-mail/OAuth → onboarding → Feed; consumidor existente → login → Feed; deep link protegido → login → retorno; refresh/back/forward; logout e troca de conta.
- [ ] **Estados de erro:** Root tem error/not-found premium; ainda validar falha de sessão, falha de brand/feed, rede lenta/offline, retry e recuperação sem tela vazia ou conteúdo incorreto.

### Não duplicação e decisão técnica
- Reutilizar Home `/`, Feed `/feed`, Navbar, BottomNav, onboarding, autenticação e shell existentes.
- A próxima correção provável é concentrar-se em comportamento de sessão/menu e microcopy, preferencialmente usando o coordenador canônico da #514. Não criar uma segunda camada global de sessão.
- Nenhum arquivo de aplicação foi alterado nesta auditoria; nenhum merge, migration ou escrita em Supabase foi executado.
- Status do Pilar 01 permanece **[~] parcial**. Os checks acima confirmam existência de implementação, não homologação completa; os itens de evidência não equivalem ao fechamento dos subcritérios do painel principal.


### Reconciliação das PRs relacionadas ao Pilar 01 (26/12/2026)
- #513 altera a Home para importar e renderizar `ContinueBrowsing`; a versão consultada da `main` ainda não contém essa prateleira. É melhoria em branch, não funcionalidade integrada. O aceite depende de validar o componente, política de histórico, navegação para produto/vídeo e responsividade antes de integração.
- #514 adiciona `createRubiFeedRequestCoordinator` à rota Feed. O helper incrementa versão, descarta respostas obsoletas e preserva cards em refresh da mesma identidade; os testes atuais exercitam o coordenador isoladamente e contratos estáticos da rota. Isso não cobre ainda o comportamento montado da Navbar, nem prova que `has_role`, favoritos e notificações não atualizem estado após troca de conta.
- O coordenador #514 está conectado ao Feed, mas não é ainda um coordenador global compartilhado pela Navbar. Não duplicar listeners nem introduzir segunda camada de sessão; decidir se o helper pode ser extraído/reutilizado após teste de comportamento, ou se Navbar deve ter guarda local de geração alinhada ao mesmo contrato.
- **Dependência de aceite:** teste determinístico A inicia `has_role`/favoritos/notificações → troca para B ou logout → resposta atrasada de A resolve → nenhuma informação ou permissão de A permanece visível para B. Cobrir também duas chamadas concorrentes de `has_role` para a mesma identidade e unmount.
- Workflows de #514 no HEAD consultado anteriormente não substituem este teste comportamental nem homologação manual. PR #513 e #514 permanecem Draft e não integradas à `main`; sem autorização para merge.


### Bloqueador de login consumer-first — PR #518 (26/12/2026)
- Auditoria do CTA Home `/auth` encontrou que login por senha sem query `audience` e sem `returnTo` encaminhava sempre para `/onboarding`, mesmo quando o usuário já possuía perfil `commercial_profiles.audience = consumer`.
- Aberta PR draft #518 a partir da base auditada da `main` (`33f9003448cf560b4672e782d3f5171065628297`). Mudança restrita a `src/routes/auth.tsx` e ao teste contratual `src/lib/rubi-consumer-conversion-onboarding.test.mjs`.
- Correção: ausência de `audience` passa a ser tratada como entrada consumer-first; perfil consumidor existente retorna a `returnTo` interno seguro ou `/feed`; sem perfil, onboarding consumidor continua obrigatório. Merchant/partner explícitos preservados.
- Não cria rota, componente, tabela, migration ou RPC; sem escrita de produção.
- HEAD mais recente do código após correção do teste: `fe78c0484dbd1ae3ea7beb755971efc702403bbb`. Workflows consultados para esse SHA: Sprint 33 QA **queued**; Hub V1 integration QA **in_progress**; E2E Four Profiles **in_progress**; Auth return flow QA **in_progress**. Não há resultado verde ainda.
- Gates pendentes: CI no mesmo HEAD, revisão independente, E2E consumidor existente → login simples → Feed, novo consumidor → onboarding → Feed, retorno seguro a produto, preservação OAuth/confirmação de e-mail. Não integrar sem aprovação.


## Continuidade — PR #518 e retorno do login (26/12/2026)
- PR #518 permanece aberta e em Draft; HEAD consultado: `fe78c0484dbd1ae3ea7beb755971efc702403bbb`; base `main` consultada: `33f9003448cf560b4672e782d3f5171065628297`.
- Escopo observado no diff: `src/routes/auth.tsx` passa a tratar login sem `audience` como jornada consumer-first, consultando `commercial_profiles`; teste contratual em `src/lib/rubi-consumer-conversion-onboarding.test.mjs`. Nenhuma rota/tabela/RPC/migration nova.
- Workflows no mesmo HEAD: Auth return flow QA success; Sprint 33 QA success; Hub V1 integration QA success; RUBI Local Authenticated E2E — Four Profiles failure (run 51968821838, job authenticated-local, etapa 67: “Run authenticated E2E gate for all four profiles on mobile and desktop”).
- Evidência sanitizada foi publicada como artifact; logs detalhados não foram recuperados nesta inspeção. Causa raiz do E2E permanece **não determinada**; não atribuir a falha à mudança de login sem evidência.
- Revisões da PR #518: nenhuma revisão registrada no momento da consulta. PR segue Draft e não aprovada.
- Aceite pendente: obter relatório/trace sanitizado e localizar cenário/asserção exata; corrigir somente a causa comprovada; repetir os quatro workflows no mesmo SHA; adicionar E2E explícito para consumidor existente (login simples → Feed), consumidor novo (login simples → onboarding → Feed), retorno interno seguro a produto, e preservação de OAuth/e-mail; revisão independente.
- Regra: não integrar #518 nem marcar Pilar 01 como fechado enquanto E2E falhar, revisão faltar e jornada não estiver revalidada na `main`. Nenhuma escrita em produção.


## Pilar 01 — inspeção complementar da navegação canônica na main
Referência de código consultada: `main` em 26/12/2026; `Navbar.tsx` blob `d045021f9977efb727f74e8dbf503b8f3cf77773`, `BottomNav.tsx` blob `53f97802e4d7956dc547c7d1e4f99c4ae7bd819a`, `__root.tsx` blob `b892d18f57e11feb97f1a7ef05003f38ee694cdf`.
- Confirmado: `__root.tsx` monta Navbar, Footer, BottomNav, PopupTimingController, SocialProofPopup, PopupEngine e SupportFloatingBubble uma única vez. Preservar esta casca; não criar outra navbar, bottom nav ou bolha.
- Confirmado: `Navbar.tsx` consulta `has_role(owner)` assincronamente em `applySession` sem geração/cancelamento/checagem de identidade após o await. Uma resposta de A pode aplicar `isOwner` depois de logout ou troca para B. Abrir correção na implementação canônica com teste determinístico A→B, A→logout e resposta fora de ordem; não mexer em autorização do backend.
- Confirmado: `navigation` do menu lista Feed, Produtos, Categorias, Ofertas, Em Alta, Vídeos, Alertas, Favoritos, Meus Cupons e Perfil; não lista Histórico nem RUBI Store como destinos explícitos. Verificar rota canônica existente para Histórico e Store antes de adicionar links; não inventar rotas.
- Confirmado: barra mobile fixa possui cinco itens: Início, Feed, Vídeos, Favoritos e Perfil. Busca, Categorias, Histórico e RUBI Store não estão na barra inferior; precisam estar descobríveis por menu/atalhos existentes, respeitando espaço e acessibilidade.
- Confirmado: textos não consumer-first em Navbar: rótulo autenticado “Operador” e “Perfil Neural”; em `auth.tsx`, cabeçalho “Verificação de Identidade”, “Acesse o motor de descoberta” e placeholder `operator@system.io`. Ajustar microcopy para linguagem de consumidor sem alterar nomes internos de roles, audience ou permissões. Revisar também mensagens/toasts de login.
- A Navbar atual carrega favoritos/notificações por intervalo de 30 segundos; falta testar erro, sessão expirada, loading, troca de usuário, unmount e prevenção de resultados atrasados. Não declarar contadores confiáveis sem confirmar isolamento e estados.
- Estado do Pilar 01 permanece [~]. Inspeção de código não substitui teste montado, navegação por teclado/leitor, inspeção visual responsiva e validação de deep link/refresh/back.


## Pilar 01 — destinos canônicos confirmados
- Busca: rota existente `/search` (arquivo `src/routes/search.tsx`); Vídeos: `/videos`; Histórico: `/history` (`src/routes/history.tsx`); RUBI Store: `/hub-shop` (`src/routes/hub-shop.tsx`). Logo, o problema identificado na Navbar é de descoberta/visibilidade, não ausência dessas rotas. Não criar aliases nem rotas paralelas.
- A Home já aponta para `/hub-shop` e `/search`; revisar consistência de rótulos e links no menu desktop/mobile e manter destino canônico.
- Histórico segue com risco de autorização/RLS separado no Pilar 07; tornar o link visível não significa que o conteúdo esteja autorizado ou funcional para consumidor comum. Validar policy e estados de erro antes de promover o destino.


## Continuidade — E2E #518 e correção Navbar #519 (26/12/2026)
### PR #518 — evidência sanitizada da suíte autenticada
- HEAD ainda consultado: `fe78c0484dbd1ae3ea7beb755971efc702403bbb`; PR permanece Draft.
- Artifact `rubi-local-e2e-sanitized-evidence` (run `51968821838`) recuperado e inspecionado. Estatísticas: 5 esperados, 13 inesperados, 0 skipped, 0 flaky.
- Cenários consumidor novo (confirma e-mail, onboarding e retorno ao Feed) passou; consumidor autenticado passou em mobile e desktop; bloqueio de não-Owner no dashboard Master passou em mobile e desktop.
- Falharam cenários de criar/publicar/editar/despublicar produto como Master, jornadas protegidas de lojista/parceiro/Master em mobile e desktop, estado editorial Master, Story→produto→limite de checkout HTTPS autorizado (mobile/desktop) e ocultação de Story com revisão obsoleta (mobile/desktop).
- Relatório sanitizado não contém stack trace, locator ou mensagem de asserção; portanto, causa raiz ainda não identificada. Falhas parecem mais amplas que o novo fluxo consumer, mas não atribuir causa sem trace. Pedir trace/log sanitizado e isolar o primeiro erro por cenário.
- E2E geral continua bloqueado. Não reduzir perfis/cenários nem aceitar apenas o teste consumer para declarar a suíte aprovada.

### PR #519 — correção canônica da Navbar
- Aberta Draft a partir de `main`, PR #519, branch `fix/consumer-navbar-identity-and-discovery-20261226`; HEAD atual consultado: `c82b038f60431a9d04d3d59e8dc0fa2d005cd711`.
- Arquivos: `src/components/layout/Navbar.tsx`, novo helper `src/lib/rubi-identity-request-guard.ts`, teste `src/lib/rubi-identity-request-guard.test.mjs`, e script npm dedicado.
- Protege respostas atrasadas de `has_role(owner)` após troca de identidade, logout, requisição mais nova ou unmount; consulta inicial não sobrescreve evento auth posterior; role lookup falhando mantém menu administrativo fechado.
- Notificações/favoritos carregam em conjunto e só atualizam se a sessão e identidade ainda corresponderem; erro limpa contadores em vez de preservar dado potencialmente antigo.
- Menu expõe destinos existentes `/hub-shop`, `/search`, `/history`; microcopy muda para “Minha conta”, “Visitante”, “Meu perfil” e “Sair da conta”. Não adiciona rotas nem altera grants/RLS.
- Histórico visível no menu não prova autorização: continua condicionado ao Pilar 07 e à confirmação RLS.
- No momento desta atualização, não havia workflow associado ao HEAD final `c82b038f60431a9d04d3d59e8dc0fa2d005cd711` e não havia review registrada; PR #519 permanece Draft. A tentativa de executar teste local por download falhou por indisponibilidade de DNS; não declarar teste executado localmente.
- Aceite pendente: CI same-head, revisão independente, teste comportamental montado com promises A→B/logout/unmount, validação de menus/links em mobile/desktop, teclado/foco/leitor/contraste e reduced-motion.


### Atualização de CI — PR #519
- Nova consulta em 26/12/2026 para HEAD `c82b038f60431a9d04d3d59e8dc0fa2d005cd711`: Four Profiles E2E pending; Consumer Demo Homologation in_progress; Hub V1 integration QA in_progress; Sprint 33 QA in_progress.
- Ainda não há conclusões same-head; aguardar todos terminarem e investigar qualquer falha. Reviews continuam vazias no momento da consulta.
- A tentativa de execução local não pôde baixar arquivos do GitHub por falha DNS; isso não é falha do teste, mas significa que nenhum resultado local independente foi obtido nesta sessão.


## Atualização de execução — PR #519 CI concluída (26/12/2026)
- Consulta atual da PR #519 confirma HEAD `c82b038f60431a9d04d3d59e8dc0fa2d005cd711`, base `main` `33f9003448cf560b4672e782d3f5171065628297`, PR aberta, Draft e mergeable.
- Os quatro workflows associados ao mesmo HEAD concluíram com sucesso: Sprint 33 QA; RUBI Consumer Demo Homologation; Hub V1 integration QA; RUBI Local Authenticated E2E — Four Profiles.
- Foi publicado comentário solicitando revisão independente do diff, com foco em sincronização `getSession`/ `onAuthStateChange`, invalidação A→B/logout/unmount, carregamento de favoritos/notificações e destinos de navegação. Até a consulta, nenhuma review independente registrada.
- A execução local dos testes não foi validada nesta rodada; a tentativa anterior falhou antes de executar por indisponibilidade DNS no download. Não apresentar isso como teste local aprovado.
- Decisão: Pilar 01 continua [~] parcial; #519 não está integrado. CI verde é evidência necessária, mas não substitui revisão independente, teste comportamental montado, inspeção visual mobile/tablet/desktop, teclado/leitor de tela/contraste/reduced-motion, nem revalidação no SHA integrado.
- Dependência cruzada: link `/history` foi exposto no menu, mas seu acesso continua condicionado à auditoria RLS do Pilar 07. Não ampliar policy sem provar isolamento `auth.uid() = user_id`.
- PR #518 permanece separada: não atribuir a ela as falhas anteriores do E2E sem trace/asserção diagnóstica. A suíte de quatro perfis de #519 passou no SHA informado, mas isso não resolve automaticamente os cenários diagnósticos de #518.
- Nenhum merge, alteração de produção, migration ou escrita no Supabase foi executado.


## Atualização de execução — PR #519 teste de destinos de navegação (26/12/2026)
- Novo HEAD #519: `0846ea0187f50b3d3f16675035bb2c7a1dfd7c5d`. O PR continua aberto e Draft; consulta posterior confirmou `mergeable=true`; não há reviews em `/pulls/519/reviews`.
- Adicionado teste de contrato que verifica se cada um dos 13 destinos do menu do consumidor possui um arquivo de rota correspondente e uma declaração `createFileRoute`: Feed, Achadinhos, RUBI Store, Busca, Categorias, Ofertas, Em Alta, Vídeos, Alertas, Favoritos, Histórico, Cupons e Perfil.
- O teste foi adicionado ao arquivo de teste já criado no #519; não adiciona dependências, rotas, tabelas, RPCs ou migrations.
- Atenção ao gerador: `src/routes/hub-shop.tsx` declara `createFileRoute("/hub-shop")`, mas o `src/routeTree.gen.ts` consultado no branch não mostrava essa rota entre os imports/rotas geradas. Não editar o arquivo gerado manualmente; verificar se o build/regeneração automática o atualiza e se o typecheck confirma a rota.
- Checks no novo SHA estão em execução: `authenticated-local` in_progress; `consumer-demo`, `qa` e `Install, build, TypeScript and lint` queued na última consulta. Não declarar CI verde nem teste local executado.
- A PR permanece sem review independente. O teste novo é contrato estático de existência de rota; não substitui teste montado da Navbar, validação real de navegação, sessão assíncrona, nem homologação visual/acessível.
- Nenhuma integração em main, alteração de produção ou escrita no Supabase foi executada.


## Atualização de execução — PR #519 CI concluída e rota RUBI Store (26/12/2026, revisão posterior)
- HEAD confirmado da PR #519: `0846ea0187f50b3d3f16675035bb2c7a1dfd7c5d`; PR aberta, Draft, base `main` em `33f9003448cf560b4672e782d3f5171065628297`, mergeable. Reviews continuam vazias.
- Os quatro workflows associados ao mesmo SHA concluíram com sucesso: `RUBI Consumer Demo Homologation`, `Hub V1 integration QA`, `Sprint 33 QA` e `RUBI Local Authenticated E2E — Four Profiles`.
- Check-runs também confirmam sucesso para `authenticated-local`, `consumer-demo`, `qa` e `Install, build, TypeScript and lint`.
- O job de build gerou bundles `hub-shop-*.js` para cliente e SSR; TypeScript passou. Isso mostra que o módulo da RUBI Store entrou no build. Corrige-se a suspeita inicial: a ausência de `/hub-shop` no `src/routeTree.gen.ts` versionado não bloqueou o build, pois a geração ocorre no processo. Porém o step de verificação explícita do workflow procura `consumer-homologation`, não `/hub-shop`; portanto falta uma asserção automatizada dedicada para confirmar o registro de `/hub-shop` na árvore gerada. Não editar manualmente arquivo gerado.
- ESLint concluiu com 0 erros e 892 avisos; os avisos não foram tratados como erros, mas ficam registrados como dívida de qualidade, sem ampliar escopo indiscriminadamente nesta PR.
- A suíte Four Profiles E2E passou no SHA; o job semeou perfis isolados e executou o gate autenticado em mobile e desktop, com evidência sanitizada publicada. Isso não substitui o teste montado específico da Navbar para respostas atrasadas A→B/logout/unmount e carregamento de favoritos/notificações.
- Comentário atualizado na #519 registrou a correção da observação sobre o build, os limites da verificação de rota e os gates ainda pendentes.
- **Estado do Pilar 01 permanece [~] parcial**: sem review independente; sem teste comportamental montado dedicado; sem homologação visual manual mobile/tablet/desktop, teclado, foco, leitor de tela, contraste e reduced-motion; sem revalidação após integração autorizada. A rota `/history` segue condicionada ao RLS do Pilar 07.
- PR #518 segue independente e ainda requer diagnóstico de seu artifact E2E; não atribuir falhas anteriores à correção de login sem trace/asserção.
- Nenhuma PR foi integrada à `main`; nenhuma migration, escrita em produção ou escrita em Supabase foi executada.

## Continuidade — fechar lacunas dos próprios workflows de #519 (26/12/2026)
- Auditoria dos logs do SHA `0846ea0187f50b3d3f16675035bb2c7a1dfd7c5d` mostrou que o script `test:rubi-navbar-identity` estava declarado no `package.json`, mas não era executado por `Sprint 33 QA` nem pelos outros workflows consultados. Portanto, os quatro checks verdes anteriores não cobriam efetivamente o teste novo do guard.
- Atualizado `.github/workflows/sprint-33-qa.yml` para executar explicitamente `npm run test:rubi-navbar-identity`.
- Atualizado `.github/workflows/consumer-demo-homologation.yml`: após gerar `src/routeTree.gen.ts`, além da verificação preexistente de `consumer-homologation`, agora exige `grep -q 'hub-shop' src/routeTree.gen.ts`. Isso comprova registro gerado específico da rota RUBI Store; não altera arquivo gerado manualmente.
- Novo HEAD da #519: `1abbcafa9e110507d062c47c53ce2050d19d9e83`; PR continua Draft e base `main` `33f9003448cf560b4672e782d3f5171065628297`.
- No momento da consulta após as duas alterações, os quatro checks do novo SHA estavam `queued`: `consumer-demo`, `Install, build, TypeScript and lint`, `authenticated-local` e `qa`. Não declarar teste aprovado até conclusão same-head.
- Comentário registrado na #519 descrevendo as lacunas descobertas e os gates restantes. Sem review independente registrada.
- O teste adicionado continua sendo de helper/contrato estático; não prova componente React montado. Falta teste com Navbar montada e promises atrasadas de `has_role`, favoritos e notificações sob A→B, logout e unmount, verificando ausência de vazamento visual/persistido.
- **Pilar 01 permanece [~] parcial**; faltam CI no novo SHA, review independente, teste montado, inspeção visual/acessível mobile/tablet/desktop e revalidação após integração autorizada. Histórico permanece condicionado à validação RLS do Pilar 07.
- Nenhuma PR integrada à `main`, nenhuma migration, nenhuma escrita em produção ou Supabase.

## Pilar 07 — RLS confirmado e isolamento do cache de ContinueBrowsing (26/12/2026)
- Reauditada a `main`: migration `20261126020000_rubi_analytics_events_owner_scoped_read_and_least_privilege.sql` habilita RLS e cria policy `Users can view their own events` para `authenticated` com `USING (auth.uid() = user_id)`. A policy `Admin view analytics` não é removida, preservando a leitura Owner-scoped.
- A mesma migration remove aliases permissivos antigos de INSERT; usuário autenticado só insere eventos próprios; `anon` só insere eventos sem `user_id`; grants de tabela ficam mínimos (`anon` INSERT; `authenticated` SELECT/INSERT; `service_role` completo).
- O teste `rubi-analytics-privacy-hardening.test.mjs` verifica a migration e o smoke; `scripts/rubi-local-analytics-privacy-smoke.sql` em PostgreSQL descartável valida RLS ligado, policy pessoal, policy Owner, INSERT próprio, bloqueio de INSERT cruzado, INSERT anônimo sem atribuição e grants mínimos. O workflow E2E Four Profiles já executa esse smoke.
- A tabela `hidden_from_recently_viewed` também tem RLS e policy `Users manage own hidden recent products` com `auth.uid() = user_id` para USING/WITH CHECK, conforme migration `20260901020000_sprint33_search_and_recently_viewed.sql`.
- Apesar do RLS correto, `ContinueBrowsing` usava queryKey `['recently-viewed', limit]`, consultava sessão só no mount e não acompanhava troca/logout. Isso permitia reapresentação de cache anterior no mesmo QueryClient após mudança de identidade; é um risco de UI/cache, não uma falha demonstrada da policy.
- PR #513 branch `feat/consumer-home-resume-history-20261225`, novo HEAD `61a3136680090e66089f6fc3b4504d495089aaff`: queryKey inclui `userId`; execução depende de sessão resolvida; `onAuthStateChange` observa troca/logout; cache da identidade anterior é removido; leitura/ação de ocultar validam o usuário esperado; invalidação fica limitada à query daquela identidade.
- Adicionado contrato de regressão no arquivo existente `src/lib/rubi-consumer-history-event-contract.test.mjs`; esse arquivo já é executado pelo script `test:rubi-consumer-journey-contract` do Sprint 33 QA. Check `qa` do novo SHA estava queued na última consulta.
- Ainda falta E2E/React montado com conta A contendo histórico → troca para B/logout → comprovar que A não aparece nem permite ações na UI; testar B, re-login A, erro de rede e unmount. Não marcar Pilar 07 fechado até teste e integração autorizada/revalidação.


## PR #519 — validação dos próprios testes e geração de rota (26/12/2026)
- A inspeção dos logs do HEAD `0846ea0187f50b3d3f16675035bb2c7a1dfd7c5d` revelou que o script `test:rubi-navbar-identity` estava declarado, mas não era chamado pelos workflows. Corrigido em `.github/workflows/sprint-33-qa.yml` com step explícito.
- Em `.github/workflows/consumer-demo-homologation.yml`, após `npm run build`, adicionado `grep -q 'hub-shop' src/routeTree.gen.ts` além da verificação existente de `consumer-homologation`.
- Novo HEAD `1abbcafa9e110507d062c47c53ce2050d19d9e83`: na última consulta, `consumer-demo` e `Install, build, TypeScript and lint` estavam concluídos com sucesso; `qa` e `authenticated-local` ainda em execução. Aguardar os dois restantes no mesmo SHA.
- A suíte E2E Four Profiles não substitui teste montado da Navbar; o script puro do guard só passa a ter cobertura CI após a inclusão do step em Sprint 33 QA.
- PR permanece Draft, sem review independente; Pilar 01 permanece [~].

## Atualização de execução — #519 QA ampliada passou; E2E pendente (26/12/2026)
- No HEAD `1abbcafa9e110507d062c47c53ce2050d19d9e83`, check `qa` concluiu success e o step novo `Consumer Navbar identity and route contract regression` foi executado com success.
- `consumer-demo` concluiu success; a asserção específica `grep -q 'hub-shop' src/routeTree.gen.ts` passou após geração da árvore. TypeScript e ESLint do workflow também passaram.
- `Install, build, TypeScript and lint` concluiu success; no Sprint 33 QA, TypeScript, ESLint e Production build passaram.
- O único check restante na última consulta era `authenticated-local` / Four Profiles E2E, ainda `in_progress`. Não anunciar 4/4 até conclusão.
- PR #519 continua Draft e sem review independente. O teste aprovado é guard/helper + contrato estático; não equivale a teste React montado da Navbar nem homologação visual/acessível.
- PR #513 HEAD `61a3136680090e66089f6fc3b4504d495089aaff`: workflows `qa` e `Install, build, TypeScript and lint` foram disparados; `Install dependencies` ainda estava `in_progress` e os testes de histórico ainda não tinham começado na última consulta. Não declarar correção do cache aprovada.

## Atualização de execução — #519 totalmente verde e E2E ampliado de #513 (26/12/2026)
- PR #519 HEAD `1abbcafa9e110507d062c47c53ce2050d19d9e83`: quatro checks concluídos success (`consumer-demo`, `Install, build, TypeScript and lint`, `authenticated-local`, `qa`).
- E2E Four Profiles de #519 aceito: 18 test records, 0 unexpected, 0 skipped e 0 flaky; evidência sanitizada enviada e Supabase local descartável encerrado. Inclui perfis consumidor/lojista/parceiro/Master em mobile e desktop, onboarding/confirmação/segundo login, CRUD de catálogo, Story→oferta e limites de acesso.
- Teste `test:rubi-navbar-identity` foi efetivamente executado e passou; asserção pós-geração para `hub-shop` passou. Mesmo assim, não é teste React montado da Navbar.
- PR #519 permanece Draft, sem review independente e sem merge. Pilar 01 continua [~] parcial; faltam teste montado A→B/logout/unmount, revisão independente, homologação visual/acessível manual e revalidação na main após autorização.
- PR #513 HEAD atual `096b9aa9a3bb943a33388552c627d9a5cfb09f09`: foi ampliado o E2E de catálogo/histórico para provar a troca real de conta no mesmo browser/QueryClient: consumidor A abre produto e vê a prateleira; sessão é limpa; lojista B autentica e não pode ver o item de A na Home; consumidor A autentica novamente e recupera o próprio histórico antes da remoção.
- No novo SHA #513, `Sprint 33 QA` e `Hub V1 integration QA` estavam `in_progress`; `RUBI Local Authenticated E2E — Four Profiles` estava `pending`; `Install, build, TypeScript and lint` estava em progresso. O teste ampliado ainda não passou; aguardar CI same-head.
- PR #513 continua Draft. A policy RLS de analytics e a policy de itens ocultos já foram confirmadas na main, mas o Pilar 07 só fecha após CI/E2E, revisão e revalidação integrada autorizada.
- Nenhuma PR integrada à main; nenhuma migration, escrita em produção ou escrita em Supabase foi executada.

## Revisão crítica do artefato E2E e correção para troca de identidade na mesma SPA (26/12/2026)
- O HEAD anterior #513 `096b9aa9a3bb943a33388552c627d9a5cfb09f09` passou 3/3 checks e 18/18 test records, 0 unexpected/skipped/flaky. O artefato sanitizado foi baixado e inspecionado, não apenas o selo verde.
- A inspeção confirmou que o cenário de histórico estava dentro do spec `MASTER creates, publishes, edits and unpublishes a product visible in the consumer store`, porém o switch anterior limpava localStorage e usava `signIn`/`page.goto`; isso recarregava o documento e recriava o QueryClient. Assim, o E2E anterior não comprovava isolamento de cache React Query dentro da mesma SPA.
- Corrigido o teste na PR #513: `switchProfileInPlace` importa o singleton `supabase` já usado pela aplicação e executa `auth.signOut()` + `signInWithPassword()` no próprio contexto da página, sem `page.goto`/reload durante a troca.
- A prova aguarda resposta `analytics_events` filtrada pelo ID do perfil lojista B, exige que a prateleira não mostre o produto visto por A; em seguida troca de volta para A, aguarda a consulta de A e exige que a prateleira volte a exibir o próprio item. Os IDs autenticados são comparados com os fixtures locais esperados.
- Novo HEAD #513 `f156290c6329f4e3a5acb00e096283228f596e42`. No momento do registro, `qa` estava queued; ainda não havia evidência de execução do novo teste. Aguardar `authenticated-local`, build, TypeScript, ESLint e QA no mesmo SHA.
- O E2E 18/18 anterior permanece evidência do SHA antigo, não pode ser reutilizado para declarar aprovada a nova prova same-SPA. Pilar 07 permanece [~].
- PR #513 permanece Draft; nenhum merge, migration ou escrita em produção.

## Auditoria de dependência — Feed (#514/#515) (26/12/2026)
- PR #514 `fix/consumer-feed-auth-session-race-20261225`, HEAD `e85711184c4140dd9c715ef569c7f4de1bc7d63d`, base `main` `33f9003448cf560b4672e782d3f5171065628297`; checks `qa`, `Install/build/TypeScript/lint` e `authenticated-local` concluíram success. Sem review independente.
- #514 adiciona coordinator de versão/identidade e invalida respostas atrasadas, preserva produtos em refresh same-user e limpa no A→B/logout/unmount. Testes existentes exercitam o coordinator puro e contratos estáticos; não montam `FeedPage` nem forçam resposta real atrasada em browser.
- PR #515 `fix/consumer-feed-error-semantics-20261225`, HEAD `d9a2d8b4bdd0dffbc830cbb77a3f399d9e46cb4d`, base branch `fix/consumer-feed-auth-session-race-20261225` no SHA antigo `1e20566e6640ae1414dd06139ecc5df35b892fc1`; GitHub reporta mergeable=false e branch de base está atrás do HEAD atual de #514 `e85711184c4140dd9c715ef569c7f4de1bc7d63d`.
- #515 modifica `personalization.functions.ts`, `feed.tsx`, Home `index.tsx` e contratos. Checks do seu SHA antigo `authenticated-local` e `Install/build/TypeScript/lint` estão verdes; workflow `qa` não foi encontrado nesse SHA. Esses resultados não validam combinação atual com #514.
- Dependência correta: primeiro revisar e estabilizar #514; depois rebase/sincronizar #515 sobre HEAD atual de #514 e rodar todos os checks no novo SHA, preservando ambas as mudanças. Não integrar branches divergentes nem considerar #515 pronto.
- Lacunas comuns ainda abertas: teste de componente montado para eventos INITIAL_SESSION/TOKEN_REFRESHED/A→B/logout, resposta atrasada de A após B, retry e unmount; teste de UI distinguindo erro de backend, vazio real e falha auxiliar; mobile/tablet/desktop, teclado, leitor de tela e reduced-motion; review independente.
- Ambas as PRs Draft, sem reviews independentes e sem merge. Feed permanece [~].

## Correção de parsing e reexecução same-head — PR #513 (26/12/2026)
- O SHA `f156290c` falhou em ESLint e no E2E porque a asserção de URL na linha 315 do `scripts/rubi-local-authenticated.e2e.spec.mjs` continha uma expressão regular inválida (`Invalid regular expression flag`). O erro impediu o Playwright de executar a suíte; não constitui evidência de falha funcional do cache.
- Correção registrada em `fa20590d4330d8ec916cc719703ecdffb3ff1277`: comparação explícita `new URL(url).pathname === "/"`.
- CI do SHA corrigido: `Hub V1 integration QA` run `51990455887` e `Sprint 33 QA` run `51990455899` concluíram com sucesso; job `Install, build, TypeScript and lint` do primeiro workflow também concluiu com sucesso (TypeScript, ESLint e build). `RUBI Local Authenticated E2E — Four Profiles` run `51990455879` permanece no passo 67 (execução autenticada mobile/desktop). Resultados antigos não são reaproveitados.
- A PR continua Draft, sem review independente e sem merge. O teste só será considerado comprovado após o E2E same-head passar e o artefato confirmar A→B→A sem reload, com o mesmo QueryClient.

- Atualização de polling: no SHA `fa20590d`, QA e Hub integration verdes; TypeScript, ESLint e build verdes; E2E ainda executando a suíte dos quatro perfis. Ainda não há aprovação do teste A→B→A, pois o passo autenticado não terminou e o artefato sanitizado ainda não foi publicado.


## Atualização de execução — #513 contrato de histórico corrigido; CI novo SHA pendente (26/12/2026)
- No SHA `e8e914a1b613d8ed48ad392734a68ee654cbaa50`, o Sprint 33 QA falhou em 1/25 verificações na asserção da linha 159 de `rubi-consumer-history-event-contract.test.mjs`. Hub V1 integration QA e Four Profiles E2E concluíram success nesse mesmo SHA.
- A falha foi localizada no padrão de regex do teste: o arquivo continha escape duplicado para o trecho multiline. Corrigido para `[\\s\\S]` em novo commit `76ad708576414151455e8fc5416218b3ffa7f72e`.
- No novo SHA, os três checks foram disparados e estão queued: `qa`, `authenticated-local` e `Install, build, TypeScript and lint`. A correção ainda não está aprovada até todos terminarem com sucesso.
- O E2E Four Profiles anterior no SHA `e8e914a1` passou, mas não substitui a reexecução same-head. PR #513 permanece Draft e não integrada; Pilar 07 permanece [~].
- A branch `main` permanece no SHA `33f9003448cf560b4672e782d3f5171065628297`; nenhuma integração foi feita neste ciclo.


## Revalidação de dependências e estado do CI — Feed e histórico (26/12/2026)
- #513 HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`: os checks `qa`, `authenticated-local` e `Install, build, TypeScript and lint` foram vistos em `in_progress` na consulta mais recente. Não há conclusão same-head ainda.
- #514 permanece Draft, HEAD `e85711184c4140dd9c715ef569c7f4de1bc7d63d`, base main `33f9003448cf560b4672e782d3f5171065628297`. O coordinator de identidade/versão continua sendo a implementação que deve ser preservada no Feed.
- Comparação direta #514 HEAD vs #515 HEAD `d9a2d8b4bdd0dffbc830cbb77a3f399d9e46cb4d` retornou `diverged`, `ahead_by=21`, `behind_by=9`, merge-base `1e20566e6640ae1414dd06139ecc5df35b892fc1`. Portanto #515 não pode ser simplesmente retargeted/mesclada sobre #514: requer composição explícita dos cinco arquivos alterados e preservação do coordinator em `feed.tsx`.
- #515 continua Draft e não mergeable; seus checks antigos não validam a composição. Próximo passo seguro é criar uma branch de integração a partir do HEAD atual #514, aplicar apenas as mudanças sem conflito semântico de #515 (tratamento de erro/vazio e degradação de metadados), reaplicar UI de Feed sobre o coordinator e rodar toda a suíte no novo SHA. Não foi criada branch nem alterada PR neste ciclo.
- #518 permanece Draft; E2E anterior falhou em jornadas preexistentes além do fluxo de login, então não será atribuído o conjunto de falhas à mudança de login sem triagem por teste/causa.
- #519 permanece Draft; seus quatro checks e E2E 18/18 foram verdes no HEAD registrado, mas ainda faltam review independente, teste montado de Navbar e homologação visual/acessível. Não integrar por inferência.
- #503 permanece Draft e continua sendo o registro central; nenhuma das PRs acima foi integrada à main nesta execução.


## Inventário do menu consumidor e auditoria de navegação — referência visual recebida (26/12/2026)
- Opções vistas no preview: Feed de Descoberta, Produtos, Categorias, Ofertas, Em Alta, Video Commerce, Alertas, Favoritos, Meus Cupons, Perfil Neural, Centro de Comando e Desconectar.
- No código de Navbar da PR #519, destinos consumidores correspondentes existem no array de navegação: `/feed`, `/products`, `/categories`, `/deals`, `/trending`, `/videos`, `/alerts`, `/favorites`, `/my-coupons`, `/profile`; RUBI Store `/hub-shop`, Busca `/search` e Histórico `/history` também foram adicionados como destinos complementares.
- A opção `Centro de Comando` aparece condicionalmente quando `isOwner` é verdadeiro; não deve ser exposta a consumidor comum. `Desconectar` executa signOut e retorna para `/auth`.
- Ponto de homologação pendente: confirmar com teste de componente montado e revisão visual se o rótulo/experiência `Perfil Neural` deve continuar sendo apresentado como `Meu perfil` ou se há uma área neural distinta já prevista. Não criar nova rota sem auditoria de implementação existente.
- No PR #519, a proteção de respostas antigas usa `createIdentityRequestGuard`, com contratos para troca de conta, logout, unmount e supersessão de refresh. A cobertura atual é de helper + contrato estático; ainda falta teste do componente Navbar montado com auth/requests controlados.
- No PR #513, SHA `76ad708576414151455e8fc5416218b3ffa7f72e`: Sprint 33 QA e Hub V1 integration QA passaram; build/TypeScript/lint passou. O job `authenticated-local` ainda estava em andamento na última consulta; não declarar a PR aprovada até terminar e inspecionar o relatório sanitizado.
- Nenhuma alteração foi integrada à `main`; PR #503 segue como sprint mãe Draft.


## Marco de validação atingido — #513 histórico same-HEAD (26/12/2026)
- Commit validado: `76ad708576414151455e8fc5416218b3ffa7f72e`.
- Três checks same-HEAD concluídos com sucesso: `qa` (run `51994213008`), `authenticated-local` (run `51994213063`) e `Install, build, TypeScript and lint` (run `51994213009`).
- Artifact sanitizado `rubi-local-e2e-sanitized-evidence` (`17930586038`) inspecionado: 18 expected, 0 unexpected, 0 skipped, 0 flaky. Inclui jornadas mobile/desktop dos quatro perfis, novo consumidor com confirmação/onboarding e retorno ao Feed, Master CRUD e bloqueio de não-Owner, Story aprovado→produto→limite HTTPS autorizado e Story com revisão obsoleta oculto.
- O cenário A→B→A no mesmo SPA está dentro do teste Master CRUD; a inspeção do spec confirma troca via cliente Supabase singleton sem reload, consulta do histórico de B sem reutilizar item de A e retorno a A com o item de A novamente disponível. A cobertura não é um teste separado no relatório sanitizado.
- Status: evidência técnica de CI/E2E concluída para o SHA acima. PR #513 permanece Draft e Pilar 07 [~] até revisão independente, teste determinístico de resposta atrasada/logout/unmount e validação final após integração. Não declarar 100% nem integrar automaticamente.


## Meta desta rodada — navegação e descoberta de rotas (26/12/2026)
- Auditoria recursiva da árvore de arquivos na branch #519 confirmou arquivos de rota para todos os destinos consumidores do menu: `/`, `/feed`, `/products`, `/categories`, `/deals`, `/trending`, `/videos`, `/alerts`, `/favorites`, `/my-coupons`, `/profile`, `/hub-shop`, `/search` e `/history`.
- Nenhuma rota ausente foi encontrada nesse inventário. Isso confirma presença de arquivo, não garante renderização, permissão, refresh/deep-link, conteúdo correto nem experiência responsiva; esses itens seguem como critérios de teste.
- A árvore também confirma rotas adicionais de produto, categoria, coleção, bundle, creator/store e autenticação; não adicionar aliases/rotas duplicadas sem identificar lacuna real.
- Próximos testes da navegação: clicar cada destino como consumidor autenticado; verificar URL e conteúdo; abrir URL diretamente; atualizar a página; voltar/avançar; testar viewport mobile/tablet/desktop; confirmar que Centro de Comando continua invisível/inacessível para não-Owner; confirmar logout limpa estado privado.
- Evidência #513: 18/18 E2E no SHA `76ad708576414151455e8fc5416218b3ffa7f72e`, zero inesperados/skipped/flaky; PR permanece Draft até revisão independente e cobertura determinística adicional. Nenhuma mudança foi integrada à main.


## Meta de arquitetura do Feed — composição #514 + #515 (26/12/2026)
- Comparação dos diffs confirmou que #514 introduz `createRubiFeedRequestCoordinator` e integra o coordinator ao ciclo de autenticação em `src/routes/feed.tsx`; isso deve ser preservado integralmente para impedir que respostas antigas de outra conta atualizem a tela.
- #515 altera `src/lib/personalization.functions.ts` para degradar falhas auxiliares (mix config, preferências, recently shown, affinity) sem transformar falha de catálogo em lista vazia; falha de consulta do catálogo continua explícita. Também adiciona fallback de itens não vistos antes de reciclar itens vistos.
- #515 altera `src/routes/index.tsx` para distinguir carregamento, falha, vazio e retry da vitrine da Home. Essa melhoria pode ser incorporada sem substituir o coordinator do Feed.
- #515 altera `src/routes/feed.tsx` apenas na semântica da tela vazia/erro, mas o arquivo diverge da implementação coordenada de #514. A composição deverá reaplicar a apresentação de erro/vazio sobre a versão coordenada, preservando `begin(userId)`, `isCurrent(ticket.version)`, `identityChanged`, limpeza apenas em troca real de identidade, retry e unsubscribe.
- Os contratos de #515 incluem regex estáticos; devem ser complementados com testes comportamentais para erro real de catálogo, falha auxiliar, catálogo vazio, fallback de não vistos e troca de sessão durante resposta atrasada. Contrato textual isolado não prova comportamento.
- Não foi criada branch composta nesta rodada: o inventário confirmou os pontos de composição, mas a aplicação cega do patch sobre `feed.tsx` seria insegura. A integração segue bloqueada até implementação explícita e suíte completa same-HEAD.
- Meta desta rodada: diferenças semânticas entre as duas PRs mapeadas em quatro arquivos e regra de composição documentada. Estado: trabalho de preparação concluído; implementação composta ainda pendente.


## Atualização de validação — fechamento dos Pilares 01–03 (26/12/2026)

### Correção da estrutura oficial da matriz
- Corrigida a classificação deste checklist para **15 pilares principais + 5 melhorias/gates transversais**.
- Os dez temas complementares detalhados foram preservados como subcritérios dos cinco gates T1–T5; não são pilares independentes nem geram pontuação duplicada.
- Agrupamento: T1 identidade/sessão/privacidade/segurança/acessibilidade; T2 confiança/moderação/direitos de mídia; T3 pós-venda/entrega/direitos do consumidor/localização; T4 compartilhamento/aquisição/crescimento/relacionamento; T5 desempenho/resiliência/governança/observabilidade/voz do consumidor.

### Pilar 01 — Início e navegação
- #513 HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`: Sprint 33 QA, Hub V1 integration QA e Four Profiles E2E success no mesmo SHA; artefato sanitizado inspecionado com 18 expected, 0 unexpected, 0 skipped e 0 flaky. Evidência cobre continuidade Home/Feed e cenários autenticados mobile/desktop.
- #519 HEAD `1abbcafa9e110507d062c47c53ce2050d19d9e83`: quatro workflows success no mesmo SHA, incluindo E2E Four Profiles (18 expected, 0 unexpected/skipped/flaky) e Consumer Demo Homologation. A implementação protege respostas de identidade fora de ordem e expõe destinos de navegação existentes.
- Pendências obrigatórias: revisão independente; teste do componente Navbar montado (não apenas helper/contrato); homologação manual PM1 mobile/tablet/desktop; teclado/leitor de tela/reduced motion; deep-link/refresh/back/forward e autorização do Centro de Comando. #518 permanece com E2E anteriormente falho e requer triagem isolada antes de qualquer alegação de login fechado.
- Estado do Pilar 01: **PARCIAL**; CI de branch não equivale a integração nem a aceite visual/acessível.

### Pilar 02 — Feed e descoberta
- #514 HEAD `e85711184c4140dd9c715ef569c7f4de1bc7d63d` permanece como base de coordenação de requests por identidade/versão; #515 foi composto explicitamente sobre essa base, preservando o coordinator em `feed.tsx`.
- #515 HEAD atual `d049ab962fd60f5515ca24b4c5d54a08dd531b55`: Hub V1 integration QA success; Four Profiles E2E ainda in_progress na última consulta. Não reutilizar checks do SHA anterior.
- A composição distingue falha essencial do catálogo, vazio legítimo e degradação de metadados auxiliares; acrescenta retry e fallback de itens não vistos. Falta concluir E2E same-HEAD e inspecionar o artefato, revisão independente e testes comportamentais explícitos para erro/vazio/falha auxiliar/troca de identidade/resposta atrasada/retry.
- Estado do Pilar 02: **PARCIAL** até CI same-HEAD, review e homologação visual/acessível.

### Pilar 03 — Busca e categorias
- #504 HEAD atual `ec61d27a5606e9f4c9c7120daad840e5fd473e9f`: Sprint 33 QA e Hub V1 integration QA success; Four Profiles E2E ainda in_progress na última consulta.
- Busca mantém `products` e `hub_products` em seções separadas e reutiliza `search_history`; não foi criada tabela/migration nova.
- Corrigida a categoria “Em alta” que usava limiar arbitrário `product_count > 500`: agora é “Mais produtos”, ordenada por contagem real e nome como desempate. Teste de contrato e inclusão no Sprint 33 QA foram adicionados.
- Auditoria read-only confirmou ausência de campo de marca e de estoque/disponibilidade numérica em ambos os catálogos. Não simular esses filtros. Decisão de modelo + atualização dos importadores/editores canônicos + migration versionada + RLS/grants e testes em ambiente descartável são pré-requisitos antes de expor filtros reais.
- Ainda precisam ser provados filtros/ordenação completos, paginação, combinações, vazio/erro/retry, teclado, acessibilidade e homologação PM1 em mobile/tablet/desktop; revisão independente pendente.
- Estado do Pilar 03: **PARCIAL**.

### Limite de integração
Nenhuma PR dos Pilares 01–03 foi integrada à `main` nesta atualização. Nenhum merge foi executado e nenhuma escrita/migration em Supabase de produção foi realizada. O fechamento só pode ser declarado após implementação, CI same-HEAD, revisão independente, homologação visual/acessível, regressão e revalidação no SHA integrado. A integração na `main` continua sujeita à autorização explícita da usuária.


### Polling adicional same-HEAD — Pilares 02 e 03 (26/12/2026)
- #515 HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`: Hub V1 integration QA success; job `Install, build, TypeScript and lint` success (build, TypeScript e ESLint); Four Profiles E2E success. Artefato sanitizado `17930644794`: 18 expected, 0 unexpected, 0 skipped, 0 flaky. Continua Draft e depende de #514; evidência ampla de jornada não substitui testes específicos de erro/vazio/falha auxiliar/retry/troca de identidade, revisão independente e homologação visual/acessível.
- #504 HEAD foi atualizado depois da homologação anterior para `d40f365207ab7ca318b8e904878440185ea8d326`. O SHA anterior `ec61d27` tinha 3/3 checks e artefato E2E 18/18, mas isso **não valida** os novos commits. O novo HEAD adiciona contagem combinada dos catálogos, vazio específico do Marketplace, erro/retry da RUBI Store, ordenação por mais recentes e remoção da ordenação por popularidade não homologada; contratos adicionados ao Sprint 33 QA. CI do novo SHA estava queued/pending na última consulta.
- #504 permanece aberta, sem review independente ou merge. O schema continua sem marca/estoque nos dois catálogos; filtros correspondentes continuam bloqueados por decisão de modelo e implementação de dados reais.
- O commit documental `dbd1507a9c317c00c61f1d0cc6b2b220ad3cdd1e` corrige a matriz para 15 pilares + 5 gates transversais, mantendo os dez temas como subcritérios agrupados.


### Correções em validação — login genérico e busca (26/12/2026)
- #518: o E2E anterior no SHA `fe78c048` mostrou que o login genérico consumer-first desviava também retornos protegidos de `/wholesale`, `/partner/portal` e `/admin` para onboarding. A correção no HEAD `40426416cb93214a8875f3caa5aaef100371e643` preserva esses destinos internos protegidos sem conceder permissão; cada rota mantém sua própria autorização. Teste contratual atualizado. Auth return QA e Sprint 33 QA estavam em execução; Hub V1 e Four Profiles E2E aguardavam. Aguardar os quatro resultados same-HEAD; não atribuir sucesso ao SHA anterior.
- #504: o build no HEAD `d40f365` falhou por comentário inline que engoliu `return items` na consulta da RUBI Store. Corrigido no HEAD `875521dd6ad7f6f7594c449fcd5362a237aab621`. Os três workflows do novo SHA foram disparados e estavam queued/in_progress; nenhum resultado foi contado ainda.
- Nenhuma dessas correções foi integrada à `main`; ambas exigem validação same-HEAD, revisão independente e homologação visual/acessível.


### Refinamento de contratos de busca e login — polling (26/12/2026)
- #504 HEAD atual `da8d72b224970c92430f5fff66ddd59af5576a20`: removida a opção provisória “Mais recentes” porque a RPC fuzzy `search_products_fuzzy` não fornece `created_at`; não manter ordenação sem campo confiável. Popularidade também permanece removida enquanto a métrica de avaliações não tiver proveniência homologada. O contrato de busca agora exige apenas opções sustentadas pelos dados. Sprint 33 QA, Hub V1 e Four Profiles E2E foram disparados no SHA atual e estavam em execução/na fila na última consulta.
- #518 HEAD `40426416cb93214a8875f3caa5aaef100371e643`: Auth return flow QA e Sprint 33 QA success. Hub V1 integration QA e Four Profiles E2E ainda pending. A correção preserva retornos protegidos `/admin`, `/wholesale` e `/partner/portal` sem alterar autorização; esperar os dois gates pendentes.


### Pilar 01 — teste montado de navegação (26/12/2026)
- PR #519 HEAD `e227e8a26881ad3d4dc8bb222a22337924c9bc49`: adicionado Playwright em mobile e desktop para consumidor autenticado abrir o menu, encontrar RUBI Store/Buscar/Histórico, não visualizar Centro de Comando e navegar até `/search`. Os quatro workflows same-HEAD foram disparados e estavam queued/pending; nenhum resultado foi contado ainda.


### Pilar 03 — integridade semântica das categorias (26/12/2026)
- Nova inspeção encontrou o selo “Em alta” também em `CategoryCard`, baseado em `product_count > 500`. Removido no branch #504 junto com a lógica; o teste de contrato agora cobre a página e o card e impede a volta do limiar/selo sem métrica real.
- `get_categories_with_counts` agrega somente `products` com status active. A UI agora identifica os totais como produtos do Marketplace, sem sugerir que a contagem inclua `hub_products`. Os catálogos continuam separados.
- #504 HEAD atual `745dc7d46aa5444a8cf7831c532552aeb8a8bf27`; os workflows para esse SHA ainda não haviam aparecido na consulta imediatamente após o push. Os checks dos SHAs anteriores não aprovam estes commits.


### Polling de workflows — Pilares 01 e 03 (26/12/2026)
- #504 HEAD `745dc7d46aa5444a8cf7831c532552aeb8a3bf27`: Hub V1 integration QA success (build/TypeScript/ESLint) e Sprint 33 QA success; os contratos de histórico, ranking de categoria e erro/resultado da busca passaram, assim como TypeScript, ESLint e build final. Four Profiles E2E ainda in_progress; não contar como fechado até artefato same-HEAD ser inspecionado.
- #518 HEAD `40426416cb93214a8875f3caa5aaef100371e643`: Auth return flow QA, Sprint 33 QA e Hub V1 integration QA success; Four Profiles E2E ainda in_progress após correção dos destinos protegidos.
- #519 HEAD `e227e8a26881ad3d4dc8bb222a22337924c9bc49`: Sprint 33 QA, Hub V1 integration QA e Consumer Demo Homologation success; Four Profiles E2E ainda in_progress com o novo teste montado do menu mobile/desktop.
- O documento de closeout e o corpo da PR #503 foram alinhados para 15 pilares + cinco gates transversais; dez temas detalhados permanecem como subcritérios agrupados.


### Descoberta de allowlist E2E e filtro de origem — 26/12/2026
- #518: o artefato 18/18 do HEAD anterior `ad5b639` passou os cenários previamente selecionados, mas não incluía o teste recém-adicionado de login genérico sem `audience`/`returnTo`, porque o workflow E2E aplica `--grep` com allowlist explícita. A allowlist e o harness foram corrigidos para selecionar e exigir o teste. HEAD `faf6a9d`; a nova rodada precisa provar o caso adicional.
- #519: a mesma inspeção identificou que o cenário de navegação montada do Navbar não estava na allowlist E2E. Workflow e harness agora exigem `consumer can reach Store, Search and History without seeing Master controls`. Também foram corrigidos os dois placeholders do Navbar para não prometer pesquisa por marca. HEAD `7ba94a6`; nova rodada pendente.
- #504: adicionado filtro de origem Todas / Marketplace / RUBI Store sem mesclar catálogos, desativando a consulta da origem não selecionada; estado vazio específico para Store-only; “Limpar” restaura Todas. Teste de contrato atualizado. HEAD `cd2e472`; aguardar nova CI e E2E same-HEAD.


### E2E funcional dos filtros de busca — Pilar 03 (26/12/2026)
- #504 acrescentou Playwright mobile/desktop para login de consumidor, validação de filtros de categoria/preço/origem, pesquisa sem resultados, alternância Marketplace → RUBI Store, estado vazio próprio e reset para Todas as origens. O nome do teste foi adicionado à allowlist `--grep` e ao harness que verifica seleção pelo workflow.
- HEAD #504 `1b579997917e09ce5d0096c450b94495784dbb84`; checks same-HEAD aguardando. A execução anterior falhou no build por sintaxe JSX no bloco Store, corrigida em `6500f71`; não usar resultados antigos como aceite.


### Verificação de allowlist — correção final de seleção de E2E (26/12/2026)
- #519: o teste de navegação montada foi reintroduzido no spec do branch após identificar que havia sido perdido numa atualização concorrente. HEAD `6f2bfea`; a allowlist e o harness já exigem o teste. Aguardando quatro gates.
- #518: a allowlist e o harness agora selecionam o teste de login genérico existente sem `audience`/`returnTo`. HEAD `faf6a9d`; Auth return flow, Sprint 33 e Hub V1 success; E2E aguardando execução/artefato do caso adicional.
- #504: filtro de origem com teste Playwright mobile/desktop selecionado explicitamente no `--grep`, mais contrato no harness. HEAD `1b57999`; Sprint 33 e Hub V1 em execução, E2E pending. O build falho do SHA anterior foi corrigido antes deste HEAD.
