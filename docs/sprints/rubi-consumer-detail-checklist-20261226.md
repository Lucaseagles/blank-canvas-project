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
| 01 Início e navegação | Principal | [~] | #513, #519 | #513 HEAD `76ad708`: build/TS/lint, Sprint 33, Hub V1 e Four Profiles E2E success; #519 HEAD `f4e1332`: build/TS/lint, Sprint 33 e Hub V1 success; Four Profiles E2E ainda em execução com 13 destinos, deep link, refresh e voltar/avançar | Aguardar E2E same-HEAD; validar no novo SHA a rota `/comprar` adicionada com reuso do mesmo `ConsumerHome`; revisão independente, homologação visual PM1 e acessibilidade manual; revalidar integrado |
| 02 Feed e descoberta | Principal | [~] | #514, #515 | #514 HEAD `f9e56f6`: Sprint 33 QA, Hub V1 integration QA e Four Profiles E2E concluídos com sucesso no mesmo SHA; E2E local criou Supabase descartável, aplicou migrations, executou smoke PostgreSQL e 4 perfis mobile/desktop. #515 HEAD `b93e38d`: nenhum workflow associado ao SHA atual. A branch #515 contém fixture Marketplace Feed, smoke SQL, teste de contrato e cenário Playwright de falha/retry, mas esses passos não aparecem no workflow de `main`/base #514; portanto não há evidência de execução deles. | Review independente de #514; após integração autorizada da dependência, rebasear #515 e obter execução same-HEAD que mostre fixture seed, smoke SQL, cenário Feed retry e cleanup; homologação visual/a11y e revalidação na main |
| 03 Busca e categorias | Principal | [~] | #504 | #504 HEAD `3c2ed80`: 4/4 gates verdes no mesmo SHA (build/TS/lint, Sprint 33, Hub V1, schema audit); Four Profiles E2E 22/22, 0 falhas/skips/flaky; busca preserva catálogos, limpa histórico owner-only, sugestões Store e resultados progressivos | Revisão independente, homologação visual/a11y e integração autorizada/revalidação na main; marca/estoque/newest/popularity permanecem bloqueados por ausência de dados/contrato confiável |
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


### Acessibilidade dos controles de busca — Pilar 03 (26/12/2026)
- #504: pesquisa, preço mínimo, preço máximo e ordenação receberam nomes acessíveis explícitos (`aria-label`); contrato de regressão exige os quatro. O E2E mobile/desktop de origem de catálogo e estados vazios está selecionado no workflow e no harness. HEAD mais recente `6d53e5d`; aguardando nova rodada same-HEAD.


### CI same-HEAD — atualização de gates (26/12/2026)
- #519 HEAD `6f2bfea5bd1fc25fa365a9adb7538e5b361d6039`: Sprint 33 QA, Hub V1 integration QA e Consumer Demo Homologation success; Four Profiles E2E ainda pending/na fila. O spec de navegação montada e a allowlist/harness estão no SHA.
- #518 HEAD `faf6a9d01931ecf7a056f71616160938ce9281e8`: Auth return flow QA, Sprint 33 QA e Hub V1 success; Four Profiles E2E em execução local. A allowlist/harness selecionam o teste genérico sem `audience`/`returnTo`.
- #504 HEAD `6d53e5d5d01dd18a76b6e5a7fb153cfe2a98f147`: Sprint 33 QA e Hub V1 em execução (sem falha reportada no último polling); E2E pending. O teste de origem do catálogo e rótulos acessíveis estão no SHA.


### Determinismo do E2E de busca — Pilar 03 (26/12/2026)
- #504: termo de busca sem resultados agora é único por execução para impedir colisão com catálogo/histórico real e tornar o teste Marketplace → RUBI Store reproduzível. HEAD atualizado `31959bb`; nova rodada same-HEAD pendente.


### Semântica visual do ranking de categorias — Pilar 03 (26/12/2026)
- #504: substituído o ícone `TrendingUp` por `ArrowDownWideNarrow` no botão “Mais produtos”, para não sugerir popularidade/tendência que não é medida. Teste de contrato exige o ícone neutro e impede `TrendingUp`. HEAD `f18b8d7`; revalidar tudo no SHA final.


### Pilar 01 — login genérico confirmado (26/12/2026)
- #518 HEAD `faf6a9d01931ecf7a056f71616160938ce9281e8`: Auth return flow QA, Sprint 33 QA, Hub V1 integration QA e Four Profiles E2E success no mesmo SHA. Artefato E2E `17932760373`: **20 expected, 0 unexpected, 0 skipped, 0 flaky**. Os dois cenários novos `existing consumer without audience or returnTo goes directly to Feed` passaram em mobile e desktop.


### Ajuste de role no E2E da Navbar — Pilar 01 (26/12/2026)
- #519: corrigidas as asserções do teste montado para reconhecer destinos do Sheet como `link` (o componente `Button asChild` renderiza o `Link` como âncora), não como `button`. HEAD atualizado `7a43e13`; nova execução same-HEAD obrigatória.


### Pilar 03 — CI de aplicação e contratos concluídos, E2E pendente (26/12/2026)
- #504 HEAD `f18b8d79a7ba6d0df14608a7f3853b4823d9c484`: Sprint 33 QA success e Hub V1 integration QA success. Passaram contratos de histórico, ranking de categorias e busca/erro da RUBI Store, TypeScript, ESLint, geração de rotas e production build. Four Profiles E2E permanece pending/na fila; não marcar Pilar 03 como concluído antes do artefato same-HEAD com o novo filtro de origem.


### Pilar 01 — locator do E2E corrigido após evidência real (26/12/2026)
- #519: o run do HEAD `6f2bfea` falhou nas verificações do menu porque as opções do Sheet são âncoras (`role=link`), não botões. A primeira correção ajustou o fluxo principal, mas o teste dedicado ainda tinha locators antigos. Todas as oito referências de destino no spec foram alinhadas para `link` (zero locators `button` para RUBI Store/Buscar/Histórico). HEAD atual `a69375f`; nova rodada completa obrigatória.


### Pilar 03 — combinações e reset dos filtros no browser (26/12/2026)
- #504: o E2E mobile/desktop agora altera categoria (quando disponível), preço mínimo, preço máximo e ordenação, depois alterna a origem Marketplace/RUBI Store e verifica o reset completo para valores padrão. HEAD atualizado `efffa0b`; reexecutar todos os gates e conferir o artefato same-HEAD.


### Pilares 01/02 — correção de privacidade e semântica de “Em Alta” (26/12/2026)
- Auditoria cruzada do Navbar com a policy `20261126020000_rubi_analytics_events_owner_scoped_read_and_least_privilege.sql` confirmou que `analytics_events` é legível apenas pelo próprio usuário autenticado; não existe leitura global para consumidor. A página `/trending` anunciava “interações globais” e, sem eventos, usava `rating` como fallback de popularidade — ambos incorretos.
- #504: `/trending` foi convertido em “Seu interesse recente”: lê apenas `product_id` dos eventos do próprio `user_id` nas últimas 72h, remove fallback de rating, mantém ordenação pela contagem pessoal e apresenta estados de visitante, vazio, erro/retry e resultados. Contrato e E2E mobile/desktop foram adicionados; o E2E é selecionado no `--grep` e exigido pelo harness.
- #519: item do Navbar renomeado de “Em Alta” para “Seu interesse”, com ícone Heart; teste canônico protege o rótulo. Nenhuma consulta global foi adicionada e nenhuma policy/RLS foi ampliada.

- #504 HEAD final da rodada `7b22527ada5d5ad9f63f5a8c1bdadc0eb7baada1`; inclui a rota pessoal, contrato sem claims globais e E2E selecionado. Nova CI same-HEAD pendente.
- #519 HEAD `5409b3a51afb10e2ba13b2a2524f47362730698b`; Navbar aponta para “Seu interesse” e o contrato protege o rótulo. Sprint 33, Consumer Demo e E2E em execução/na fila; Hub V1 pendente.


### CI após correção de atividade pessoal — polling (26/12/2026)
- #504 HEAD `7b22527ada5d5ad9f63f5a8c1bdadc0eb7baada1`: inclui busca/origem/combinações, labels acessíveis, ranking de categorias sem ícone de tendência e `/trending` transformada em histórico pessoal com policy owner-scoped. Sprint 33, Hub V1 e Four Profiles E2E iniciados; sem resultado same-HEAD ainda.
- #519 HEAD `5409b3a51afb10e2ba13b2a2524f47362730698b`: Navbar “Seu interesse” com Heart; Consumer Demo Homologation success; Sprint 33/E2E em execução e Hub V1 pending.

- #519 HEAD `5409b3a51afb10e2ba13b2a2524f47362730698b`: Sprint 33 QA e Consumer Demo Homologation success; Hub V1 pending; Four Profiles E2E em execução local descartável. Esperar artefato same-HEAD com o menu e “Seu interesse”.


### Pilar 03/02 — Sprint 33 QA no HEAD com histórico pessoal (26/12/2026)
- #504 HEAD `7b22527ada5d5ad9f63f5a8c1bdadc0eb7baada1`: Sprint 33 QA success, incluindo contratos de histórico de busca, ranking de categorias e estados de busca/Store, além de TypeScript, ESLint e build de produção. Hub V1 e Four Profiles E2E seguem em execução no mesmo SHA.

- Para evitar duplicar o Histórico cronológico, “Seu interesse recente” agora aponta explicitamente para `/history` como linha do tempo completa; a nova seção é apenas resumo pessoal ordenado por interações nas últimas 72h. Contrato protege essa distinção. #504 HEAD atualizado `2a35620`; nova CI same-HEAD pendente.


### Pilar 01 — Navbar E2E aprovado (26/12/2026)
- #519 HEAD `5409b3a51afb10e2ba13b2a2524f47362730698b`: Sprint 33 QA success, Consumer Demo Homologation success e Four Profiles E2E success. Artefato `17933231604`: **20 expected, 0 unexpected, 0 skipped, 0 flaky**; cenários mobile e desktop confirmam destinos RUBI Store/Buscar/Histórico, ausência do Centro de Comando para consumidor e navegação até `/search`. Hub V1 permanece pending/na fila; revisão independente ainda não realizada.


### Pilar 03/02 — E2E de busca e interesse pessoal aprovado (26/12/2026)
- #504 HEAD `7b22527ada5d5ad9f63f5a8c1bdadc0eb7baada1`: Four Profiles E2E success. Artefato `17933356202`: **22 expected, 0 unexpected, 0 skipped, 0 flaky**. Passaram em mobile e desktop os testes de origem de catálogo com combinação/reset de filtros e a privacidade do interesse recente (visitante vs consumidor autenticado, sem ranking global).
- O HEAD atual `2a35620` acrescenta somente link explícito para o Histórico completo e teste que distingue resumo de interesse da linha do tempo; precisa da rodada same-HEAD para fechar.


### Pilar 03/02 — gates técnicos do HEAD atual (26/12/2026)
- #504 HEAD `2a356207cea73471aa97001ce6277d597c84c2ce`: Sprint 33 QA e Hub V1 integration QA success. Contratos de histórico de busca, categorias e semântica de busca/Store passaram; TypeScript, ESLint, geração de rotas e build de produção também success. Four Profiles E2E está em execução no mesmo SHA para validar o link de Histórico adicionado à página de interesse pessoal.


### Pilar 01 — PR #519 tecnicamente validada (26/12/2026)
- HEAD `5409b3a51afb10e2ba13b2a2524f47362730698b`: **4/4 gates success** (Sprint 33 QA, Consumer Demo Homologation, Four Profiles E2E, Hub V1 integration QA). Artefato `17933231604`: **20/20 expected, 0 unexpected, 0 skipped, 0 flaky**. Revisão independente e integração à main ainda pendentes; permanece azul (PR), não verde (main).


### Pilares 01 e 02 — revalidação de filhos existentes (26/12/2026)
- #513 HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`: Sprint 33 QA, Hub V1 integration QA e Four Profiles E2E success (3/3). Artefato anterior validado 18/18; revisão independente e integração ainda pendentes.
- #515 HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`: Hub V1 integration QA e Four Profiles E2E success (2/2). A branch contém a coordenação de identidade da #514 e estados de erro/vazio do Feed; revisão independente, Sprint 33 gate (não disparado neste SHA) e integração ainda pendentes.

- #519 Hub V1 integration QA também concluiu success no HEAD `5409b3a51afb10e2ba13b2a2524f47362730698b`; portanto a PR #519 está 4/4 gates verdes e tecnicamente validada, aguardando review independente e integração autorizada.


### Pilar 03 — PR #504 tecnicamente validada (26/12/2026)
- HEAD `2a356207cea73471aa97001ce6277d597c84c2ce`: **3/3 gates success** (Sprint 33 QA, Hub V1 integration QA, Four Profiles E2E). Artefato `17933342470`: **22 expected, 0 unexpected, 0 skipped, 0 flaky**. Mobile/desktop aprovou filtros combinados e reset, origem sem mesclar catálogos, estados vazios, privacidade do interesse pessoal e link para Histórico completo. Revisão independente e integração à main ainda pendentes; permanece azul (PR), não verde (main).

- Confirmação final #504: Four Profiles E2E success no HEAD `2a356207cea73471aa97001ce6277d597c84c2ce`; agora 3/3 gates verdes e artefato 22/22. Pilar 03 tecnicamente validado no branch, ainda sem review independente ou integração à main.


### Pilar 01 — cobertura integral dos destinos do menu (26/12/2026)
- #519: ampliei o E2E mobile/desktop para validar os 13 destinos do menu do consumidor: Feed, Achadinhos, RUBI Store, Buscar, Categorias, Ofertas, Seu interesse, Vídeos, Alertas, Favoritos, Histórico, Meus Cupons e Meu perfil; também confirma ausência de Centro de Comando e navega para Busca. Contrato exige os 13 itens. HEAD `263a60a`; nova CI same-HEAD pendente.

- Ampliação final #519: além de conferir os 13 links, o E2E navega realmente por cada rota (Feed, Achadinhos, RUBI Store, Busca, Categorias, Ofertas, Seu interesse, Vídeos, Alertas, Favoritos, Histórico, Meus Cupons e Perfil), retornando ao Feed para continuar o percurso. HEAD `77b86d2`; nova CI/E2E same-HEAD obrigatória.


### Pilar 03 — limpar histórico de busca com RLS próprio (26/12/2026)
- Lacuna do item 80 identificada: histórico de busca era lido/inserido por usuário, mas não havia exclusão explícita. #504 adiciona migration `20261226120000_rubi_consumer_search_history_delete_policy.sql` com DELETE somente para `authenticated` e `auth.uid() = user_id`, revogando DELETE de PUBLIC/anon. A UI adiciona botão acessível “Limpar histórico de buscas”, estados de sucesso/erro e refresh de sugestões; contrato e E2E verificam ação de consumidor. HEAD atual aguardando nova CI.


### Pilar 03 — sugestões multicatálogo e limpeza de histórico (26/12/2026)
- Sugestões de busca agora combinam histórico pessoal, títulos de `products` e títulos do catálogo `hub_products` por `getRetailHubCatalog()` (somente ofertas verificadas/ativas), degradando a parte Store sem derrubar as sugestões restantes.
- O clear history usa migration `20261226120000...` com DELETE owner-only, UI de sucesso/erro e E2E. HEAD atualizado `2a1b417`; nova CI e E2E same-HEAD pendentes.


### Pilar 03 — carregamento progressivo dos resultados (26/12/2026)
- Busca revela 20 itens por vez com “Mostrar mais” independente para Marketplace e RUBI Store, reiniciando a janela ao alterar termo, categoria, preço, ordenação ou origem. Mantém catálogos separados e respeita os limites atuais das consultas (100 Marketplace / 60 Store); não declara paginação de servidor. Contrato de regressão incluído. #504 HEAD `a53d7eb`; revalidar CI/E2E.


### Bloqueios honestos remanescentes — Pilar 03 (26/12/2026)
- **Marca:** continua não implementada. `products` e `hub_products` não possuem coluna `brand`, e não foi validada uma fonte canônica nos importadores/editors. Não simular marca via título/metadata nem mostrar filtro que não funciona. Exige decisão de modelo e origem de dados antes de migration + atualização dos dois fluxos de cadastro/importação.
- **Disponibilidade/estoque:** os resultados públicos já excluem registros inativos/rascunho; não existe quantidade de estoque confiável em nenhum dos dois catálogos. Não oferecer filtro “em estoque” sem fonte real. A consulta atual equivale a catálogo publicado/ativo, não a saldo de estoque.
- **Ordenação:** relevância (RPC) e preço asc/desc estão suportados. “Mais recentes” e “popularidade” foram removidos porque a RPC não fornece `created_at` e não há métrica de popularidade validada.
- **Paginação:** existe carregamento progressivo client-side de 20 em 20, dentro dos limites atuais de 100 Marketplace / 60 Store; paginação server-side/infinite scroll não foi afirmada nem validada.

- Correção do build após o carregamento progressivo: a primeira edição produziu JSX adjacente inválido; o bloco Marketplace/Store foi agrupado em contêineres próprios. HEAD #504 `e035099`; nova CI same-HEAD em andamento.


### Atualização de validação — 26/12/2026, 17:37 BRT
- **P01:** #513 permanece validada no SHA `76ad708576414151455e8fc5416218b3ffa7f72e` (build/TS/lint, QA e Four Profiles E2E success). #519 ampliou o aceite para navegação real em 13 destinos do menu; falhas de contrato identificadas e corrigidas. Novo SHA `bfa8208e81f708d633cf35567d1d5e618e189812`, CI/E2E same-SHA em andamento. Ainda falta revisão independente e homologação visual/acessibilidade.
- **P02:** #514 coordenador de requisições foi composto com #515. #515 SHA `d049ab962fd60f5515ca24b4c5d54a08dd531b55`: build/TS/lint e Four Profiles E2E success, Hub V1 integration QA success; sem integração à main. A rodada deve ser reexecutada após revisão independente.
- **P03:** #504 SHA `3c2ed80a48fd46d7e17f14a02430ee869edf3bf1`. Correção do seletor de reset do filtro após ambiguidade no E2E; schema snapshot audit success; Sprint 33, Hub V1 e E2E em andamento. A rodada anterior no SHA `e035099` teve falha E2E por seletor ambíguo, agora corrigido. Marca/estoque real continuam bloqueados por ausência de colunas/fontes confiáveis; newest/popularity não são anunciados sem contrato/métrica.
- **Gate geral:** nenhum dos três pilares está declarado concluído/integrado em main. Não houve merge nem escrita em Supabase de produção. Permanecem exigidos CI same-SHA, revisão independente, acessibilidade/visual manual e integração autorizada; Copy 02 não iniciada.

- #519 segunda correção do contrato: Favoritos também é label dinâmico com contador; teste agora valida a template string e não uma string estática impossível. Novo HEAD `b634a4d`; nova CI/E2E same-SHA pendente.

- #519 endurecimento do E2E: além do label dinâmico Favoritos, cada retorno ao Feed agora aguarda `networkidle`, confirma o botão de menu e só então reabre. Isso elimina a corrida de hidratação que causou `getByRole('dialog')` ausente na execução anterior. Novo HEAD `30ecb49`; nova CI/E2E same-SHA pendente.

- #519 cobertura de navegação completa: além de percorrer os 13 links, o E2E abre `/history` diretamente, recarrega a página e verifica voltar/avançar entre `/profile` e `/history`. HEAD `f4e1332`; a rodada anterior foi superada e deve ser ignorada para aceite.


### P01 — verificação do endereço da porta do consumidor
- A rota de entrada canônica encontrada em `main` é `/` (`src/routes/index.tsx`, `ConsumerHome`), com CTA para `/feed`, login e cadastro de consumidor. Não foi encontrada rota `/comprar` no inventário de rotas consultado. Como a arquitetura definida prevê a porta “Comprar” do consumidor, isso precisa ser resolvido explicitamente: manter `/` como endereço canônico com alias `/comprar`, ou promover `/comprar` a rota canônica sem duplicar a Home. Não vou criar redirecionamento/rota por suposição, pois um alias que redirecione para `/` pode não satisfazer a arquitetura desejada.

- **Fechamento técnico de branch #504:** SHA `3c2ed80a48fd46d7e17f14a02430ee869edf3bf1` tem 4/4 checks verdes no mesmo commit. E2E sanitizado `17934124919`: 22 expected, 0 unexpected, 0 skipped, 0 flaky. P03 permanece [~], não [x], até review independente, homologação visual/a11y e integração autorizada/revalidação na main. Limitações de marca/estoque/newest/popularity documentadas.


### Atualização consolidada — 26/12/2026, 17:48 BRT
- #519 continua no SHA `f4e1332e831136f74a3d95296aed7e48618f52d7`; build/TS/lint, Sprint 33 e Hub V1 estão verdes. Four Profiles E2E ainda está em execução. Não aceitar SHA anterior como substituto.
- #515 continua no SHA `d049ab962fd60f5515ca24b4c5d54a08dd531b55`; build/TS/lint, Hub V1 e Four Profiles E2E passaram. O coordenador de identidade #514 está presente na mesma branch. Sem review independente.
- #504 continua tecnicamente validada no SHA `3c2ed80a48fd46d7e17f14a02430ee869edf3bf1`: 4/4 checks e E2E 22/22. A frase anterior “fechar E2E same-HEAD” foi corrigida: agora restam review, visual/a11y e integração.
- A porta `/comprar` ainda não existe como rota explícita; a Home de consumidor atual é `/`. É uma lacuna arquitetural de P01, não algo que deva ser ocultado por um redirecionamento improvisado.
- Nenhuma PR foi mesclada; nenhum dado/migration foi aplicado em Supabase de produção. Os três pilares continuam em andamento, sem declarar conclusão global.

### P01 — rota explícita Comprar implementada, validação pendente
- #519 passou a exportar `ConsumerHome` da rota `/` e criou `src/routes/comprar.tsx`, reutilizando o mesmo componente sem duplicar a Home. A rota raiz permanece compatível.
- Contrato garante que `/comprar` existe e importa o mesmo componente; E2E mobile/desktop abre `/comprar` e verifica o hero.
- Novo HEAD #519 `dc48185`; rota compartilhada `/comprar`, logo e primeiro item do menu apontam para Comprar; metadados próprios; harness e grep CI alinhados ao cenário E2E de 14 destinos. Build, geração da route tree e E2E same-SHA ainda precisam passar. O SHA anterior `f4e1332` não cobre esta mudança.

- P01 ligação da marca: logo da Navbar aponta para `/comprar`; contrato automatizado impede regressão para `/`. Novo HEAD `083ebf5`.

- P01 porta “Comprar” no menu: adicionada como primeiro destino; logo também abre `/comprar`. E2E percorre 14 destinos em mobile/desktop. HEAD `ca0b578`; nova CI same-SHA pendente.

- Correção preventiva de regex no teste de destino do logo: escape correto de `/comprar`. Novo HEAD `f649893`; build/TS/lint e E2E devem ser reexecutados neste SHA.

- Metadados SEO da rota `/comprar`: título e descrição específicos adicionados, sem duplicar a implementação visual. HEAD `00ce369`; validação same-SHA pendente.

- E2E P01: lista de visibilidade inicial agora exige explicitamente “Comprar” e o teste nomeia/cobre todos os 14 destinos. HEAD `a18e6bc`; aguardar nova CI/E2E.

- Validação parcial #519 no HEAD `a18e6bc`: instalação e build concluídos com sucesso; geração da route tree e verificação do registro de `/comprar` passaram. TypeScript/ESLint e E2E ainda pendentes.

- CI #519 detectou contrato de harness desatualizado após renomear o teste de navegação: atualizados `rubi-local-auth-e2e-harness.test.mjs` e o `--grep` do workflow para executar o cenário “all 14 destinations including Comprar”. HEAD `dc48185`; reexecutar build/QA/E2E same-SHA.

- Revalidação após correção do harness #519: HEAD `dc481852`; Sprint 33, Consumer Demo Homologation e Hub V1 estão executando; Four Profiles E2E aguardando fila. Nenhum resultado anterior substitui esta execução.

- No HEAD #519 `dc481852`, a homologação de Consumer Demo confirmou geração de rotas/build e TypeScript success; Hub V1 está em TypeScript após regressões iniciais verdes; Sprint 33 ainda instalando dependências; E2E ainda em fila.

- #519 Consumer Demo Homologation concluída com success no HEAD `dc481852`; build/route generation e TypeScript passaram. Hub V1 continua em andamento e Sprint 33 também; Four Profiles E2E ainda pendente.

- #519 Hub V1 integration QA concluída com success no HEAD `dc481852`: regressões, TypeScript e ESLint verdes. Sprint 33 ainda no build inicial; Four Profiles E2E ainda pendente.

- #519 Sprint 33 QA: regressões e TypeScript passaram; ESLint em execução, build de produção pendente. E2E ainda aguardando.

- #519 Sprint 33 QA concluída com success no SHA `dc481852`: todos os contratos/regressões, TypeScript, ESLint e production build verdes. Restam Four Profiles E2E same-SHA e review independente.

- **Status consolidado #519 no HEAD `dc481852f70ba6f6e5a53a2c40684e3730f6dc3d`:** Consumer Demo Homologation success; Hub V1 success; Sprint 33 success (build, TypeScript, ESLint e production build); authenticated Four Profiles E2E está pendente na fila. Mergeable=true; ainda sem review independente. #513/#514/#515/#504 continuam com seus gates anteriores verdes, mas sem integração à main.


### Snapshot de auditoria — 26/12/2026, conferência posterior
Esta seção substitui qualquer status anterior conflitante apenas para o estado dos HEADs listados abaixo; os registros anteriores permanecem como histórico das rodadas.

| PR | Pilar/escopo | HEAD consultado | Checks no HEAD consultado | Review independente | Situação |
|---|---|---|---|---|---|
| #503 | Orquestração e checklist | `afcd0e51e62a6be6711a46fc66fd3cbb69dce533` | `qa` success | Nenhuma | Draft; checklist não equivale a aceite dos pilares |
| #504 | 03 — busca/categorias | `3c2ed80a48fd46d7e17f14a02430ee869edf3bf1` | authenticated-local, build/TS/lint, production-catalog-audit e qa: success | Nenhuma | Aberta; branch tecnicamente validada, integração e homologação manual pendentes |
| #511 | Suporte persistente (relacionado a 01) | `4a922b6d4b76046edaf0953f941063c07b82f142` | authenticated-local, build/TS/lint e qa: success | Apenas COMMENTED pelo próprio autor | Aberta; não é review independente |
| #513 | 01/02 — continuidade da navegação | `76ad708576414151455e8fc5416218b3ffa7f72e` | authenticated-local, qa e build/TS/lint: success | Nenhuma | Draft; integração pendente |
| #514 | 02 — isolamento de sessão | `e85711184c4140dd9c715ef569c7f4de1bc7d63d` | authenticated-local, qa e build/TS/lint: success | Nenhuma | Draft; dependência de composição com #515 |
| #515 | 02 — estados do Feed | `d049ab962fd60f5515ca24b4c5d54a08dd531b55` | authenticated-local e build/TS/lint: success; check `qa` não presente no HEAD consultado | Nenhuma | Draft; depende da sequência segura #514 → #513 → rebase/revalidação |
| #516 | 02/15 — opt-out de prova social | `8259ace48aa63755fea1ba2a3d7a1a245f7dedb4` | authenticated-local, qa, build/TS/lint e production-catalog-audit: success | Nenhuma | Draft; revisão de grants e integração pendentes |
| #517 | Segurança compartilhada | `abfdad8978954093e321bf466135e7d8e9d7b40b` | authenticated-local, qa, build/TS/lint e production-catalog-audit: success | Nenhuma | Draft; revisão e integração pendentes |
| #518 | 01 — retorno ao Feed após login | `faf6a9d01931ecf7a056f71616160938ce9281e8` | authenticated-local, build/TS/lint, validate e qa: success | Nenhuma | Draft; revisão e integração pendentes |
| #519 | 01 — Navbar e porta Comprar | `dc481852f70ba6f6e5a53a2c40684e3730f6dc3d` | authenticated-local, build/TS/lint, consumer-demo e qa: success | Nenhuma | Draft; revisão e integração pendentes |

**Conclusões desta conferência**
- Nenhuma das PRs acima está integrada à `main`; o SHA de produção/código canônico deve ser novamente consultado antes de qualquer aceite.
- Checks verdes são evidência de branch, não de integração. Não marcar os pilares 01, 02 ou 03 como [x].
- #515 não tem todos os gates no HEAD consultado: falta disparar/confirmar `qa` após a sequência de integração/rebase prevista. Não reutilizar checks de outro SHA.
- Os pilares 01 e 02 ainda precisam de homologação visual e acessível manual, incluindo tablet, teclado, foco, leitor de tela, contraste e reduced-motion. O Pilar 02 também precisa de prova comportamental montada para resposta atrasada A→B/logout/unmount e retry.
- O Pilar 03 tem evidência automatizada ampla de busca/filtros/histórico no branch #504, mas marca, estoque quantitativo, ordenação por data/popularidade e paginação server-side permanecem indisponíveis sem fonte/contrato confiável; não simular esses recursos.
- As PRs #511 e #517 são relacionadas e devem ser revisadas sem confundir suporte global com mensagens comprador↔vendedor, nem intenção de checkout com compra/pagamento.
- Sem merge, sem migration e sem escrita no Supabase de produção nesta rodada. A integração continua condicionada à revisão independente e autorização explícita da usuária.


### Snapshot de integração e reconciliação — 26/12/2026 (conferência atual)

**Base canônica:** `main` permanece em `33f9003448cf560b4672e782d3f5171065628297`. A PR orquestradora #503 permanece aberta/Draft em `6393fc686e2f5ca93258bf40a2fe60446c0ba503`; este commit documental não representa integração de implementação.

| PR | Escopo | HEAD atual conferido | Workflows pull_request no mesmo HEAD | Reviews independentes | Estado para Merge Gate |
|---|---|---|---|---|---|
| #504 | P03 busca/categorias | `3c2ed80a48fd46d7e17f14a02430ee869edf3bf1` | E2E Four Profiles, Production Schema Audit, Sprint 33 QA, Hub V1 QA: 4/4 success | Nenhuma | Candidata forte; falta review e homologação manual visual/a11y |
| #511 | P01 suporte persistente | `4a922b6d4b76046edaf0953f941063c07b82f142` | E2E Four Profiles, Sprint 33 QA, Hub V1 QA: 3/3 success | Apenas COMMENTED pelo próprio autor | Não aprovada; review independente e teste comportamental A→B da resposta assíncrona ainda necessários |
| #513 | P01/P02 continuar navegação | `76ad708576414151455e8fc5416218b3ffa7f72e` | E2E Four Profiles, Sprint 33 QA, Hub V1 QA: 3/3 success | Nenhuma | Não aprovada; revisão e homologação visual/a11y |
| #514 | P02 isolamento de sessão | `e85711184c4140dd9c715ef569c7f4de1bc7d63d` | E2E Four Profiles, Sprint 33 QA, Hub V1 QA: 3/3 success | Nenhuma | Não aprovada; revisão e composição com #513/#515 |
| #515 | P02 estados de Feed | `d049ab962fd60f5515ca24b4c5d54a08dd531b55` | E2E Four Profiles e Hub V1 QA: 2/2 success; Sprint 33 QA ausente na consulta de runs deste HEAD | Nenhuma | Bloqueada; depende de #514 e da preservação de #513; rebase/revalidação e QA completo necessários |
| #516 | P02 prova social/opt-out | `8259ace48aa63755fea1ba2a3d7a1a245f7dedb4` | E2E Four Profiles, Production Schema Audit, Sprint 33 QA, Hub V1 QA: 4/4 success | Nenhuma | Não aprovada; revisão de migration/ACL/grants e homologação manual |
| #517 | Segurança compartilhada checkout intent | `abfdad8978954093e321bf466135e7d8e9d7b40b` | E2E Four Profiles, Production Schema Audit, Sprint 33 QA, Hub V1 QA: 4/4 success | Nenhuma | Não aprovada; review independente; gate transversal, não conclusão isolada dos pilares |
| #518 | P01 retorno ao Feed após login | `faf6a9d01931ecf7a056f71616160938ce9281e8` | E2E Four Profiles, Auth return flow QA, Sprint 33 QA, Hub V1 QA: 4/4 success | Nenhuma | Não aprovada; revisão e homologação visual/manual |
| #519 | P01 Navbar e porta /comprar | `dc481852f70ba6f6e5a53a2c40684e3730f6dc3d` | E2E Four Profiles, Consumer Demo Homologation, Sprint 33 QA, Hub V1 QA: 4/4 success | Nenhuma | Não aprovada; revisão e homologação visual/a11y |

**Regras de integração e dependências**
- Nenhuma PR listada foi integrada nesta conferência. `mergeable=true` é apenas ausência de conflito detectado; não substitui aprovação, revisão ou gates.
- #515 tem base #514. A ordem segura documentada é integrar/revalidar #514, depois integrar #513 na main atualizada, e só então rebasear #515 para preservar as duas alterações de Home e executar todos os gates no novo HEAD.
- #504 é a candidata técnica mais madura no momento: quatro workflows concluídos com sucesso no HEAD atual. A falta de review independente e homologação visual/a11y ainda bloqueia integração.
- #511 tem três workflows verdes, mas o único review encontrado é COMMENTED pelo próprio autor. Continua faltando teste comportamental determinístico da resposta atrasada do suporte após troca A→B, além de review independente.
- #516 e #517 passaram os quatro workflows registrados no respectivo HEAD; ainda precisam de revisão independente das migrations/ACL e dos grants efetivos. Não aplicar migrations em produção.
- #518 e #519 passaram quatro workflows no respectivo HEAD; ainda faltam review independente e homologação manual. O E2E de #519 cobre 14 destinos, mas não substitui inspeção de deep-link/refresh para todos os destinos nem acessibilidade manual.
- O diff de #504 confirma limitações deliberadas: sem filtro de marca ou estoque quantitativo sem fonte confiável; sem ordenação por popularidade/recência sem contrato de dados; catálogos Marketplace e RUBI Store permanecem separados; paginação observada é client-side em lotes de 20.
- A evidência automatizada de branch não pontua o estado “integrado na main”. Reexecutar os gates e smoke no SHA pós-merge antes de marcar qualquer requisito como concluído.
- Nenhuma escrita, migration ou deploy em Supabase de produção nesta conferência.

**Resultado:** Pilares 01, 02 e 03 continuam em andamento. Nenhum recebe status concluído; nenhum merge foi executado. Próximas ações: obter review independente, fechar gaps comportamentais e homologação visual/acessível, integrar somente PRs aprovadas na ordem segura e revalidar a main após cada merge.


### Auditoria de implementação — leitura de código dos Pilares 01–03 (26/12/2026)

Esta rodada foi além dos estados do GitHub e leu os arquivos reais nas branches de implementação e em `main`. Nenhuma alteração de runtime foi feita porque não foi encontrada uma correção isolada que pudesse ser aplicada com segurança sem composição/rebase das PRs já abertas.

#### Pilar 01 — entrada, navegação e suporte
- **#519 / Navbar:** a branch usa `createIdentityRequestGuard`, invalida a resposta de permissão de uma identidade anterior e limpa notificações/favoritos na troca de sessão. O teste cobre A→B, logout, unmount e refresh concorrente. A Navbar aponta logo e item Comprar para `/comprar`, reutilizando `ConsumerHome` da raiz. Isso é evidência de branch; `main` ainda não recebeu a mudança.
- **#518 / Login:** login genérico sem `audience` trata a jornada como consumidor e envia perfil existente ao Feed, preservando retorno explícito a áreas protegidas. O teste de contrato verifica que /admin, /wholesale e /partner/portal não perdem o destino nem recebem permissões. A revisão visual e a validação pós-integração continuam pendentes.
- **#511 / Suporte:** o persister serializa operações, retoma a conversa não resolvida do usuário autenticado e rejeita gravação cujo `expectedUserId` não corresponde à sessão atual. O componente usa geração de identidade para descartar resposta de IA após troca de conta. Lacuna que permanece: o fluxo de retomada inicial chama `getUser()` e também reage a eventos de auth; precisa de E2E com troca de identidade durante carregamento/retomada e confirmação de que nenhuma mensagem da conta A aparece na B. Os testes unitários existentes não substituem essa prova de navegador.
- **Ponto visual/manual P01:** revisar em telefone estreito, tablet e desktop: menu completo, foco/teclado, leitor de tela, contraste, retorno/refresh/deep link e ausência de controles Master para consumidor. Os testes E2E atuais cobrem destinos, mas não toda essa inspeção.

#### Pilar 02 — Feed e identidade
- **#514 / Feed:** a branch acrescenta coordenador de requisições versionado. Cada resposta só atualiza o estado se ainda pertencer à versão vigente; troca de usuário limpa os produtos e refresh da mesma identidade preserva o Feed durante a atualização. Os testes simulam resposta A atrasada após B, refresh da mesma conta, logout e unmount.
- **#515 / estados de catálogo:** adiciona estados de carregamento/erro/vazio/retry à Home e Feed. A composição deve manter #514 + #513; #515 não pode ser integrado a partir da base antiga e não deve apagar ContinueBrowsing.
- **#513 / continuidade:** ContinueBrowsing usa histórico de navegação do consumidor e adiciona a seção na Home. Confirmar que itens demonstrativos são rotulados e que histórico não cruza identidades.
- **#516 / prova social:** migration da branch aplica opt-out também a contadores agregados, exclui eventos anônimos, exige preferência de compartilhamento e revoga execução de anon/authenticated, concedendo apenas service_role. Smoke SQL cobre opt-in, opt-out, evento anônimo e grants em transação com ROLLBACK. Ainda falta revisar grants legados efetivos no schema e conferir que o componente consumidor não apresenta contagem zero como popularidade.
- **Ponto técnico P02:** na `main` lida nesta rodada, `src/routes/feed.tsx` ainda usa o carregamento anterior sem o coordenador; a correção está isolada na branch #514. Isso confirma que a integração real continua pendente, não apenas a atualização do checklist.
- **Ponto visual/manual P02:** validar loading/error/empty/retry e atualização de sessão com rede lenta, troca A→B, logout, retorno ao Feed, tablet e leitor de tela. Não considerar somente o contrato estático suficiente.

#### Pilar 03 — Busca e categorias
- **#504 / Busca:** o código mantém `products` e `hub_products` em consultas separadas; filtros por origem evitam misturar os catálogos. Marketplace e RUBI Store têm limites de exibição independentes, retry de Store separado e ordenação apenas por relevância/preço com suporte disponível.
- **Histórico:** grava o termo e a soma de resultados apenas depois que as duas consultas terminam sem erro; a identidade é capturada no envio, e o DELETE filtra pelo `user_id` e é limitado por RLS à conta autenticada. A migration revoga DELETE de PUBLIC/anon e concede a authenticated com policy de proprietário.
- **Categorias:** a tela informa que contagens são do Marketplace, remove o selo “Em alta” baseado em limiar arbitrário e permite ordenar por quantidade real, filtrar categorias com produtos e limpar filtros.
- **Limitações deliberadas:** filtro de marca e estoque quantitativo não existem sem fonte confiável; popularidade e “mais recentes” não são oferecidos sem dado/contrato válido. A paginação observada é client-side por lotes, não paginação server-side.
- **Ponto manual P03:** testar deep links de categoria/subcategoria, busca sem resultados, erro parcial da Store, limpar histórico e confirmar isolamento entre contas; verificar contagens contra RPC/catálogo em ambiente local descartável.

#### Ações de fechamento que permanecem obrigatórias
1. Solicitar/obter review independente para cada PR de implementação; comentário do próprio autor não conta como aprovação.
2. Executar E2E de troca de conta no suporte #511 e cenários de Feed sob rede lenta/troca A→B/logout no conjunto #513/#514/#515.
3. Completar homologação manual responsiva e acessível para os três pilares.
4. Resolver a sequência #514 → #513 → rebase #515 e executar todos os gates no novo HEAD composto.
5. Integrar apenas PRs aprovadas e com checks verdes no HEAD exato; reexecutar smoke/gates no SHA de `main` após cada integração.
6. Atualizar esta matriz com SHA de merge e evidência de pós-merge. Só então marcar o requisito como concluído.

**Não houve merge, alteração de código de produção, migration aplicada, deploy ou escrita no Supabase de produção nesta rodada.**

### Rechecagem técnica e dependências de Feed — 26/12/2026 (nova rodada)

**HEADs confirmados novamente**
- `main`: `33f9003448cf560b4672e782d3f5171065628297`.
- #503 continua aberta/Draft, base `main`, HEAD `ca15c78319de2ce2972efe43ab51b830ba288fae`. No HEAD da própria #503 foi localizado `Sprint 33 QA` concluído com sucesso; isso valida a documentação/checklist, não as implementações dos pilares.
- #514 continua aberta/Draft, base `main`, HEAD `e85711184c4140dd9c715ef569c7f4de1bc7d63d`. No HEAD exato: `Sprint 33 QA`, `Hub V1 integration QA` e `RUBI Local Authenticated E2E — Four Profiles` concluídos com sucesso (3/3).
- #513 continua aberta/Draft, base `main`, HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`. No HEAD exato: os mesmos três workflows concluídos com sucesso (3/3).
- #515 continua aberta/Draft, base explicitamente na branch `fix/consumer-feed-auth-session-race-20261225`, base SHA `1e20566e6640ae1414dd06139ecc5df35b892fc1`, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`. No HEAD exato: E2E Four Profiles e Hub V1 integration QA concluídos com sucesso (2/2); Sprint 33 QA não aparece na lista consultada.
- #511 continua aberta, base `main`, HEAD `4a922b6d4b76046edaf0953f941063c07b82f142`. Três workflows concluídos com sucesso; a única review registrada continua sendo COMMENTED pelo próprio autor, não uma aprovação independente.
- Reviews das #513, #514 e #515: nenhuma review registrada na consulta atual. Não há aprovação independente para autorizar merge.

**Dependência de integração confirmada**
- A #515 não é uma PR independente contra `main`: sua base é a branch da #514. Portanto, a sequência continua sendo: revisar e integrar #514; integrar/revalidar #513 contra a nova `main`; atualizar a base da #515 para a `main` já composta, preservando as mudanças de #514 e #513; então executar todos os workflows no novo HEAD da #515. Não integrar #515 diretamente da base empilhada nem tratar seu `mergeable=true` como autorização.
- A #514 usa coordenador de versão criado dentro do `useEffect` que também depende de `retryCount`. Isso é correto para invalidar respostas antigas no cleanup, mas reinicializa o coordenador quando o usuário aciona retry. Como a nova instância começa sem identidade conhecida, o primeiro evento de sessão volta a ser classificado como troca de identidade e pode limpar produtos já exibidos durante a recuperação. É uma lacuna de experiência a validar/corrigir na composição, especialmente no cenário de erro de atualização com produtos anteriores ainda visíveis. Não foi alterado runtime nesta rodada.
- Os testes da #514 cobrem o coordenador isoladamente (resposta A atrasada após B, refresh da mesma conta, logout e unmount), mas não executam o componente React real com auth listener + retry + resposta atrasada. Registrar E2E/integration test para esse caminho antes de aprovar o Pilar 02.
- A #515 melhora a distinção entre falha do catálogo e degradação de metadados auxiliares, propaga falhas das consultas de produto e evita fallback silencioso como lista vazia. Isso é evidência útil, mas ainda precisa ser revalidado na base composta e sob rede lenta/erro parcial.
- A #503 permanece documental; não houve merge de implementação nesta rodada.

**Meta objetiva antes do próximo merge**
1. Obter review independente (APPROVE) das PRs de implementação; não há revisores nomeados/registrados que possam ser presumidos.
2. Adicionar/confirmar teste de componente ou navegador que combine auth listener, retry, resposta atrasada e troca A→B/logout na #514/#515.
3. Revalidar #515 após composição com #514 e #513, incluindo Sprint 33 QA no HEAD exato.
4. Executar homologação visual/acessível manual de P01–P03 em mobile, tablet e desktop.
5. Só então integrar, um por vez, e executar smoke/gates na `main` após cada merge.

**Estado desta rodada:** nenhuma implementação integrada; nenhum merge, deploy, migration ou escrita em Supabase de produção. Pilares 01–03 seguem em andamento. Checks de branch não foram convertidos em status verde de integração.


### Continuidade da homologação — 26/12/2026, 18:38 (rechecagem dos HEADs e patches)

**Estado remoto verificado nesta rodada**
- #503: aberta/Draft, HEAD `53529739bad9a72a22c64cebe8315af2f6576715`, base SHA `33f9003448cf560b4672e782d3f5171065628297`. A documentação segue sem substituir evidência de runtime.
- #513: aberta/Draft, HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`, base `main`; E2E Four Profiles, Hub V1 integration QA e Sprint 33 QA concluídos com sucesso no SHA exato. Reviews: nenhuma.
- #514: aberta/Draft, HEAD `e85711184c4140dd9c715ef569c7f4de1bc7d63d`, base `main`; Hub V1 integration QA e E2E Four Profiles concluídos com sucesso no SHA exato. Reviews: nenhuma. A lista consultada nesta rechecagem não trouxe Sprint 33 QA para esse SHA; não presumir 3/3 sem nova evidência.
- #515: aberta/Draft, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`, base branch `fix/consumer-feed-auth-session-race-20261225` (PR #514), base SHA `1e20566e6640ae1414dd06139ecc5df35b892fc1`; E2E Four Profiles e Hub V1 integration QA concluídos com sucesso no SHA exato. Sprint 33 QA não aparece na lista consultada. Reviews: nenhuma.

**Leitura dos patches — conclusão técnica refinada**
- #514 cria o coordenador dentro do efeito React e inclui `retryCount` nas dependências do efeito. O cleanup invalida corretamente as respostas antigas e remove o listener; porém, ao repetir a tentativa, o coordenador novo começa sem identidade inicializada. O evento inicial de sessão volta a indicar `identityChanged=true`, podendo limpar produtos já exibidos. Isso não demonstra vazamento entre contas, mas pode causar perda visual desnecessária durante retry. Falta teste do componente real para provar o comportamento e evitar regressão.
- Os testes atuais de #514 instanciam o coordenador isoladamente. Eles não montam FeedPage nem exercitam conjuntamente `onAuthStateChange`, retry, cleanup/reinscrição e respostas concorrentes. O teste necessário deve preservar a mesma identidade durante retry e verificar: produtos existentes permanecem visíveis; resposta anterior não sobrescreve a mais recente; A→B e logout limpam dados de A; unmount impede atualizações tardias.
- #515 altera os estados de Feed/Home e o tratamento de erros essenciais/auxiliares, mas seu código de Feed mantém o mesmo ciclo `useEffect([fetchFeed, retryCount])` da #514. A composição precisa validar que o retry não produz estado visual contraditório nem reintroduz resposta obsoleta.
- #513 adiciona E2E de troca de perfil na mesma SPA para ContinueBrowsing, com verificações de histórico A→B→A. O patch acrescenta verificações de identidade após leituras assíncronas. Os três workflows estão verdes no HEAD exato, mas ainda não há review independente.

**Integração — decisão desta rodada**
- Não integrar #514/#513/#515: não há APPROVE independente e falta o teste integrado de Feed com retry. #515 permanece corretamente empilhada sobre #514; após #514/#513 serem aprovadas e integradas, a #515 deve ser rebased/composed sobre a nova main e todos os gates executados novamente.
- Não houve alteração de runtime, merge, deploy, migration nem escrita no Supabase de produção nesta rodada.


### Continuidade da homologação — retry do Feed corrigido na branch #514 (26/12/2026)

- Auditoria do código confirmou que retryCount fazia parte das dependências do mesmo efeito que criava o coordenador e assinava onAuthStateChange. Ao acionar retry, o efeito era desmontado e recriado; a nova instância do coordenador não conhecia a identidade anterior e podia classificar a primeira sessão recebida como troca de identidade, limpando produtos ainda pertencentes à mesma conta.
- Correção aplicada diretamente na branch da PR #514, sem tocar na main: o listener de autenticação e o coordenador agora permanecem no efeito dependente de fetchFeed; o retry usa um useRef para consultar a sessão atual e iniciar uma nova solicitação sem recriar o ciclo de identidade. O retry ativa loading e limpa o erro, preservando os produtos existentes durante a atualização da mesma conta.
- Adicionado contrato automatizado para impedir que retryCount volte a integrar as dependências do efeito de autenticação e para verificar a reutilização do handler de retry.
- Commits da correção: 409976489911d60081ac05ae835b764731912824 (runtime) e a9a52e4f9d1ba57d03f4f3fb95ca34754bf0883c (teste). HEAD atual da #514: a9a52e4f9d1ba57d03f4f3fb95ca34754bf0883c.
- Antes da correção, o SHA e85711184c4140dd9c715ef569c7f4de1bc7d63d tinha Sprint 33 QA, Hub V1 integration QA e Four Profiles E2E: 3/3 success. Esses resultados não validam o novo HEAD. Na primeira consulta ao SHA novo, ainda não havia workflow run nem status concluído; aguardar CI no SHA exato.
- Limite da evidência: o teste novo é um contrato estrutural do ciclo React, não um teste de montagem real de FeedPage. Continua necessário validar o comportamento integrado auth listener + retry + respostas concorrentes, além de A→B/logout e unmount no navegador/E2E.
- #514 permanece aberta/Draft, sem review independente; #513 e #515 continuam abertas e sem review independente. #515 permanece empilhada sobre #514. Não integrar nenhuma delas até aprovação independente, CI no HEAD final, homologação visual mobile/tablet/desktop e acessibilidade.
- Nenhuma alteração na main, migration, deploy ou escrita no Supabase de produção nesta rodada.

**Próxima meta:** aguardar e inspecionar todos os workflows disparados pelo novo HEAD #514; corrigir qualquer falha e, em seguida, fechar o teste comportamental integrado do Feed antes de avançar na composição #513/#515.


### Refinamento de segurança e preservação visual do retry — PR #514 (26/12/2026)

- Na inspeção do job E2E em andamento, foi identificado que a primeira correção ainda chamava getSession() de forma assíncrona no retry. Para eliminar uma janela de corrida com eventos de troca de sessão, o Feed agora mantém em ref a sessão mais recentemente observada pelo listener de autenticação e o retry reutiliza essa identidade observada, sem uma segunda leitura assíncrona concorrente.
- Também foi corrigido o estado visual: retry não deve substituir produtos já carregados por skeletons. Um ref acompanha se há conteúdo; a tentativa mantém o Feed visível quando já existem produtos e só apresenta loading quando ainda não há conteúdo. Ao trocar de identidade, os dados e o indicador de conteúdo anterior são limpos.
- Novo commit runtime: 3e9d5434fbb185a292f3a2974a1a3d11fab151ee. Teste contratual atualizado: f9e56f6b1482037a810d4280e70223699313ec76 (HEAD #514 no momento da atualização).
- Os workflows executados no SHA anterior a9a52e4 não validam o HEAD novo. Na consulta inicial do HEAD f9e56f6 ainda não havia runs; aguardar a criação e conclusão dos três gates. Nenhum resultado anterior foi reaproveitado como aprovação.
- Limite permanece: o teste é estrutural/contratual e não substitui montagem real do componente com sessão A→retry→resposta concorrente, A→B, logout e unmount. A homologação visual e acessibilidade também permanecem pendentes.
- #514 segue Draft, aberta e sem review independente; nenhuma integração na main. Nenhuma escrita em produção, migration ou deploy.


### Auditoria da cobertura E2E — Feed/retry (26/12/2026)

- Inspecionado o workflow .github/workflows/rubi-local-authenticated-e2e.yml e o spec scripts/rubi-local-authenticated.e2e.spec.mjs no mesmo HEAD da PR #514. A suíte autentica quatro perfis em mobile/desktop e verifica signup, confirmação de e-mail, onboarding, retorno ao Feed e segundo login do consumidor.
- A suíte atual NÃO contém cenário que force falha de carregamento no Feed, acione o botão Tentar novamente e confirme visualmente que os cards anteriores permanecem durante o retry. Portanto, o gate Four Profiles E2E não pode ser usado como prova desse comportamento específico.
- Os testes novos em rubi-four-profile-contracts.test.mjs cobrem o coordenador e contratos estruturais do lifecycle; ainda não substituem um teste de componente montado ou E2E de retry real. Esta lacuna fica explicitamente aberta, sem declarar cobertura inexistente.
- Na última consulta, o HEAD f9e56f6 tinha os três workflows ainda em execução (Sprint 33 QA, Hub V1 Integration QA e Four Profiles E2E); o job E2E ainda estava instalando dependências. Commit status permanecia pending, sem status concluído. Nenhum gate foi considerado verde.
- A PR #514 continua aberta/Draft e sem review independente. A main permanece no SHA 33f9003448cf560b4672e782d3f5171065628297. Nenhuma integração, migration ou escrita em produção.

**Próxima meta técnica:** desenhar e adicionar um cenário de navegador que provoque uma falha recuperável na chamada real do Feed, acione retry e prove preservação dos cards da mesma identidade; em seguida executar novamente os três gates no HEAD exato.


### Revalidação do HEAD #514 e desenho do teste de retry — 26/12/2026

- Reconsultado o estado atual da PR #514: aberta, Draft, base `main` em `33f9003448cf560b4672e782d3f5171065628297`, HEAD `f9e56f6b1482037a810d4280e70223699313ec76`.
- Os três workflows associados ao HEAD exato terminaram com sucesso: Four Profiles E2E (`52013443441`), Sprint 33 QA (`52013443446`) e Hub V1 integration QA (`52013443451`). Jobs de cada execução concluídos com `success`. Isso valida build/regressões gerais e a jornada autenticada coberta pela suíte, mas não equivale ao teste específico de retry.
- Reconsultadas as reviews: nenhuma review independente registrada. Portanto, CI 3/3 verde não libera merge; PR continua Draft e não integrada.
- Inspecionado o caminho real: FeedPage chama `getPersonalizedFeed` via `useServerFn`; a função é um Server Function POST, valida userId/token e consulta o catálogo `products`. A suíte Playwright atual não tem cenário de falha/retry do Feed.
- Achado adicional relevante para a homologação: `getPersonalizedFeed` ainda captura erros catastróficos e retorna `[]`. Assim, falhas internas de consulta podem ser indistinguíveis de catálogo vazio para a UI; somente falha de transporte/Server Function que rejeite a chamada chega ao `catch` do Feed e exibe “Tentar novamente”. Esse contrato deve ser reconciliado com o trabalho de estados de erro da PR #515, sem duplicar lógica nem alterar o escopo da #514 às cegas.
- O endpoint/transporte gerado pelo TanStack Start e o mecanismo seguro de interceptação da chamada real ainda não foram identificados no teste. Não foi adicionado intercept genérico ou mock especulativo: isso poderia falhar chamadas não relacionadas ou simular uma falha que não representa o runtime real.
- Plano de teste: usar o Server Function real e a infraestrutura local descartável; identificar a requisição POST exata por observação do runtime/metadata gerada; falhar apenas a primeira chamada autenticada de Feed, permitir a segunda; comprovar que cards já carregados permanecem visíveis durante o retry, que os dados atualizados substituem os antigos ao concluir e que A→B/logout continua limpando conteúdo anterior. Se a infraestrutura não permitir interceptação confiável, montar FeedPage com harness de teste real (não apenas teste textual do arquivo).
- Nenhuma alteração de runtime nesta rodada; nenhuma alteração na `main`, migration, deploy ou escrita em Supabase de produção.

**Status desta meta:** CI geral da #514 aprovado (3/3 no mesmo HEAD); retry preservando cards implementado e coberto por contrato estrutural; E2E comportamental específico ainda pendente; review independente pendente; homologação visual PM1 e acessibilidade manual pendentes.

**Próxima meta:** resolver a observabilidade do Server Function e o contrato de erro entre `getPersonalizedFeed` e FeedPage/#515; depois implementar e executar o teste comportamental de retry sem mocks frágeis. Manter #514 Draft até concluir esses gates.


### Reconciliação do contrato de erro com PR #515 — 26/12/2026

- Reconsultada a PR #515: aberta/Draft, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`, base branch `fix/consumer-feed-auth-session-race-20261225` no SHA antigo `1e20566e6640ae1414dd06139ecc5df35b892fc1`; GitHub reporta `mergeable=false`. A base não corresponde ao HEAD atual #514 (`f9e56f6`), então não tratar a composição como pronta.
- O patch #515 confirma que a falha essencial do catálogo/fallback/reciclagem é propagada e o catch de `getPersonalizedFeed` relança o erro; preferências, histórico recently_shown e metadados de afinidade/prova social degradam sem bloquear a lista de produtos.
- #515 também altera a Home para distinguir pending/error/empty/populated e oferece retry. Na rota Feed, erro não é mais renderizado junto com estado vazio duplicado.
- A análise do patch confirma que #515 resolve a falha silenciosa observada no HEAD #514 atual, mas sua integração depende de atualizar a base e revalidar o diff contra #514 já corrigida. Não copiar trechos manualmente nem rebasear sem preservar as alterações de ContinueBrowsing da #513 no arquivo `src/routes/index.tsx`.
- A cadeia de dependências segue: estabilizar/revisar #514; integrar #513 somente após seus próprios gates/review; atualizar #515 sobre a nova `main` contendo ambas; resolver conflitos preservando as três funcionalidades; rodar novamente Sprint 33 QA, Hub V1 integration QA, Four Profiles E2E e testes específicos do Feed no novo HEAD.
- #514: 3/3 workflows success no HEAD `f9e56f6`, mas sem review independente, teste E2E específico de retry e homologação visual/acessibilidade. #515: não assumir CI verde no HEAD atual sem consultar runs próprios; a base obsoleta e `mergeable=false` bloqueiam integração.
- Nenhuma alteração de runtime, merge, deploy, migration ou escrita em Supabase de produção nesta atualização documental.

**Próxima meta:** fechar o teste de retry comportamental na infraestrutura local descartável e, paralelamente, preparar a reconciliação #514/#513/#515 sem perder ContinueBrowsing, estados de erro e isolamento por sessão. Pilares 01–03 permanecem o único escopo ativo.


### Nova rodada — rechecagem dos Pilares 01–03 e gates das PRs — 26/12/2026

**Baseline confirmado**
- Branch `main` continua no SHA `33f9003448cf560b4672e782d3f5171065628297`; nenhuma integração foi feita.
- PR central #503 continua aberta/Draft, HEAD `6cdabf1679db66a3f5262a6df2a2842eaaeb15a7`, base main. Esta rodada atualiza o documento nesta branch central, sem alterar runtime.

**PR #504 — Pilar 03 (busca/categorias)**
- Estado atual: aberta, não Draft, HEAD `3c2ed80a48fd46d7e17f14a02430ee869edf3bf1`, base main, GitHub reporta mergeable=true.
- Quatro workflows no SHA exato concluídos com sucesso: Four Profiles E2E (`52005417246`), Production Schema Snapshot Audit (`52005417241`), Sprint 33 QA (`52005417260`) e Hub V1 integration QA (`52005417278`).
- O patch substitui o rótulo arbitrário “Em alta” por ordenação verificável “Mais produtos”; explicita que as contagens das categorias pertencem ao Marketplace; adiciona contratos para busca, histórico e descoberta; migration permite apagar apenas o próprio histórico, com grants restritos.
- E2E novo testa filtros de origem Marketplace/RUBI Store, categoria, faixa de preço, ordenação e limpeza em mobile/desktop. O cenário usa um termo intencionalmente sem resultados: comprova estados vazios independentes e reset dos filtros, mas **não** prova resultados positivos reais simultâneos nos dois catálogos nem reconciliação de contagens com dados de catálogo.
- Reviews independentes: nenhuma. Portanto #504 tem CI 4/4 no HEAD, mas não está aprovada para merge; visual/a11y manual e caso E2E com dados positivos continuam pendentes.

**PR #513 — Pilar 01/02 (ContinueBrowsing e isolamento de identidade)**
- Estado atual: aberta/Draft, HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`, base main, mergeable=true.
- Three workflows no SHA exato: Four Profiles E2E (`51994213063`), Hub V1 integration QA (`51994213009`) e Sprint 33 QA (`51994213008`), todos success.
- Patch liga o componente existente ContinueBrowsing à Home e protege consultas/ações contra troca de identidade; E2E faz Consumer→Merchant→Consumer sem reload, mantendo a SPA/QueryClient, e verifica que o histórico de A não aparece em B e reaparece para A.
- Reviews independentes: nenhuma. A cobertura de isolamento de ContinueBrowsing é útil, mas não substitui revisão independente nem homologação visual/a11y.

**PR #514 — Pilar 02 (Feed e sessão)**
- Continua aberta/Draft, HEAD `f9e56f6b1482037a810d4280e70223699313ec76`, base main; CI 3/3 success já registrado nesta seção anterior; nenhuma review independente.
- O teste específico do retry com cards já carregados continua ausente. Os contratos existentes exercitam o coordenador isoladamente e verificam a estrutura do lifecycle; não montam FeedPage nem clicam no retry em navegador.

**PR #515 — Pilar 02 (erro versus vazio)**
- Estado atual reconsultado: aberta/Draft, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`, base antiga #514 SHA `1e20566e6640ae1414dd06139ecc5df35b892fc1`; GitHub reporta mergeable=false.
- No HEAD #515, Hub V1 integration QA (`51997080519`) e Four Profiles E2E (`51997080546`) concluídos success. Sprint 33 QA não aparece entre os runs retornados; não afirmar 3/3.
- A semântica de erro no patch é coerente com a lacuna identificada em #514: erro essencial deve ser relançado e exibido como falha recuperável; recursos auxiliares degradam sem bloquear catálogo. Ainda exige composição atualizada sobre a main final e regressões de retry.
- Reviews independentes: nenhuma.

**Decisão de integração**
- Não fazer merge de #504, #513, #514 ou #515 nesta rodada: nenhuma possui review independente; #514 ainda precisa do teste comportamental específico; #515 está baseada em SHA obsoleto e mergeable=false; #504 ainda não comprova cenários positivos de catálogo.
- Não alterar produção. A migration de histórico de busca só é validada pelos gates locais/CI descritos; sem deploy ou escrita em produção.
- Os estados CI são específicos dos HEADs acima; qualquer novo commit exigirá nova validação no novo SHA.

**Checklist de lacunas abertas nesta rodada**
- [x] Reconsultar main e HEADs das PRs 504/513/514/515.
- [x] Confirmar CI 4/4 da #504 e 3/3 da #513 no SHA exato.
- [x] Confirmar CI disponível da #515 (2 success; Sprint 33 não observado).
- [x] Confirmar ausência de reviews independentes nas #504/#513/#514.
- [ ] Teste E2E do Feed: cards existentes → falha real recuperável → clique retry → cards preservados → resposta nova aplicada.
- [ ] Confirmar comportamento A→B/logout/unmount com FeedPage montado, não só coordinator isolado.
- [ ] Rebase/composição #515 após #514/#513 integradas, preservando ContinueBrowsing e sem duplicar estados.
- [ ] E2E #504 com dados positivos e separados nos dois catálogos, além do cenário vazio.
- [ ] Reviews independentes, homologação visual PM1 e acessibilidade manual para os três pilares.

**Próxima meta:** preparar fixture local descartável para um produto Marketplace real no Feed e identificar a chamada POST gerada pelo `useServerFn(getPersonalizedFeed)` no runtime de teste. Só então escrever o intercept E2E exato e limitado a essa chamada; não usar mocks genéricos nem alterar tabelas/rotas de produção.


### Verificação adicional de RLS e semântica da Busca — PR #504 — 26/12/2026

- Revisadas as migrations históricas encontradas para `search_history`: as políticas anteriores criam SELECT e INSERT vinculados a `auth.uid() = user_id`; não foi encontrada política DELETE preexistente concorrente que amplie o acesso. A nova migration habilita RLS, recria a policy DELETE própria, revoga DELETE de PUBLIC/anon e concede somente a authenticated. O workflow Production Schema Snapshot Audit também passou no HEAD #504.
- A tela mantém queries distintas para `products` e `hub_products`; filtros por origem evitam consultar o catálogo oposto e a ordenação usa somente relevância/menor/maior preço, sem inventar popularidade ou recência.
- A consulta de resultados da RUBI Store propaga erro para `hubProductsError` e oferece retry próprio. A consulta auxiliar de sugestões captura erro do catálogo RUBI Store para degradar sugestões; isso não substitui nem mascara a consulta principal de resultados, que mantém seu estado de erro separado.
- A homologação E2E adicionada em #504 usa um termo sem correspondência para testar isolamento de estado vazio e limpeza de filtros. Ela não comprova resultados positivos de ambos catálogos, nem que o contador combinado bate com fixtures reais. Manter esse critério em aberto para evitar marcar a busca como 100%.
- Não foi executada consulta de escrita nem alteração de schema em Supabase de produção; revisão baseada em migrations versionadas e gates executados no ambiente de CI/local descartável.

**Status atualizado de #504:** integridade de política DELETE por owner sustentada pelo histórico de migrations e CI 4/4; busca/filtros e catálogos separados cobertos por contratos; E2E positivo de resultados Marketplace + RUBI Store, revisão independente e homologação visual/a11y ainda pendentes.


### Auditoria aprofundada do Feed — contrato de erro, fixture e runtime E2E — 26/12/2026

**Rechecagem no GitHub**
- main permanece em 33f9003448cf560b4672e782d3f5171065628297; nenhuma alteração de runtime ou integração nesta rodada.
- PR #514: aberta/Draft, HEAD f9e56f6b1482037a810d4280e70223699313ec76, base main, mergeable=true; os três workflows no SHA exato (52013443441 Four Profiles E2E, 52013443446 Sprint 33 QA, 52013443451 Hub V1 integration QA) concluíram success. Nenhuma review independente registrada.
- PR #515: aberta/Draft, HEAD d049ab962fd60f5515ca24b4c5d54a08dd531b55, base #514 no SHA antigo 1e20566e6640ae1414dd06139ecc5df35b892fc1, mergeable=false. Os runs visíveis no HEAD são Hub V1 integration QA (51997080519) e Four Profiles E2E (51997080546) success; não afirmar Sprint 33 neste SHA. Nenhuma review independente registrada.

**Achados técnicos novos**
- A leitura de src/routes/feed.tsx no HEAD #514 confirma que a UI mantém products durante retry na mesma identidade por meio de hasFeedProductsRef; a troca de identidade limpa os cards e o coordenador invalida respostas antigas. O botão “Tentar novamente” incrementa retryCount e chama o loader novamente.
- A leitura comparativa de src/lib/personalization.functions.ts confirma a incompatibilidade que exige compor #515: no HEAD #514, erros essenciais do catálogo são capturados no catch e convertidos em [], fazendo uma falha parecer catálogo vazio. No HEAD #515, erros das consultas essenciais e fallback são relançados; falhas de preferências, histórico e metadados auxiliares degradam com console.warn sem bloquear a lista. Esse contrato é coerente com retry recuperável, mas o patch #515 ainda precisa ser atualizado sobre a base final, não aplicado manualmente.
- A Server Function real é getPersonalizedFeed (createServerFn POST) e é chamada por useServerFn em FeedPage. Ainda não foi comprovado o endpoint/metadata exato do transporte gerado pelo TanStack Start; portanto não foi criado intercept por URL presumida.
- O fixture scripts/rubi-local-auth-fixtures.mjs cria somente identidades/perfis. Ele não cria products Marketplace. O fluxo CRUD Master já existente cria hub_products, que é outro catálogo e não satisfaz o Feed, que consulta products. Não reutilizar essa fixture como se fosse produto Marketplace.
- A migration inicial confirma products com title e current_price obrigatórios e FK para categories/marketplaces; isso não basta para assumir o schema final, triggers, constraints e grants depois das migrations posteriores. A fixture de produto deve ser baseada no schema consolidado local e usar apenas Supabase descartável.

**Decisão segura nesta rodada**
- Não adicionar page.route('**/*') nem intercept especulativo: isso poderia capturar requests alheias e dar uma falsa prova do retry real.
- Não criar produto no catálogo hub_products para simular products, nem escrever em Supabase de produção.
- Não alterar runtime #514/#515 antes de resolver fixture Marketplace e observabilidade do Server Function. A implementação atual tem evidência de código e CI, não evidência comportamental de retry.

**Checklist da meta Feed**
- [x] Reconfirmar HEAD, base, mergeability e CI atual da #514/#515.
- [x] Comparar contrato de erro real de #514 e #515 no mesmo contexto de código.
- [x] Confirmar a lógica de preservação de cards e invalidação por identidade no FeedPage.
- [x] Confirmar que fixtures atuais de autenticação não criam produto Marketplace.
- [ ] Identificar endpoint/metadata real do Server Function no runtime TanStack Start.
- [ ] Verificar schema consolidado de products (constraints, triggers, marketplace/category e políticas) no Supabase local.
- [ ] Criar fixture Marketplace descartável com cleanup garantido, sem confundir com hub_products.
- [ ] Executar E2E comportamental: cards reais → falha de transporte da chamada exata → retry → cards preservados durante espera → resposta nova aplicada.
- [ ] Executar FeedPage montado para troca A→B/logout/unmount, se não coberto pelo E2E acima.
- [ ] Atualizar/reconciliar #515 após estabilizar #514 e #513, preservando ContinueBrowsing; rerodar gates no novo HEAD.
- [ ] Obter reviews independentes, homologação visual PM1 e acessibilidade manual dos Pilares 01–03.

**Próxima meta:** obter o schema consolidado de products e mapear o mecanismo de chamada do Server Function no runtime de teste; só então implementar fixture e E2E sem mocks genéricos. Manter #514 e #515 em Draft e preservar o foco exclusivo nos Pilares 01–03.


### Schema consolidado de Marketplace e revalidação do erro essencial do Feed — 26/12/2026

**Correção de precisão sobre o contrato de erro**
- Reaberto o conteúdo efetivo de src/lib/personalization.functions.ts no HEAD #514 (f9e56f6). A implementação atualmente presente nesse SHA captura o erro essencial de getPersonalizedFeed e retorna []; portanto uma falha de consulta/configuração pode ser indistinguível de catálogo vazio para a FeedPage. A propagação por throw existe no patch #515, não no HEAD #514. Este é um bloqueio real de retry, não apenas uma melhoria de cobertura.
- A tela FeedPage já captura rejeição e apresenta mensagem + botão de retry; porém esse caminho só funciona quando a Server Function rejeita. Enquanto a função transformar o erro em [], o catch da tela não é alcançado.

**Schema e estratégia de fixture Marketplace**
- A cadeia de migrations estabelece public.products com title e current_price obrigatórios no início; as migrations posteriores acrescentam slug, offer_score, demand_score, is_best_offer, offer_group_id e free_shipping. O contrato gerado src/integrations/supabase/types.ts confirma os campos atuais e que os campos de Insert são opcionais exceto title.
- A migration de ciclo de vida de produto (#298) documenta os dados exigidos para produto publicado: category ativa, marketplace existente, descrição não vazia e ao menos uma imagem; o status aceito inclui active. A migration de importação CSV cria deliberadamente rascunhos e valida marketplace ativo, mas esses rascunhos não entram no Feed, cuja consulta filtra status active/published.
- Fixture adequada deve ser isolada no Supabase local descartável: criar categoria ativa e marketplace ativo com slugs únicos por execução; criar produto Marketplace com status active, categoria/marketplace associados, title, current_price, imagem, affiliate_url HTTPS de domínio reservado de teste e campos opcionais válidos; exportar IDs via GITHUB_ENV; remover produto antes de categoria/marketplace no cleanup. Verificar as migrations consolidadas e triggers antes de implementar a fixture. Não usar hub_products.
- O helper atual scripts/rubi-local-auth-fixtures.mjs protege contra qualquer host Supabase que não seja localhost/127.0.0.1/::1, usa service_role local, mascara credenciais e cria apenas perfis; não cria catálogo Marketplace. Reaproveitar esse padrão de guarda e cleanup explícito, sem ampliar para qualquer ambiente remoto.

**Estratégia de observação do Server Function (sem presumir URL)**
- getPersonalizedFeed é createServerFn POST invocada por useServerFn. O endpoint/metadata não está versionado em arquivo-fonte do app; não há evidência para fixar uma URL presumida.
- Estratégia preferida no Playwright: observar primeiro a requisição POST real durante o carregamento inicial, identificar por corpo serializado que contém userId da sessão de QA e limit=12, registrar URL/método/shape de resposta; depois instalar interceptação restrita à URL observada e filtrar novamente o corpo para atingir somente a chamada Feed. Se o endpoint compartilhado atender várias Server Functions, requests não correspondentes devem seguir route.continue() sem alteração. A interceptação só é autorizada após identificar a chamada real, não com page.route('**/*') indiscriminado.
- O teste deverá bloquear/falhar uma chamada de Feed apenas, aguardar o estado de erro visível, clicar retry, manter o primeiro card durante a chamada de retry e deixar a próxima resposta real passar. Se a função ainda retornar [] em vez de rejeitar, o teste deve falhar explicitamente por ausência do estado de erro — não mascarar com resposta artificial.

**Checklist atualizado da meta Feed**
- [x] Inspecionar o schema inicial e as migrations de restauração/expansão de products, além do tipo gerado atual.
- [x] Confirmar que status active é necessário para o Feed e que rascunhos CSV não são fixtures válidas.
- [x] Confirmar a origem do bloqueio: o HEAD #514 ainda retorna [] no catch da Server Function; o throw está no patch #515.
- [x] Definir estratégia de observação da requisição real sem presumir endpoint.
- [ ] Implementar fixture descartável de categoria + marketplace + products com cleanup e guarda local.
- [ ] Reconciliar o throw de #515 em branch atualizada sobre #514/#513, com teste de regressão do erro essencial e degradação das consultas auxiliares.
- [ ] Executar E2E comportamental com a requisição real observada e interceptação restrita, incluindo preservação de cards e sucesso do retry.
- [ ] Validar A→B/logout/unmount com FeedPage montado.
- [ ] Review independente, homologação visual PM1 e acessibilidade manual dos Pilares 01–03.

**Próxima meta:** implementar primeiro a fixture Marketplace descartável no workflow local e o teste de propagação de erro no servidor; depois observar a chamada POST real em Playwright e fechar o cenário de retry. Não promover #514/#515 a Ready nem integrar enquanto o contrato de erro estiver dividido e os gates independentes não forem cumpridos.


### Revalidação de integração #514/#515 e caminho seguro da fixture Marketplace — 26/12/2026

**Snapshot atual consultado**
- `main`: `33f9003448cf560b4672e782d3f5171065628297`.
- #503: aberta/Draft, HEAD `b2d43aa55888298e09b3bc8951f73469e21c5c3d`, base main, mergeable=true.
- #513: aberta/Draft, HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`, base main, mergeable=true.
- #514: aberta/Draft, HEAD `f9e56f6b1482037a810d4280e70223699313ec76`, base main, mergeable=true.
- #515: aberta/Draft, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`, base #514 no SHA antigo `1e20566e6640ae1414dd06139ecc5df35b892fc1`, mergeable=false. Nenhuma review independente registrada.
- Não houve alteração/merge na main nesta rodada.

**Auditoria adicional do patch #515**
- O patch não se limita a trocar `return []` por `throw`: também propaga erros das consultas essenciais de catálogo, torna explícito o fallback para distribuição padrão quando `feed_mix_config` falha, degrada preferências/histórico/afinidade como metadados auxiliares e não bloqueia o Feed quando a gravação de `recently_shown` falha.
- O fallback de catálogo foi alterado para excluir IDs já usados/recentemente exibidos antes de reciclar itens; isso precisa de teste comportamental com catálogo real e histórico, não somente teste textual.
- A #515 também altera testes de contrato e a home `/` para loading/error/retry. A reconciliação deve preservar estas mudanças e os guards/coordinator de sessão introduzidos pela #514. Não cherry-pick parcial às cegas: resolver a base antiga por atualização/rebase controlado e rever o diff final completo.
- O patch #515 está mais próximo do contrato desejado, mas não foi validado no HEAD atual da #514; portanto continua não integrado e não aprovado.

**Caminho autorizado para fixture**
- A migration `20261120210000_rubi_product_lifecycle_atomic_audit.sql` define `rubi_manage_catalog_product_audited(text,uuid,jsonb,uuid)` como SECURITY INVOKER, revoga EXECUTE de PUBLIC/anon/authenticated e concede somente a service_role. A função exige que `p_actor` possua papel Owner, valida categoria ativa, marketplace existente, HTTPS, preço e imagens, e grava o evento em `admin_audit_log` na mesma transação.
- Para publicar fixture fiel ao caminho de produção, preferir chamar a RPC com o ID do único Master descartável; não inserir produto diretamente se a RPC cobrir o caso. Criar antes categoria ativa e marketplace local; gerar slugs/títulos únicos por run; usar imagem HTTPS estável de domínio reservado de teste e checkout HTTPS não pagável; exportar IDs para cleanup; apagar produto antes das referências de categoria/marketplace.
- O helper `scripts/rubi-local-auth-fixtures.mjs` já rejeita hosts remotos, usa service_role apenas local, mascara credenciais e exige GITHUB_ENV. Ele atualmente só suporta `bootstrap-owner` e `seed-profiles`; ampliar exige modo explícito e cleanup idempotente com IDs guardados, sem alterar o comportamento dos modos existentes.
- Antes da fixture, confirmar schema atual de `categories` e `marketplaces`, constraints, campos NOT NULL, triggers e policies no catálogo local consolidado. A migration da RPC não cria nem simplifica essas tabelas.

**Decisão técnica**
- #514 ainda não é candidata a Ready: seu `getPersonalizedFeed` converte erro essencial em array vazio, apesar de a FeedPage ter UI de erro/retry.
- #515 contém a correção de propagação, mas a base diverge e o GitHub reporta conflito. Não marcar retry como concluído até reconciliar e provar erro de transporte real + retry com cards preservados.
- O E2E Four Profiles não comprova retry do Feed. O teste futuro deve observar primeiro a chamada POST real da Server Function e interceptar somente a requisição identificada por URL e corpo; sem wildcard global.

**Checklist atualizado**
- [x] Reconsultar estado/base/HEAD/mergeability de #503, #513, #514 e #515.
- [x] Auditar o patch integral de #515 e identificar alterações auxiliares além do throw.
- [x] Confirmar a RPC Owner-gated, grants e auditoria atômica para criação de produto Marketplace.
- [x] Confirmar que helper de fixtures atual não cria produtos e já contém guarda local.
- [ ] Inspecionar schema completo de categories/marketplaces, constraints e triggers no replay local.
- [ ] Implementar seed/cleanup de fixture Marketplace via RPC Owner-gated no workflow descartável.
- [ ] Reconciliar #515 sobre a base atual #514/#513 e revisar o diff completo.
- [ ] Adicionar testes de unidade/integração para erro essencial versus falha auxiliar e fallback sem repetição.
- [ ] Capturar POST real do Feed e executar E2E retry com cards reais preservados.
- [ ] Validar troca A→B/logout/unmount com FeedPage montado.
- [ ] Reviews independentes, homologação PM1 e acessibilidade manual para Pilares 01–03.

**Próxima meta:** fechar o contrato de fixture no Supabase local (schema de categoria/marketplace e cleanup), então implementar a fixture pela RPC auditada e reconciliar o patch #515 na base atual. Nenhum merge/Ready até a prova comportamental e os gates independentes.


### Fechamento do contrato estrutural da fixture — 26/12/2026

- Migration-base `20260820045247_cd8c6b83-9742-48be-a9bf-fb33579aaeea.sql`: `categories` tem `id`, `name NOT NULL`, `slug UNIQUE NOT NULL`, `parent_id` opcional, `icon` opcional, `is_active NOT NULL DEFAULT true`; `marketplaces` tem `id`, `name NOT NULL`, `slug UNIQUE NOT NULL`, `status NOT NULL DEFAULT pending`, `api_status` opcional; `products` tem `title NOT NULL`, `current_price NOT NULL`, status default active, referências a categoria (ON DELETE SET NULL) e marketplace (ON DELETE CASCADE).
- A migration de seed `20260821020625_Sprint2FixAndSeed.sql` cria marketplaces conhecidos com status active, incluindo Amazon. Portanto não é necessário criar marketplace artificial para a fixture se o replay local comprovar que há um marketplace ativo: selecionar um registro ativo existente reduz superfície de cleanup e evita apagar referência compartilhada. Criar somente categoria descartável com slug único.
- A RPC Owner-gated aceita `status='active'` e verifica que a categoria esteja ativa e o marketplace exista. O Feed consulta `products` em active/published. A fixture deve chamar `rubi_manage_catalog_product_audited` com `p_actor=RUBI_QA_MASTER_USER_ID`, `p_action='save'`, payload com descrição não vazia, imagem HTTPS, affiliate_url HTTPS, preço positivo, `free_shipping` boolean e category_id/marketplace_id válidos. A auditoria `RUBI_PRODUCT_CREATED` deve existir no mesmo commit transacional.
- Cleanup recomendado: apagar o produto descartável (registrando IDs de produto e categoria no GITHUB_ENV) e então apagar a categoria descartável; nunca apagar o marketplace compartilhado. Se a execução falhar entre etapas, cleanup deve tolerar ausência de registros e validar host local antes de qualquer operação.
- Ainda é necessário verificar o replay consolidado local para confirmar os seeds ativos, triggers posteriores, constraints adicionadas e permissões efetivas antes de escrever o modo fixture. A leitura da migration histórica, isoladamente, não substitui o replay.


### Revalidação posterior de HEADs e gates — 26/12/2026 19:09 BRT

**Snapshot reconsultado no GitHub**
- #503 permanece aberta/Draft, base `main`, HEAD `6deab17a07ad8db44696b6cdc4cd6a9043c03a8c` (o registro anterior de `b2d43aa` ficou desatualizado).
- #513 permanece aberta/Draft, base `main`, HEAD `76ad708576414151455e8fc5416218b3ffa7f72e`, mergeable=true.
- #514 permanece aberta/Draft, base `main`, HEAD `f9e56f6b1482037a810d4280e70223699313ec76`, mergeable=true.
- #515 permanece aberta/Draft, base #514 no SHA antigo `1e20566e6640ae1414dd06139ecc5df35b892fc1`, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55`, mergeable=false.
- #513 no seu HEAD: Four Profiles E2E, Hub V1 integration QA e Sprint 33 QA = 3/3 success.
- #514 no seu HEAD: Sprint 33 QA, Hub V1 integration QA e Four Profiles E2E = 3/3 success.
- #515 no seu HEAD: Hub V1 integration QA e Four Profiles E2E = 2/2 success; Sprint 33 QA não consta nos runs desse SHA. Portanto não registrar 3/3 nem “CI completo”.
- Reviews GraphQL retornaram zero reviews para #513, #514 e #515. Não há aprovação independente.

**Revisão de código da fixture**
- O helper `scripts/rubi-local-auth-fixtures.mjs` confirma guarda estrita para hostname local (`127.0.0.1`, `localhost`, `::1`), service_role apenas local, credenciais mascaradas e exportação via `GITHUB_ENV`. Os únicos modos implementados são `bootstrap-owner` e `seed-profiles`; ainda não há seed/cleanup Marketplace.
- A RPC `rubi_manage_catalog_product_audited` é SECURITY INVOKER, EXECUTE revogado para PUBLIC/anon/authenticated e concedido a service_role. Ela exige que `p_actor` seja Owner, valida categoria ativa, marketplace existente, preço positivo, URL HTTPS, array de imagens e demais campos, e grava `admin_audit_log` na mesma transação. A chamada de fixture deve ser feita pelo service_role local com o ID do Master descartável como actor; não usar acesso direto ao catálogo se a RPC cobrir a publicação.
- O replay consolidado local ainda não foi executado nesta sessão; portanto existência/atividade do marketplace seed, triggers finais e constraints efetivas permanecem não verificados. Nenhuma fixture foi criada.

**Revisão adicional do patch #515**
- O diff de #515 não altera `src/routes/feed.tsx`; ele depende do arquivo de sessão já alterado pela #514. A propagação de erro no servidor é real no patch: consultas essenciais de produtos/fallback/recycle lançam erro e o catch final relança; falhas auxiliares (mix, preferências, recently_shown e afinidade) degradam sem derrubar a lista.
- A Home `src/routes/index.tsx` também é alterada pela #515, enquanto #513 modifica o mesmo arquivo para conectar `ContinueBrowsing`. A descrição atual da #515 registra explicitamente que ambas as alterações precisam ser preservadas. Antes de rebase/retarget, comparar o arquivo final e comprovar que `ContinueBrowsing`, loading/error/retry e empty state coexistem.
- O patch de fallback usa exclusão `id NOT IN (...)` com IDs já usados e só recicla itens vistos após esgotar candidatos não vistos. Isso ainda precisa de teste dinâmico no Postgres descartável; o teste atual é contratual/estático.

**Decisão desta rodada**
- Não alterar base de #515, não fazer cherry-pick e não integrar PRs: #515 está conflitada, sem Sprint 33 QA no HEAD observado e sem review independente.
- Não implementar fixture antes do replay/schema efetivo; evitar inferir seed de marketplace a partir de migration histórica.
- Próxima execução: inspecionar workflow completo e migrations consolidadas de categories/marketplaces, executar replay local se houver ambiente disponível, então acrescentar seed/cleanup idempotente no helper protegido. Em paralelo, construir teste dinâmico da Server Function (ou harness comportamental real) para provar erro essencial vs. falha auxiliar, e observar a requisição POST real antes de qualquer intercept Playwright.

**Checklist atualizado**
- [x] Revalidar HEAD, base, mergeability e estado Draft das #503/#513/#514/#515.
- [x] Revalidar workflows por SHA das #513/#514/#515.
- [x] Revalidar ausência de reviews independentes nas três PRs de código.
- [x] Ler a RPC auditada e o helper de fixture existente.
- [x] Reconfirmar que #515 não altera diretamente FeedPage, mas depende de #514 e compartilha Home com #513.
- [ ] Replay local e verificação efetiva de constraints/triggers/seeds.
- [ ] Seed/cleanup Marketplace via RPC local auditada.
- [ ] Teste dinâmico de erro essencial/auxiliar e fallback sem repetição.
- [ ] E2E real de retry e preservação dos cards.
- [ ] Reconciliar #515 sobre base atual preservando #513/#514.
- [ ] Homologação visual PM1, acessibilidade e revisão independente dos Pilares 01–03.


### Inspeção do workflow de replay e baseline real da main — 26/12/2026

**O workflow já fornece a infraestrutura de replay local necessária**
- `.github/workflows/rubi-local-authenticated-e2e.yml` inicia Supabase local em portas efêmeras, define Postgres 17.6, aplica migrations antes do bootstrap do Master, restaura migrations adiadas e aplica novamente o conjunto completo depois do Master descartável.
- O mesmo workflow captura um catálogo somente leitura do banco descartável e valida `server_version_num=170006`, histórico de migrations, tabelas, funções, triggers e ausência de políticas de escrita irrestrita PUBLIC/anon.
- Há etapa `Prove marketplace audited-only writes and public catalog field isolation`, que executa `scripts/rubi-local-marketplace-server-only-writes-smoke.sql`. O smoke comprova leitura de campos públicos, ocultação de metadados privados, bloqueio de INSERT/UPDATE/DELETE para anon/authenticated e grants da RPC de marketplace. **Não** cria nem valida produto em `public.products`.
- O fixture `scripts/rubi-local-story-fixture.mjs` cria fornecedor e registros de `hub_products` via RPCs de Hub; não serve como fixture do Marketplace e não deve ser reaproveitado como se os catálogos fossem equivalentes.
- O workflow executa a suite autenticada após vários smokes e fixtures; a fixture Marketplace deve ser adicionada como etapa própria depois de `seed-profiles` (Master e perfis existentes) e antes do teste que consome Feed. Cleanup precisa ocorrer após o E2E e antes de `supabase stop`; confirmar o ponto exato de encerramento no restante do workflow antes de editar.

**Baseline de `main` — problema ainda presente no código integrado**
- Em `src/lib/personalization.functions.ts` na `main` atual, `getPersonalizedFeed` ainda termina com `catch` que registra o erro e retorna `[]`. Assim, falha essencial de catálogo continua indistinguível de lista vazia.
- Além disso, várias consultas essenciais da função na `main` não inspecionam o campo `error` (mix/preferências/recently_shown/consultas de catálogo/fallback). Portanto não basta alterar o catch final: a reconciliação precisa classificar explicitamente as consultas essenciais e auxiliares, verificar `error` nas essenciais e degradar somente as auxiliares conforme contrato documentado.
- `src/lib/personalization.server.ts` já faz degradação explícita de `loadWeights()` para pesos padrão; esse caminho pode permanecer auxiliar. `verifyOptionalUser()` executa antes do try e suas falhas de autenticação já rejeitam a Server Function.
- O teste atual `src/lib/rubi-feed-mix.test.mjs` valida somente distribuição matemática de slots; não cobre banco, propagação de erros, fallback ou retry. O smoke de marketplace atual cobre grants de `marketplaces`, não o ciclo de `products`.

**Implicações para implementação**
- A infraestrutura local não é um bloqueio conceitual: já existe workflow que levanta Postgres 17.6 e aplica o replay. O que falta é adicionar fixture/cleanup específico de `products` e prova de erro/retry.
- Não criar marketplace novo por padrão: depois do replay, selecionar marketplace seed ativo por slug conhecido e validar `status='active'`. Se o seed estiver ausente/inativo, falhar com diagnóstico explícito em vez de criar entidade compartilhada silenciosamente.
- Criar uma categoria QA com slug exclusivo do run; chamar `rubi_manage_catalog_product_audited` pelo service_role local com o Master descartável como actor e status `active` (o Feed consulta active/published). Usar URL HTTPS `example.test`, imagem sintética estável em HTTPS e preço de QA. Registrar product_id/category_id em `GITHUB_ENV`; cleanup idempotente remove produto antes da categoria e nunca remove marketplace seed.
- O smoke de escrita atual não comprova a RPC de produto; adicionar verificação de Owner, não-Owner, atomicidade do audit log, rejeição de categoria inativa e rejeição de payload inválido sem alterar o catálogo de produção.

**Checklist desta inspeção**
- [x] Confirmar que workflow já provisiona Supabase/Postgres local e faz replay em duas fases.
- [x] Identificar smoke existente de marketplace e delimitar o que ele realmente prova.
- [x] Confirmar que fixture Story existente cria somente Hub catalog e não substitui Marketplace.
- [x] Reabrir baseline de `getPersonalizedFeed` na main e confirmar catch `return []` e ausência de verificação de erros em consultas essenciais.
- [ ] Adicionar fixture e cleanup Marketplace via RPC auditada, sem apagar marketplace compartilhado.
- [ ] Adicionar smoke SQL de grants/Owner/audit/rollback para a RPC de produto.
- [ ] Implementar e testar contrato de erros essenciais versus auxiliares.
- [ ] E2E de retry real com cards preservados e isolamento A→B/logout/unmount.
- [ ] Reconciliar #515 preservando as mudanças da #513/#514; CI completo e review independente.

**Próxima meta:** usar a infraestrutura de replay já existente para implementar a fixture de `products` no fluxo local, com smoke da RPC auditada e cleanup; em seguida atacar a função Feed no nível da consulta (não apenas o catch), e provar retry por Playwright com a chamada real observada.


### Revalidação integrada do contrato Feed na PR #515 — 26/12/2026

**Estado consultado diretamente nesta rodada**
- `main` permanece em `33f9003448cf560b4672e782d3f5171065628297`; nenhuma alteração ou merge foi feito nela.
- PR #515 permanece aberta/Draft, com base `fix/consumer-feed-auth-session-race-20261225`, HEAD `d049ab962fd60f5515ca24b4c5d54a08dd531b55` e `mergeable=false`. A PR #514 continua aberta/Draft e separada, baseada em `main`; não integrar #514 isoladamente sem reavaliar a cadeia.
- No HEAD consultado da #515, os workflows disponíveis por SHA são Hub V1 integration QA e RUBI Local Authenticated E2E — Four Profiles: **2/2 success**. Sprint 33 QA não aparece nesse conjunto; portanto não registrar CI completo. O job E2E autenticado concluiu com sucesso, mas isso não prova o cenário específico de falha/retry do Feed.
- Reviews registradas na #515: nenhuma revisão independente aprovada.

**Composição de código confirmada na branch #515**
- `src/routes/feed.tsx` importa e utiliza `createRubiFeedRequestCoordinator`; a composição preserva a coordenação por identidade/versão e invalidação no unmount herdada da #514.
- A mesma tela possui estados explícitos de erro e retry. O esvaziamento de produtos está associado à troca de identidade; a resposta só atualiza a tela quando o ticket ainda é atual.
- `src/lib/personalization.functions.ts` agora verifica erros das consultas essenciais do catálogo, fallback e reciclagem e relança a falha no catch final. Mix, preferências, histórico de vistos, gravação do histórico e afinidade degradam como recursos auxiliares, com avisos e sem transformar erro de catálogo em lista vazia.
- `src/routes/index.tsx` diferencia carregamento, erro com retry, lista, vazio legítimo e preserva a chamada/componente `ContinueBrowsing` no arquivo atual da branch.
- Os arquivos alterados na #515 incluem a função Feed, o coordenador compartilhado, testes de contrato, Feed e Home. Não há alteração de schema ou migration nesta PR.

**Lacunas que continuam bloqueando aceite**
- A existência do coordenador e dos estados visuais não substitui teste comportamental com FeedPage montado: resposta A atrasada após troca para B/logout, refresh de token do mesmo usuário sem flash, retry após erro real e descarte após unmount.
- O E2E Four Profiles atual não demonstra interceptação restrita da chamada POST real do Feed, falha de transporte seguida de retry bem-sucedido, nem preservação dos cards durante retry.
- A branch #515 ainda não está mergeable e não tem aprovação independente. Homologação PM1 e acessibilidade manual mobile/desktop também não foram comprovadas.
- O workflow local atual semeia perfis, mas não cria fixture de `public.products` via RPC auditada. A infraestrutura de replay existe; fixture Marketplace e cleanup ainda não foram implementados. O replay efetivo não foi executado nesta sessão, portanto seed ativo, triggers e constraints consolidadas permanecem sem confirmação dinâmica.

**Decisão técnica desta rodada**
- Não fazer merge, não retirar Draft e não alterar a base da #515: o bloqueio de mergeabilidade e a ausência de revisão independente permanecem.
- Não adicionar fixture às cegas: a migration histórica indica schema e seeds, mas só o replay local pode confirmar estado efetivo e relações/constraints finais. A fixture deve ser inserida depois de `seed-profiles`, usar marketplace ativo existente, categoria exclusiva por run, RPC Owner-gated e cleanup idempotente após o E2E.
- A correção de erro essencial vs. vazio está implementada na branch #515; falta prova dinâmica no banco e no browser. A próxima rodada deve fechar primeiro a fixture/cleanup no workflow e, em seguida, executar o teste real de erro/retry e isolamento de sessão no mesmo SHA.

**Checklist da meta Feed**
- [x] Revalidar main, HEAD/base/mergeability da #514/#515 e estado Draft.
- [x] Confirmar na branch #515 a presença do coordinator, estados de erro/retry e preservação de ContinueBrowsing.
- [x] Confirmar propagação de falhas essenciais e degradação de consultas auxiliares no código da branch.
- [x] Revalidar os workflows disponíveis no HEAD #515: 2/2 success; E2E Four Profiles passou.
- [ ] Sprint 33 QA no mesmo HEAD.
- [ ] Fixture Marketplace `products` via RPC auditada no Supabase local, com smoke Owner/não-Owner/audit/rollback e cleanup.
- [ ] Teste comportamental de erro real + retry com chamada POST identificada e interceptação restrita.
- [ ] Teste A→B/logout/refresh/unmount com FeedPage montado.
- [ ] Review independente, homologação PM1 e acessibilidade manual.
- [ ] Após todos os gates, integrar em ordem segura e revalidar na main pós-merge.



### Fixture Marketplace do Feed adicionada ao workflow local — 26/12/2026

**Implementação registrada na PR #515 — branch `fix/consumer-feed-error-semantics-20261225`**
- Criado `scripts/rubi-local-marketplace-feed-fixture.mjs` com modos `seed` e `cleanup`. O script recusa qualquer host Supabase fora de localhost/loopback e exige as credenciais locais do workflow.
- A fixture consulta um Marketplace preexistente com `status='active'`; não cria, atualiza nem remove Marketplaces. Se não houver um ativo, falha explicitamente.
- Cria uma categoria com slug exclusivo do `GITHUB_RUN_ID` e cria o produto sintético em `public.products` somente pela RPC existente `rubi_manage_catalog_product_audited`, usando o Master descartável como ator. Não usa `hub_products`, não cria RPC/tabela/migration e não escreve em produção.
- Confirma a linha correspondente em `admin_audit_log` antes de declarar a fixture pronta.
- Cleanup está no workflow com `if: always()`: verifica identidade exata do produto, remove primeiro o produto, exige categoria sem produtos e só então remove a categoria com id/slug/nome exatos. Marketplace e registro histórico de auditoria não são removidos.
- Criado `scripts/rubi-local-marketplace-feed-audit-smoke.sql`: verifica grants da RPC (service_role permitido; anon/authenticated negados), sucesso Owner com auditoria, rejeição de não-Owner, payload inválido e rollback do produto quando a inserção de auditoria falha. O smoke roda em transação e termina em `ROLLBACK`; trigger de falha é instalado apenas imediatamente antes do caso de rollback.
- Criado `src/lib/rubi-local-marketplace-feed-fixture.test.mjs` com contratos estáticos de isolamento local, uso da RPC, não-mutação de Marketplace, ordem de cleanup, limites do smoke e integração do workflow.
- Workflow `.github/workflows/rubi-local-authenticated-e2e.yml` agora inclui os caminhos novos, executa os contratos, cria a fixture após os perfis, instala `psql` antes do smoke, executa a verificação transacional e limpa a fixture após o E2E mesmo em falha.

**Commits da implementação**
- Fixture: `c40c365a111b37709ffd609c80e10c26875feb3b`.
- Smoke SQL: `13ece4dd57b93eaaea925767b04a994dfc848e05` (inclui ajustes de psql, tipo de `entity_id` e escopo do trigger de rollback).
- Contratos: `48f10b1a668d5754018696cdee77f7a6ec016101`.
- Workflow: `0c0f7737e6cb50996e48c984dea834091930971e` (inclui correções de escape preservando os scripts shell preexistentes).
- Último HEAD da #515 consultado: `6202d6ee62f6d44dee8df8ff641003b3578b6b51`; contém os arquivos e ajustes acima.

**Validação e limites**
- Inspeção do patch confirmou que os novos passos estão no workflow: fixture depois de `seed-profiles`, smoke depois da instalação de `psql`, cleanup com `if: always()`.
- Verificações estáticas feitas por leitura dos arquivos confirmaram: guard local, Marketplace ativo preexistente, RPC Owner, ausência de escrita em Marketplace, exclusividade da categoria, produto antes da categoria no cleanup, verificação de categoria vazia e rollback transacional.
- A migration de auditoria confirma que `admin_audit_log.entity_id` é `text` sem FK para produto; o cleanup preserva a auditoria mesmo depois de excluir o produto. `recently_shown` e `favorites` referenciam `products` com `ON DELETE CASCADE`.
- **Não foi possível declarar replay/teste executado nesta rodada:** nenhum workflow run foi retornado para o novo HEAD quando consultado. Portanto o Node test, replay PostgreSQL 17.6, RPC, smoke e cleanup permanecem aguardando execução no GitHub Actions.
- PR #515 permanece Draft, com base #514 e `mergeable=false`; sem review independente. `main` permanece em `33f9003448cf560b4672e782d3f5171065628297`. Nenhum merge ou escrita em produção ocorreu.

**Checklist da meta fixture**
- [x] Fixture exclusiva para `public.products`, separada de `hub_products`.
- [x] Reutilizar Marketplace ativo; não criar/alterar Marketplace.
- [x] Criação por RPC Owner-audit existente.
- [x] Evidência de auditoria conferida pelo helper.
- [x] Smoke SQL para grants, Owner, não-Owner, payload inválido e rollback.
- [x] Cleanup idempotente e condicionado à identidade exata; produto antes da categoria.
- [x] Workflow chama seed, smoke e cleanup em ordem.
- [ ] Node static contract executado no runner.
- [ ] Replay real e smoke no PostgreSQL 17.6.
- [ ] Confirmar execução do cleanup no job, inclusive em falha.
- [ ] Ligar fixture ao E2E Feed com falha real/retry e sessão A→B/logout/refresh/unmount.
- [ ] Review independente, homologação PM1/acessibilidade e rebase seguro da cadeia.

**Próxima meta:** obter o primeiro run do workflow no HEAD atualizado, corrigir qualquer falha observada no runner e só então conectar o produto de fixture à prova E2E de carregamento/erro/retry. Não considerar a fixture validada até seed, smoke e cleanup passarem no mesmo run/HEAD.


### Prova E2E de retry do Feed e preservação dos cards — 26/12/2026

**Aprimoramentos posteriores à primeira fixture**
- A fixture agora prepara o consumidor descartável com preferência explícita pela categoria exclusiva do produto QA. Isso torna determinística a seleção do produto no bucket relevante do Feed sem inserir avaliação, review_count, venda ou popularidade sintética.
- Cleanup remove apenas o identificador da categoria QA de `user_preferences`, preservando outras categorias/preferências; em seguida remove produto e categoria na ordem segura.
- Revisão do fluxo React encontrou uma lacuna adicional: `retryCount` reiniciava o efeito e recriava o coordenador de sessão. Como o coordenador começava sem identidade, o mesmo usuário podia ser tratado como troca de conta e ter os cards limpos no retry. A #515 agora mantém o coordenador em `useRef`, atravessando reinícios do efeito; troca real de usuário continua limpando os cards, e respostas obsoletas/unmount continuam invalidados.
- Adicionado cenário Playwright `consumer Feed preserves current cards through a transient failure and recovers on retry`, incluído no grep e na matriz de cenários obrigatórios do workflow para mobile e desktop (mínimo 2 resultados).
- O cenário aguarda o produto real da fixture, aciona `supabase.auth.refreshSession()` para disparar `TOKEN_REFRESHED`, intercepta somente POST cujo corpo contém `userId` e `limit: 12`, injeta uma falha 503 única, confirma alerta e preservação do card, depois pausa a requisição de retry para comprovar que o card continua visível enquanto a resposta está em voo; por fim libera a resposta e exige recuperação sem erro.
- O teste não usa interceptação genérica de todas as chamadas: autenticação, assets e outros RPCs continuam passando sem alteração.

**HEAD atualizado da PR #515**
- Último HEAD: `a8f90c84ecc11197048c108f67f7521e9877a43e`.
- Arquivos atualizados: `src/routes/feed.tsx`, `scripts/rubi-local-marketplace-feed-fixture.mjs`, `scripts/rubi-local-authenticated.e2e.spec.mjs`, `src/lib/rubi-local-marketplace-feed-fixture.test.mjs` e workflow local.
- Verificações estáticas por leitura do conteúdo no HEAD confirmaram guard local, seleção de Marketplace ativo sem mutação, RPC Owner, preferência QA e cleanup seletivo, ordem produto→categoria, smoke transacional, coordenador persistente, interceptação de Feed restrita, retry pausado e cenário obrigatório em duas viewports.
- **Ainda sem execução dinâmica:** consulta de check-runs e workflow-runs para o HEAD `a8f90c8` retornou zero resultados. Portanto não marcar Node test, replay PostgreSQL, smoke RPC, cleanup ou Playwright como aprovados. A ausência de run não é sucesso.
- PR #515 segue Draft, base #514, `mergeable=false`, sem review independente. PR #514 segue Draft e mergeable; ainda não integrada. `main` continua `33f9003448cf560b4672e782d3f5171065628297`.

**Checklist atualizado**
- [x] Fixture local de `products` via RPC Owner-audit, usando Marketplace ativo existente.
- [x] Categoria exclusiva por run e preferência explícita temporária para seleção determinística no Feed.
- [x] Cleanup condicional da preferência QA, produto e categoria; Marketplace preservado.
- [x] Smoke SQL com Owner, não-Owner, grants, payload inválido e rollback de falha de auditoria.
- [x] Correção do coordenador para persistir entre retry effects e preservar cards de mesma identidade.
- [x] E2E de erro transitório, cards preservados durante falha/retry em voo e recuperação, exigido em mobile/desktop.
- [ ] Executar workflow completo no mesmo HEAD e corrigir qualquer falha real.
- [ ] Confirmar evidência do replay PostgreSQL 17.6, RPC, smoke, cleanup e relatório Playwright.
- [ ] Homologação PM1/acessibilidade e revisão independente.
- [ ] Rebasear #515 sobre a sequência integrada #514/#513 e revalidar antes de qualquer merge.

**Próxima meta:** acompanhar o primeiro run dinâmico do workflow no HEAD atualizado. Se o runner não disparar, investigar o evento/integração do GitHub antes de qualquer declaração; se disparar, corrigir somente falhas observadas e repetir até fixture, smoke e E2E passarem no mesmo SHA.


### Snapshot final desta rodada — 26/12/2026
- HEAD mais recente da PR #515 após incluir também a asserção de que o cenário Feed retry está no grep obrigatório do CI: `b93e38ddc8202bb358852bbff3bd6e6b0d1f26f7`.
- #515 continua Draft, base #514, `mergeable=false`, sem revisão independente. As últimas execuções listadas para a branch #515 ainda são antigas, no SHA `d049ab9`; não há run nem check-run associado ao HEAD atual. Não atribuir aprovação dinâmica às alterações recentes.
- #514 continua Draft e mergeable=true, mas sem revisão independente e sem integração. A ordem de dependência permanece preservada.
- #503 continua Draft e mergeable=true no HEAD `5a249c17274c2b01379b1938394c937dd5a4f86d`. O Sprint 33 QA para esse HEAD está **queued** (run `52017244351`); ainda não considerar concluído.
- `main` continua em `33f9003448cf560b4672e782d3f5171065628297`. Nenhuma integração, escrita ou migration em produção foi feita.
- A documentação desta sprint foi conferida novamente antes do registro; o próximo gate permanece a execução real da cadeia #515 no mesmo HEAD, seguida de review e homologação.



### Revalidação de CI e dependências — 26/12/2026 (continuação)

**Snapshot consultado diretamente no GitHub**
- PR #515: HEAD `b93e38ddc8202bb358852bbff3bd6e6b0d1f26f7`, base `fix/consumer-feed-auth-session-race-20261225` (#514), Draft, aberta, `mergeable=false`.
- PR #514: HEAD `f9e56f6b1482037a810d4280e70223699313ec76`, base `main`, Draft, aberta, `mergeable=true`.
- PR #503: HEAD `c0c32cda175e5b77eab704984f7aa6f18346bbe0`, Draft, aberta, `mergeable=true`.
- Reviews de #514 e #515: nenhuma submissão registrada; aprovação independente continua pendente.
- Main: SHA `33f9003448cf560b4672e782d3f5171065628297`, sem alteração nesta rodada.

**CI — distinção obrigatória por SHA**
- A consulta de check-runs do HEAD atual #515 (`b93e38d`) retornou zero checks.
- A listagem de Actions da branch #515 mostrou execuções concluídas mais recentes no SHA anterior `d049ab962fd60f5515ca24b4c5d54a08dd531b55`: Hub V1 integration QA e Four Profiles E2E, ambas success. Elas não validam `b93e38d`.
- O workflow autenticado está ativo e seus filtros de PR incluem `src/routes/**`, `src/lib/**`, o fixture, o SQL smoke e o E2E. Portanto, não atribuir a ausência de run a uma aprovação nem concluir causa raiz sem logs/evento do runner.
- PR #503: run Sprint 33 QA `52017334815` está `in_progress`. Na consulta dos jobs, todos os contratos/regressões listados até então estavam success; TypeScript estava in_progress; ESLint e Production build ainda pending. A execução não está concluída.

**Revisão de código adicional**
- Inspecionados os patches da fixture, SQL smoke, workflow, E2E e `src/routes/feed.tsx` na #515.
- O coordenador persistente em `useRef` mantém versão entre reinícios do efeito; `invalidate()` invalida respostas pendentes sem apagar a identidade atual, e o próximo `begin` da mesma conta não classifica retry como troca de identidade.
- O E2E intercepta somente POST cujo corpo corresponda a `userId` e `limit: 12`, injeta um único 503 e segura a resposta de recuperação para verificar card visível durante o retry. A execução real ainda é necessária para confirmar que o payload da server function corresponde a esse contrato.
- Cleanup verificado: exige título/ID/categoria exatos, remove produto antes da categoria, retira somente a categoria QA das preferências e não altera Marketplace preexistente.
- Não foi executado localmente PostgreSQL 17.6, Supabase ou Playwright nesta sessão; os resultados dinâmicos continuam pendentes.

**Checklist da rodada**
- [x] Reconsultar heads, bases, Draft/mergeable e reviews de #503/#514/#515.
- [x] Confirmar que os checks verdes conhecidos de #515 pertencem a SHA anterior.
- [x] Inspecionar diff de fixture, smoke, workflow, Feed e retry E2E.
- [x] Confirmar que main permaneceu no SHA de referência.
- [ ] Obter CI completo no HEAD `b93e38d` (Node contract, replay PostgreSQL 17.6, seed, smoke, E2E mobile/desktop e cleanup).
- [ ] Concluir Sprint 33 QA de #503 no HEAD atual.
- [ ] Review independente, homologação PM1 e acessibilidade para #514/#515.
- [ ] Integrar #514 antes de retargetar #515; revalidar tudo no SHA pós-merge, somente após gates e autorização.

**Próxima meta verificável:** obter e inspecionar os resultados finais do run #503 e fazer aparecer uma execução do workflow autenticado vinculada exatamente ao HEAD #515 `b93e38d`. Se o CI revelar falha, corrigir o ponto específico; não marcar nenhum gate dinâmico como aprovado antes do run completo.


### Fechamento do QA documental e rechecagem da cadeia — 26/12/2026 (rodada seguinte)

- O novo run **Sprint 33 QA #52017583358** concluiu com `success` exatamente no HEAD atual da PR #503: `a46b38280f763f47e4841edc44d9c2efcb757d9c`. O endpoint de check-runs também retornou `qa: completed/success` para esse SHA. Assim, o gate Sprint 33 QA da documentação #503 está aprovado nesse commit.
- PR #503 continua Draft e mergeable; não houve review independente nem integração.
- PR #514 continua Draft, mergeable, sem review independente. PR #515 continua Draft, mergeable=false, sem review independente.
- Rechecagem da branch #515: não há check-runs no HEAD `b93e38d`. Os dois workflows concluídos mais recentes na branch continuam no SHA anterior `d049ab9`; não usar esses resultados como evidência da fixture/retry adicionados depois.
- A revisão da lista de arquivos da #515 confirma que as alterações de Feed, fixture, smoke SQL e E2E estão no patch. O workflow autenticado foi inspecionado na branch base #514 e em main para comparar os gatilhos; a execução no SHA #515 ainda não apareceu. O gate dinâmico de PostgreSQL/Playwright permanece pendente.
- Reviews formais submetidos: zero nas PRs #503, #514 e #515.
- Main continua em `33f9003448cf560b4672e782d3f5171065628297`; nenhum merge ou write em produção.

**Checklist desta rodada**
- [x] Concluir e confirmar Sprint 33 QA #503 no mesmo SHA documental `a46b382`.
- [x] Revalidar estado, dependências e reviews de #503/#514/#515.
- [x] Confirmar ausência de check-run atual na #515 e não atribuir resultados antigos ao novo código.
- [ ] Fazer o workflow autenticado executar no HEAD exato #515 e validar fixture, PostgreSQL 17.6, seed, smoke, E2E mobile/desktop e cleanup.
- [ ] Obter review independente e homologação PM1/acessibilidade.
- [ ] Integrar a cadeia em ordem: #514 primeiro; #515 somente depois de retarget/rebase e revalidação no novo SHA.

**Próxima meta verificável:** resolver a ausência de execução do workflow na #515 sem enfraquecer os critérios do CI, obter os checks no SHA exato e validar o comportamento real do Feed em mobile e desktop. A conclusão do Sprint 33 QA da #503 não substitui essa prova.


### Diagnóstico do workflow-base da PR #515 — 26/12/2026

- Comparação direta do arquivo `.github/workflows/rubi-local-authenticated-e2e.yml` na base da #515 (#514) e em `main`: ambas as versões não contêm os novos passos `rubi-local-marketplace-feed-fixture.mjs seed/cleanup`, o smoke `rubi-local-marketplace-feed-audit-smoke.sql` nem o cenário de retry novo.
- Esses passos estão apenas no patch da #515. Em eventos `pull_request`, o workflow executado é definido pela versão disponível na branch-base, portanto não se pode assumir que o workflow alterado somente dentro da #515 já execute seus próprios novos passos antes de a base receber essas mudanças.
- O workflow-base atual inclui filtros amplos para `src/routes/**`, `src/lib/**` e o E2E, mas não inclui os novos scripts/SQL no path filter. Mais importante: seu conteúdo não executa a fixture/smoke novos. Isso explica por que um eventual run do workflow antigo não seria suficiente como prova para o novo teste.
- Não alterei #514 para adicionar referências a scripts ainda ausentes nela: isso faria a PR de dependência depender de arquivos que só existem na filha #515 e poderia quebrar a validação da #514. Também não tirei #515 de Draft nem fiz push/merge para forçar evento.
- Caminho seguro: manter o workflow e os scripts co-localizados na #515; após a #514 ser revisada/aprovada e integrada, rebasear #515 sobre a nova base, confirmar que a versão do workflow da base contém os passos necessários e disparar/obter o evento de homologação apropriado sem reduzir gates. Se for necessário validar antes, usar um workflow de teste explicitamente suportado que rode o patch completo em branch descartável, sem tocar produção.

**Checklist complementar**
- [x] Identificar diferença entre workflow no patch #515 e workflow disponível na base #514/main.
- [x] Evitar modificar #514 com referências a arquivos que ainda não existem na base.
- [x] Manter #515 Draft e a cadeia de dependência intacta.
- [ ] Integrar #514 somente após review independente e gates próprios.
- [ ] Rebasear #515, confirmar workflow-base atualizado e obter run que execute explicitamente fixture, smoke, Playwright retry e cleanup.

**Próxima meta:** fechar a revisão e homologação da #514 como pré-requisito técnico, sem merge automático; depois sincronizar #515 para que o workflow-base realmente execute a nova prova completa. Até lá, #515 permanece implementação preparada, não homologada.


## Atualização de evidências — 26/12/2026 (rodada de homologação)

- **PR #503 / checklist central:** HEAD `1d5eae16662f335f380bdff0db14439555f77050`. Sprint 33 QA run `52021337537` concluiu `success` exatamente nesse SHA; job `qa` completou build, testes de regressão listados no workflow, TypeScript, ESLint e build de produção. Não houve artifact nesse run. A PR continua Draft, sem review independente.
- **PR #514 / dependência do Feed:** HEAD `f9e56f6b1482037a810d4280e70223699313ec76`. Runs `52013443446` (Sprint 33 QA), `52013443451` (Hub V1 integration QA) e `52013443441` (RUBI Local Authenticated E2E — Four Profiles) concluíram `success` no mesmo SHA. O E2E confirmou Supabase local descartável, migrations, vários smoke PostgreSQL, quatro perfis em mobile/desktop, evidência sanitizada e encerramento do Supabase local. A PR permanece Draft e sem review independente.
- **Limite da evidência #514:** esse E2E não executou o fixture específico Marketplace Feed, o smoke `rubi-local-marketplace-feed-audit-smoke.sql` nem o novo cenário de falha/retry de #515, pois os passos não existem no workflow presente em `main`/base #514.
- **PR #515 / implementação Feed error semantics:** HEAD `b93e38ddc8202bb358852bbff3bd6e6b0d1f26f7`; nenhum workflow run foi retornado para esse SHA no evento `pull_request`. A branch contém os passos e contratos novos no workflow atualizado (`e87796c`), mas a versão do workflow na base #514/main não contém esses passos. Não contar CI antigo de `d049ab9` nem CI da dependência #514 como validação da implementação específica de #515.
- **Revalidação do QA central:** run `52021829277` terminou `completed/success` no HEAD exato `90e2e16a6e8a3cf89a06f2fd5f704bd8236ef344`; job `qa` aprovou regressões, TypeScript, ESLint e build de produção. Não há artifact nesse run. A PR #503 continua Draft e sem review independente.
- **Divergência da dependência #515:** comparação GitHub `f9e56f6...b93e38d` retornou `diverged`, `ahead_by=49`, `behind_by=4`, merge-base `e857111`. A branch-base #514 está em `f9e56f6`, mas #515 ainda precisa ser sincronizada/rebaseada sobre a base atual; não tentar integrar enquanto `mergeable=false`. A comparação não autoriza inferir ausência de conflitos resolvidos, e não foi feita alteração na branch.
- **Decisão de integração:** manter #514 e #515 em Draft; sem merge, sem alteração na `main` e sem escrita/migration em produção. #515 continua dependente de #514. Primeiro obter review independente e autorização para integrar #514; depois sincronizar/rebasear #515 e provar no mesmo SHA o fixture, smoke PostgreSQL, Playwright de falha/retry e cleanup.


## Snapshot vigente — auditoria da main em 28/12/2026

Main consultada: 6b6ec40ad01c25402429b7bf3b3a1d42038a1d92.

| PR | Estado atual observado | Tratamento correto |
|---|---|---|
| #504 | merged | Integrada; não significa pilar automaticamente 100%. |
| #511 | merged | Integrada; manter critérios de suporte e regressão pós-merge. |
| #513 | merged | Integrada; evidências antigas de ambiente local não são aceitas no método atual. |
| #514 | merged | Integrada; revalidar no SHA atual da main. |
| #505–#510 | closed, sem merge | Não contabilizar como código integrado; inspecionar main e reaplicar lacunas necessárias. |
| #515 | closed, sem merge | Não contabilizar como implementação integrada. |
| #512 | open; base #510 | Bloqueada pela dependência fechada sem merge; retarget só após reconstruir a cadeia sobre main. |
| #516–#519 | open, Draft, dirty | Conflitos com main; checks antigos verdes não substituem resolução nem CI no novo SHA. |
| #503 | open, Draft; 160 ahead / 250 behind; diverged | Atualização documental não resolve divergência; precisa reconciliação segura antes da revisão. |

**Evidência de Supabase Local:** qualquer E2E/workflow que inicialize Supabase Local ou aplique migrations em banco descartável fica registrado somente como histórico. Não conta para pontuação ou aprovação na estratégia atual. Não executar esse fluxo novamente.

**Regra de status:** integrado exige merge confirmado e revalidação pós-merge. Aprovado exige review independente. CI verde de branch, por si só, não satisfaz nenhum desses dois estados. Inspeção visual PM1, acessibilidade manual, isolamento persistido/RLS e demais propriedades sem método de teste permitido permanecem pendentes, não presumidas.

**Próxima ação:** reconstruir as PRs bloqueadas sobre a main atual por escopo mínimo, sem trazer histórico obsoleto, sem apagar cenários e sem escrita no Supabase. Nenhuma alteração de produção ou merge foi executado nesta auditoria.


## Reconciliação de alertas por inspeção direta da main — 28/12/2026

Main SHA: 6b6ec40ad01c25402429b7bf3b3a1d42038a1d92.

A leitura direta dos arquivos da main confirmou que as capacidades de produto das PRs fechadas #507–#510 já estão presentes na main, mesmo que essas PRs individuais tenham sido fechadas sem merge:
- src/lib/engagement.functions.ts (blob 7952f2201893d0f8fed049b69f8567eea0a72540): createPriceAlert com detecção de duplicidade e recuperação de colisão 23505; updatePriceAlertTarget com comparação de expectedTargetPrice; setPriceAlertActive restrito ao proprietário e a alertas não disparados; deletePriceAlert com filtro por user_id.
- src/routes/alerts.tsx (blob 4cf1d59753244a514354f26a9236e4dc43d521d6): ações de editar, pausar/reativar e excluir, com serialização de ações pendentes e aria-busy.
- src/routes/product/$slug.tsx (blob 2a3fcd8a36bbe01d445693435060dd03ceeda850): criação de alerta já trata alreadyExists e os campos de vídeo estão alinhados à correção de seleção/legenda que aparece no diff da #512.
- src/lib/rubi-notification-integrity.test.mjs (blob c3986f0850a2e8c59461f6bd6b4b7af520277460): contratos presentes para serialização, pausa/retomada, edição concorrente/stale-write e criação duplicada.

**Conclusão de escopo:** não reaplicar nem fazer merge redundante de #507–#510. A inspeção de código confirma presença dos fluxos e contratos estáticos citados na main. Isso não comprova concorrência real no PostgreSQL, isolamento real entre usuários ou homologação visual. Esses comportamentos permanecem limitados pela política de não usar Supabase Local nem escrever em Supabase conectado/produção.

A #512 contém também alterações de workflow/spec que iniciam Supabase Local descartável; esse método não pode ser executado novamente. A correção de consulta/legenda no produto que aparece no patch da #512 já está presente na main. Assim, a #512 não deve ser integrada às cegas: comparar integralmente o diff contra a main, separar qualquer mudança funcional ainda ausente e não transportar o workflow E2E proibido. Manter a PR aberta até decisão de escopo/revisão, sem contar como requisito pendente se não houver delta funcional.
