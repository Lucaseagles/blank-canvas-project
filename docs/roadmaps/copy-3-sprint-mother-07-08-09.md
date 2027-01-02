# Copy 3/9 — Sprint Mãe dos Pilares 07, 08 e 09

**Objetivo:** fechar a jornada de Perfil/Identidade, Notificações/Comunicação e Suporte/Atendimento com evidências funcionais, administrativas, de segurança e de experiência. Esta PR é o índice/orquestrador da Copy 3/9; alterações de produto devem permanecer em PRs filhas pequenas, independentes quando possível e sincronizadas com a main vigente.

**Baseline verificada:** `main` em `8872737657fd0dca7753c23096ab36e8726af8e0` (29/12/2026). O SHA foi confirmado diretamente na referência `main`. Não usar baseline antiga de PRs abertas como se fosse estado atual.

## Regras invioláveis

1. Não alterar diretamente a `main`; toda implementação deve passar por PR.
2. Não executar escrita, migration, DDL, DML, grants, policies, seed, Storage mutation ou publicação no Supabase conectado/produção.
3. Não iniciar ambiente remoto ou local descartável que exija ação/credencial do usuário sem autorização explícita.
4. Reaproveitar rotas, tabelas, RPCs, componentes e contratos existentes; não criar uma segunda central de notificações, FAQ ou bolha de suporte.
5. Não liberar `commercial_admin` ou `support_admin` antes da matriz de capacidades server-side, RLS/grants aplicáveis e testes de negação/aceitação.
6. Existência de tela, tabela, migration ou teste estático não equivale a homologação funcional.
7. Não simular envio, entrega, leitura, resposta, pagamento ou resolução. Estados precisam corresponder a evidências reais.
8. Cada PR filha deve executar os gates pertinentes no mesmo HEAD, passar por revisão e receber aprovação formal antes de merge. Nenhum merge será feito por presunção.
9. Não usar `continue-on-error`, ignorar falhas, enfraquecer testes ou substituir E2E real por contrato estático sem declarar a limitação.
10. Visual PM1: azul, preto/navy e azul-claro, com prata/dourado discretos; responsivo, acessível, sem rosa, sobreposição, texto vertical ou animação em loop.

## Critério de classificação

- 🟢 **VERDE — evidência concluída:** implementação e validação pertinente confirmadas no mesmo HEAD.
- 🔵 **AZUL — existente/parcial:** estrutura presente, mas integração, cobertura ou homologação pendente.
- 🔴 **VERMELHO — lacuna confirmada:** comportamento necessário ainda não encontrado/implementado.
- **NÃO VERIFICADO:** evidência insuficiente; não aprovar nem presumir ausência definitiva.

## Linha de base técnica

### Pilar 07 — Perfil e identidade

Arquivos/contratos encontrados na main:
- `src/routes/profile.tsx`: rota de perfil existente; inclui edição de nome, preferências/interesses, sessão e recursos de acompanhamento/vitrine.
- `src/hooks/useNotificationPreferences.ts`: preferências vinculadas ao consumidor.
- `src/lib/rubi-admin-profiles.functions.ts` e `src/components/admin/RubiAdminProfilesAdmin.tsx`: governança de perfis administrativos limitados.

Estado inicial:
- 🔵 Identidade básica, preferências, interesses e sessão existem.
- 🔵 A fronteira de dados pessoais (`profiles`/`user_preferences`) e identidade comercial (`commercial_profiles`) já existe no banco; a página `/profile` também reúne vitrine/indicação junto a dados pessoais, então a experiência precisa tornar os contextos claros sem apagar funcionalidades existentes.
- 🔵 A tabela `commercial_profiles` já separa `consumer`, `merchant` e `partner`, com `partner_type`, `business_name`, `business_document` e status `pending/approved/rejected`; não criar uma tabela paralela.
- 🔵 RLS de `commercial_profiles` permite leitura própria e solicitação própria pendente; o grant de INSERT é limitado a colunas e não há grant direto de UPDATE para authenticated na migration examinada. Revisar como consumidor corrige dados e como solicitações são alteradas via serviços autorizados.
- 🔵 Há funções e serviços que exigem perfil comercial aprovado antes de liberar operações de lojista/parceiro; administração de perfis e aprovações ainda usa `requireOwnerRole`.
- 🔴 A concessão de `commercial_admin` e `support_admin` está deliberadamente bloqueada no servidor até que a matriz de capacidades seja implementada/homologada.
- NÃO VERIFICADO: integração completa da UI do consumidor com `commercial_profiles`, ciclo de edição/retificação, exportação/exclusão conforme política e histórico de alterações ponta a ponta.

Aceite:
- Dados pessoais e preferências com titularidade e isolamento por usuário.
- Identidade comercial/creator/seller separada da identidade pessoal, com vínculo explícito e sem promoção automática.
- Consentimentos com finalidade, versão, data, origem e revogação quando aplicável; não inferir consentimento a partir de uso.
- Sessões e troca de conta não podem vazar cache/dados entre usuários.
- Admin só acessa dados necessários à sua capacidade, com trilha de auditoria e minimização de dados.
- Estados de carregamento, erro, vazio e sucesso; UX responsiva e acessível.

### Pilar 08 — Notificações e comunicação

Arquivos/contratos encontrados na main:
- `src/routes/alerts.tsx`: central existente que apresenta alertas de preço e notificações da conta, com filtro all/unread/read, contagem de não lidas, marcação individual e em lote.
- `src/lib/engagement.functions.ts`: `getNotifications`, `markNotificationRead` e `markAllNotificationsRead`, além de operações de alertas de preço.
- `src/hooks/useNotificationPreferences.ts` e `src/lib/push.functions.ts`: preferências e operações de Push.
- `src/routes/admin/notifications.tsx`: templates e histórico.
- `src/routes/admin/notification-intelligence.tsx`: indicadores operacionais; encaminha para a administração de notificações.
- Não criar uma terceira central nem confundir alertas de preço com a inbox geral.

Estado inicial:
- 🔵 Inbox, leitura individual/em lote e filtros estão implementados; precisa confirmar persistência/isolamento e cobertura por tipo de notificação.
- 🔵 Preferências e infraestrutura Push existem; escopo de categorias, consentimento, frequência, revogação e ciclo de vida de dispositivos precisa de auditoria aprofundada.
- 🔵 Templates, histórico e inteligência existem; não comprovam um ciclo completo de campanhas, agendamento, aprovação, idempotência e entrega.
- 🔴 Campanhas/agendamento/segmentação com prévia e aprovação não foram comprovados como fluxo completo.
- 🔴 Estados reais de entrega e deduplicação por destinatário/campanha precisam ser demonstrados; não rotular tentativa como entrega.
- NÃO VERIFICADO: destinos internos, deep links autorizados, expiração/arquivamento e política de retenção aplicada ponta a ponta.

Aceite:
- Uma única inbox geral com filtros/categorias coerentes; alertas de preço continuam como tipo de conteúdo, sem duplicar produto/alerta.
- Preferências por categoria/canal respeitam consentimento, opt-out e frequência, sem degradar notificações transacionais necessárias.
- Cada campanha tem público elegível, preview, aprovação, janela de envio, idempotência, limites e trilha de auditoria.
- Separar queued/sent/delivered/read/failed/unknown somente quando a infraestrutura comprovar cada estado; Push entregue não pode ser inferido apenas de subscription existente.
- Retentativas controladas, deduplicação, falhas observáveis e histórico por campanha/destinatário sem exposição indevida.
- Testar troca de conta, dispositivos, preferências revogadas, duplicidade, concorrência e indisponibilidade do provedor.

### Pilar 09 — Suporte, ajuda e atendimento

Arquivos/contratos encontrados na main:
- `src/components/support/SupportFloatingBubble.tsx`: bolha global existente; preservá-la e manter FAQ, persistência autenticada, abertura do popup, auto-scroll e encaminhamento ao WhatsApp.
- `src/routes/admin/support.tsx`: página administrativa atual com abas Base de Conhecimento, Lacunas e Análises.
- `src/lib/support-faq-admin.functions.ts`: CRUD de FAQ protegido por `requireOwnerRole` e RPC auditada `rubi_manage_support_faq_audited`.
- `src/lib/admin-support.functions.ts`: consultas administrativas de conversas/FAQ e lacunas, protegidas por `requireOwnerRole`.
- `src/support/SupportKnowledgeBase.tsx`, `src/support/SupportGaps.tsx`, `src/support/SupportAnalytics.tsx`.
- Persistência de conversas em `support_conversations`; logs de dúvidas sem resposta em `support_chat_log`.

Estado inicial:
- 🔵 Bolha, FAQ, persistência e encaminhamento existem; preservar comportamento já estabelecido.
- 🔵 Base de conhecimento, lacunas e análises existem.
- 🔴 Fila operacional de tickets com atribuição, prioridade, resposta humana, transferência e encerramento não foi encontrada nos componentes/serviços auditados.
- 🔴 Papéis de suporte com autorização efetiva por capacidade ainda não estão implementados; serviços administrativos identificados usam `requireOwnerRole`.
- NÃO VERIFICADO: SLA, notificações de atualização do ticket, reabertura, anexos seguros, retenção e trilha completa de mensagens humanas.

Aceite:
- Ticket/conversa com estados explícitos (novo, aberto, aguardando consumidor, aguardando equipe, resolvido/encerrado), prioridade, categoria, responsável e timestamps.
- Resposta humana identificada, histórico append-only quando aplicável, transferência com motivo e responsável anterior/novo, reabertura controlada.
- Continuidade do histórico para consumidor e equipe, respeitando titularidade e minimização.
- WhatsApp é handoff externo; não declarar que mensagens/atendimentos externos foram sincronizados sem integração comprovada.
- FAQ e lacunas continuam como fonte única de conhecimento e alimentam sugestões sem alterar conteúdo automaticamente.
- Métricas derivadas de eventos reais, sem fabricar SLA ou taxa de resolução.
- Acesso de suporte separado de comercial e Master, com auditoria de leitura sensível e mutações.

## Achados adicionais de segurança e arquitetura (29/12/2026)

### Perfil e consentimento — estruturas existentes a reaproveitar

- `commercial_profiles` já implementa identidades por público (`consumer`, `merchant`, `partner`) com status e campos específicos; serviços de portal/atacado exigem perfil aprovado antes de liberar operações.
- A migration limita RLS à leitura e solicitação pendente do próprio titular; mutações administrativas são Owner-only. O fluxo de correção de dados do perfil comercial pelo próprio titular precisa ser confirmado antes de propor mudanças.
- Existe documentação anterior detalhada em `docs/privacy/sprint-391-consent-and-personalization-governance.md`. Ela já inventaria writers de analytics e descreve a necessidade de consentimento versionado por finalidade, estado desconhecido/aceito/recusado/revogado, enforcement server-side e separação entre analytics, personalização, gamificação, social proof, WhatsApp e Push.
- A própria documentação classifica como lacuna técnica a ausência de um gate geral visível no writer canônico `trackEvent`, no app shell e em `PopupTimingController`. Isso deve ser revalidado no HEAD atual e incorporado; não criar ledger ou tabela de consentimento duplicada sem examinar primeiro os contratos existentes.
- `profiles.whatsapp_opt_in`, opt-out de Social Proof, preferências Push/retention e categorias explícitas têm finalidades diferentes. Nenhum deve ser tratado como consentimento geral de analytics.
- A revisão de consentimento exige classificação de finalidade e revisão jurídica apropriada; esta auditoria técnica não emite conclusão legal.

### Notificações — fronteira de escrita excessivamente ampla

- A migration `20260821021122_b5ad9610-92da-4cb1-bb6d-29b8f83fe4d5.sql` cria `notifications` e a policy `Users can manage their own notifications` como `FOR ALL TO authenticated`, com `USING/WITH CHECK auth.uid() = user_id`.
- A mesma policy reaparece em migrations de agosto. A condição por usuário isola linhas, mas `FOR ALL` não limita a operação a marcar como lida: permite operações de escrita/deleção na própria linha se os grants de tabela também permitirem.
- O servidor já possui `markNotificationRead` e `markAllNotificationsRead`, ambos filtrando por `user_id`; esses caminhos são melhores pontos para uma futura fronteira de escrita restrita.
- A migration de `notification_logs` já adota padrão mais restrito: revoga tudo de `PUBLIC/anon/authenticated`, concede leitura a authenticated sob policy Owner e escrita a service_role.
- A tabela `notification_templates` também tem mutação por RPC auditada server-only e revoga INSERT/UPDATE/DELETE diretos de papéis públicos.
- **Ação obrigatória da Copy 3:** auditar grants efetivos e políticas atuais de `notifications`; avaliar revogar INSERT/DELETE e restringir UPDATE a `read` por RPC/colunas ou outro contrato seguro. Não executar essa mudança sem replay de migrations e testes de ACL em banco descartável.

### Suporte — não reutilizar o JSON mutável como trilha de mensagens humanas

- A migration `20260901015000_sprint27_part3_support.sql` define `support_conversations.messages` como JSONB, `resolved`, `whatsapp_handoff` e RLS de SELECT/INSERT/UPDATE por `auth.uid() = user_id`.
- A `SupportFloatingBubble` atualiza o JSON de mensagens diretamente como proprietário da conversa; o usuário pode atualizar a própria linha segundo a policy atual.
- Isso é adequado ao histórico do bot/consumidor existente, mas não oferece autoria imutável nem separação de permissões para mensagens da equipe. Não devemos inserir respostas administrativas dentro desse JSON sem uma nova fronteira de escrita: o titular da conversa não pode conseguir forjar/alterar mensagens do agente, atribuição, prioridade ou estado operacional.
- A futura fila deve separar metadados operacionais e mensagens de agente/consumidor com autoria explícita, controles server-side, trilha append-only ou equivalente, e leitura isolada por participante. Avaliar extensão do modelo versus tabelas filhas normalizadas; decidir após revisar todo o ciclo de persistência e migrations.
- A migration atual não contém responsável, prioridade, SLA, categoria operacional, transferência ou timestamps de resposta humana. Isso confirma a lacuna de ticket/atendimento; não prova que seja seguro simplesmente adicionar colunas e expor update ao usuário.
- A policy de UPDATE da conversa permite atualizar a linha própria como um todo; revisar especialmente se o consumidor pode alterar `resolved` ou flags além do payload pretendido. Qualquer hardening precisa preservar o comportamento existente da bolha e ser validado em E2E.

### Administração de suporte e notificações — Owner-only hoje

- `src/lib/admin-support.functions.ts`, `src/lib/support-faq-admin.functions.ts` e `src/lib/notification-intelligence.functions.ts` usam `requireOwnerRole`.
- A migration da FAQ bloqueia mutações diretas e encaminha alterações para RPC auditada server-only; esse padrão deve ser preservado ao introduzir capacidades de suporte.
- A migração de templates de notificação também utiliza RPC auditada com execução server_role-only. Não abrir CRUD direto para perfis limitados.
- A futura matriz de capacidades deve substituir o guard genérico somente após a definição dos escopos e testes de acesso negado/permitido. Até lá, o bloqueio de concessão dos papéis limitados permanece correto.

## Governança de perfis administrativos

Papéis encontrados: `owner`, `commercial_admin`, `support_admin`.

Evidência atual:
- `src/lib/auth-guards.server.ts` exporta `requireOwnerRole`, consultando `has_role(... owner)` no servidor.
- `src/lib/rubi-admin-profiles.functions.ts` lista papéis limitados e bloqueia concessão antes da matriz de capacidades.
- Migrations `20261229140000_admin_commercial_support_role_governance.sql` e `20261229140100_admin_commercial_support_role_rpc.sql` definem governança e RPC auditada para mudança de papéis.
- Teste `src/lib/rubi-admin-profiles.test.mjs` verifica Master fundador, restrições da RPC, grants e bloqueio de concessão.
- `src/lib/admin-support.functions.ts` e `src/lib/support-faq-admin.functions.ts` usam atualmente `requireOwnerRole`; a separação por função ainda não foi aplicada aos serviços examinados.

Matriz pretendida (a ser traduzida em permissões concretas e testadas):
| Capacidade | Shadow Master | Admin Comercial | Admin Suporte |
|---|---:|---:|---:|
| Governança de papéis e políticas | Sim | Não | Não |
| Auditoria global e configurações críticas | Sim | Não | Não |
| Operação comercial estritamente autorizada | Sim | Sim, escopo comercial | Não |
| Catálogo/identidade comercial | Sim | Conforme grants específicos | Não |
| Inbox e campanhas de comunicação | Sim | Conforme escopo aprovado | Não por padrão |
| Fila, respostas, transferência e FAQ de suporte | Sim | Não | Sim, escopo suporte |
| Dados pessoais fora do atendimento necessário | Somente necessidade justificada/auditada | Não | Não |
| Concessão/revogação de papéis limitados | Somente Master fundador | Não | Não |

Nenhuma permissão pode depender apenas de esconder botão/rota. Validar servidor, RPC, RLS, grants e funções SECURITY DEFINER. Negar por padrão e provar acesso permitido e negado por perfil.

## Plano de PRs filhas

As PRs abaixo são unidades planejadas, não PRs já criadas/aprovadas. Só abrir cada filha após mapear arquivos e dependências, para evitar branches vazias e conflitos.

| Unidade | Escopo | Dependência |
|---|---|---|
| P07-A | Fronteira identidade pessoal/comercial, preferências e privacidade | Contratos atuais do perfil |
| P07-B | Capacidades administrativas, guards e testes por papel | Matriz de governança; não liberar papéis antes do gate |
| P08-A | Inbox: categorias, destinos, retenção e preferências | Reutilizar /alerts e engagement.functions |
| P08-B | Campanhas: preview, aprovação, agendamento, idempotência e observabilidade | Templates e histórico atuais |
| P09-A | Modelo operacional de tickets e fila | Avaliar extensão segura de support_conversations |
| P09-B | Respostas, transferência, SLA, notificações e continuidade | P09-A |
| P09-C | Papel support_admin, permissões, auditoria e isolamento | P07-B + P09-A/B |
| QA | Matriz de testes integrada, quatro perfis, mobile/desktop e acessibilidade | Todas as filhas funcionais |

## Gates por PR filha

- Build, TypeScript, ESLint e testes unitários/contratuais pertinentes.
- Regressão das rotas e contratos já existentes.
- Testes de autorização: Shadow Master permitido; Admin Comercial e Admin Suporte apenas nas capacidades definidas; consumidor/anon negados em rotas administrativas.
- RLS/grants/RPC: análise estática e teste transacional local somente se ambiente descartável estiver disponível e autorizado; caso contrário, marcar como pendente.
- E2E mobile e desktop, troca de conta e persistência, sem usar credenciais reais do usuário no código/log.
- Acessibilidade: teclado, foco, nomes acessíveis, contraste, leitor de tela e estados de erro.
- Evidências no mesmo SHA: workflow, run, conclusão, artefatos sanitizados e revisão formal.
- Após merge autorizado, verificar novo SHA da main e workflows pós-merge.

## Quadro inicial de conclusão

| Pilar | Estado inicial | Critério de saída |
|---|---|---|
| 07 — Perfil | 🔵 parcial | Identidade pessoal/comercial, privacidade, administração e segurança comprovadas |
| 08 — Notificações | 🔵 parcial | Inbox, preferências, campanhas, entrega e histórico comprovados |
| 09 — Suporte | 🔵 parcial / 🔴 lacuna de tickets | Fila, resposta, transferência, encerramento e permissões comprovados |
| Governança | 🔵 base presente / 🔴 concessão bloqueada | Capacidades server-side e testes por perfil homologados |
| Homologação integrada | NÃO VERIFICADO | E2E, visual, acessibilidade, segurança e pós-merge no mesmo SHA |

## Log de execução

- 29/12/2026 — Baseline `8872737657fd0dca7753c23096ab36e8726af8e0` confirmada na main.
- 29/12/2026 — Auditoria de código confirmou a central /alerts, templates/histórico/inteligência administrativa, bolha/FAQ/análises de suporte e bloqueio de concessão dos papéis limitados.
- 29/12/2026 — Auditoria de migrations identificou policy FOR ALL em notifications e UPDATE amplo em support_conversations; registrados riscos e plano de hardening, sem alterar banco.
- 29/12/2026 — Confirmada tabela commercial_profiles e documento de governança de consentimento Sprint 391; plano atualizado para reaproveitar ambos, sem duplicar schema.
- 29/12/2026 — PR mãe documental aberta em Draft para coordenar as PRs filhas. Nenhuma alteração de código ou escrita em Supabase de produção nesta etapa.


### Revalidação adicional — Pilar 08 (30/12/2026)

- Reconfirmado em `main`: `src/routes/admin/notification-intelligence.tsx` calcula a taxa exibida como “Entrega” usando `sent_30d / logs_30d`.
- A função `get_notification_intelligence()` contabiliza em `sent_30d` os status `sent`, `delivered` e `success`. Portanto, a métrica não comprova entrega efetiva no dispositivo; ela representa proporção de logs com status de envio/sucesso.
- PR filha #625 aberta em Draft para corrigir somente a nomenclatura e a explicação do indicador, sem alterar schema, query ou fluxo de envio. O teste de contrato foi adicionado; os workflows foram iniciados e ainda precisam concluir no mesmo HEAD.
- O painel continua sem métrica comprovada de entrega do provedor/dispositivo. Não apresentar esse indicador como taxa de entrega até existir recibo verificável do canal.


### Pilar 08 — entregas e hardening de notificações (30/12/2026)

- PR #625: correção de semântica do painel de inteligência. Os status `sent`, `delivered`, `success` agregados em `sent_30d` não demonstram entrega no dispositivo; o painel agora chama o indicador de status de envio registrado. Build/TypeScript/lint e QA passaram no mesmo HEAD `41d7cb30fee35d8144d499d5ea08f78300aba79c`. PR saiu de Draft e revisão foi solicitada a `michelebezerra011-bot`. Não integrada.
- PR #626: hardening proposto para `notifications` e `notification_preferences`. Consumidor poderá ler suas notificações e marcar somente linhas próprias de não lidas para lidas; não poderá criar/editar conteúdo/excluir notificações. Preferências expõem somente campos de controle do consumidor; `last_retention_sent_at` permanece reservado ao worker. Teste e migration adicionados; CI está em execução no HEAD atual. Não aplicada em produção, não integrada.
- A migration de #626 preserva `service_role` e os produtores internos identificados: trigger de queda de preço, worker de retenção e worker de afinidade de conteúdo. Replay em Supabase descartável e revisão SQL ainda obrigatórios.


### Pilar 09 — fronteira de resolução do suporte (30/12/2026)

- Reconfirmado: `support_conversations` usa `messages` JSONB, `resolved` e `whatsapp_handoff`. O cliente consumidor insere e atualiza `messages`/`whatsapp_handoff`; a política histórica `UPDATE` permitia alterar a linha inteira, inclusive `resolved`.
- PR #627 propõe grants por coluna e políticas separadas: consumidor lê apenas a própria conversa, cria a própria conversa aberta e atualiza somente mensagens/handoff enquanto ainda aberta. O fechamento fica reservado à operação administrativa.
- Limite residual deliberado: `messages` ainda é JSONB controlado pelo consumidor. Não inserir respostas de agentes humanos nesse campo. Para fila humana real, autoria, atribuição, prioridade, transferência, SLA e histórico imutável, o restante do Pilar 09 precisa de um modelo normalizado de tickets/mensagens e APIs server-side.
- A bolha global e sua persistência serializada são preservadas; não criar widget/rota duplicados. PR #627 aguarda CI e replay em banco descartável; sem produção/merge.


### Pilar 09 — fila administrativa de consulta (30/12/2026)

- PR #628 adiciona, dentro da aba existente /admin/support → Análises, uma fila de consulta Owner-only com filtros abertas/todas/resolvidas, histórico expandível, data de atividade e marcador de handoff. IDs de usuários não são exibidos; não cria rota nem widget duplicado.
- A entrega é explicitamente somente leitura. Resposta humana, atribuição, transferência, prioridade, SLA e encerramento permanecem pendentes do modelo normalizado de tickets/mensagens com autoria e trilha de auditoria. Não usar o campo messages JSONB atual como se fosse autoria de agente.
- PR #628 aguarda CI e homologação visual/responsiva.

### Limite de homologação Supabase — 30/12/2026

- A listagem de branches do projeto heartful-helper-box retornou apenas a branch main; não há branch descartável já provisionada.
- O projeto blank-canvas-staging está ativo, mas não foi tratado como descartável nem recebeu escrita.
- As migrations de #626 e #627 permanecem propostas em Draft. CI e production-catalog-audit são evidências automatizadas/read-only; não substituem replay de migration em banco descartável.
- Criar uma branch Supabase pode gerar custo de compute. Não foi criada sem confirmação de custo. Nenhuma migration foi aplicada em produção ou staging.


### Pilar 07 — revalidação do perfil e privacidade (30/12/2026)

- Reinspecionado `src/routes/profile.tsx` na `main`: o perfil mostra o nome de exibição e as áreas de favoritos, atividade, preferências, notificações/sinais e rede. Não foi encontrado UUID bruto de conta renderizado na interface atual; a observação antiga de exposição de ID no inventário Sprint 389 não se confirma no arquivo atual e não deve ser tratada como pendência ativa sem nova evidência.
- O perfil atual grava `profiles.display_name` e preferências explícitas em `user_preferences`. As categorias escolhidas continuam separadas dos scores comportamentais.
- A aba de sinais já expõe controles independentes de Web Push, Retention Pulse, prova social e avisos locais. Esses controles não equivalem a consentimento geral de analytics nem a consentimento geral de personalização.
- O inventário existente `docs/privacy/sprint-391-consent-and-personalization-governance.md` continua sendo o contrato correto: `trackEvent` e os writers de sinais ainda não demonstram gate geral por finalidade; consentimento ausente não deve ser interpretado como autorização para processamento opcional.
- Decisão pendente antes de qualquer migration de consentimento: classificação completa dos eventos por finalidade, padrão de visitante/autenticado, separação entre analytics, perfil comportamental, gamificação e segurança, retenção, revogação e direitos LGPD. Não foi criado booleano genérico nem nova tabela.
- A tabela `commercial_profiles` permanece o registro existente para classificação consumidor/lojista/parceiro; não criar uma segunda tabela de identidade comercial.


- Cotação obtida para branch descartável de validação no projeto: US$ 0,01344 por hora. A criação foi interrompida aguardando autorização explícita do Owner para esse custo; nenhuma branch foi criada.


## Estrutura de integração da Copy 03/09 — estratégia Sprint Mãe + PRs filhas (30/12/2026)

- A PR #624 é a **Sprint Mãe** e permanece como destino de integração das entregas desta Copy; sua base final é `main`.
- As PRs #625, #626, #627 e #628 foram retargeteadas para a branch da Sprint Mãe `audit/copy3-pilares-07-09-20261229`. Elas deixam de disputar integração diretamente com `main` e passam a compor o mesmo pacote coordenado.
- Fluxo esperado: implementar em PR filha → CI e revisão da filha → aprovação explícita → integração na Sprint Mãe → QA integrada no HEAD da Sprint Mãe → revisão/aprovação da PR #624 → merge autorizado para `main`.
- Nenhuma PR filha será integrada automaticamente. Nenhuma aprovação de uma filha será interpretada como aprovação da Sprint Mãe.
- As branches técnicas continuam existindo para isolar mudanças no Git, mas **a estratégia de entrega não é de branches independentes lançadas separadamente**: todas as filhas convergem para a Sprint Mãe.
- A PR #624 documenta o conjunto, as dependências e os gates. O trabalho permanece dentro da Copy 03/09, sem criar outro sprint concorrente.
- Estado após retarget: #625 pronta para review; #626 e #627 Draft, aguardando replay SQL em banco descartável e revisão independente; #628 CI verde no HEAD observado, aguardando revisão funcional/visual responsiva e review.
- A branch Supabase descartável continua pendente de autorização de custo; essa pendência não bloqueia entregas sem alteração de banco. Nenhuma escrita foi feita em produção ou staging.


### Pilar 07 — matriz de finalidade e fluxo de dados (30/12/2026)

- PR filha #629 aberta em Draft, baseada na Sprint Mãe, com documento `docs/privacy/copy-3-p07-purpose-dataflow-and-consent-matrix.md` e teste de contrato `src/lib/rubi-copy3-p07-purpose-matrix.test.mjs`.
- A matriz registra os writers observados no app shell (`SESSION_START`), `PopupTimingController`, writer canônico `trackEvent`, sinais `record_consumer_interest_signal`, gamificação `grant_points`, histórico `recently_shown`, prova social/afinidade, busca, onboarding e telemetria server-side.
- Reafirmada a separação entre analytics, perfil comportamental, preferência declarada, funcionalidade solicitada, gamificação, comunicação e prova social.
- Não foi criado consentimento genérico, UI enganosa, schema novo ou gate parcial. A matriz declara que o call graph ainda não está exaurido e que finalidade/default/retenção/revogação exigem decisão Owner e revisão de privacidade.
- Critérios de saída e cenários de homologação estão explicitados, incluindo falha de leitura, troca de conta, recusa, revogação e preservação de login, busca, vídeo, suporte e checkout.
- PR #629 aguarda CI e review; sem alteração de comportamento e sem escrita em Supabase.


### Atualização de entregas — 30/12/2026

- PR #629: o check `Install, build, TypeScript and lint` concluiu SUCCESS no HEAD `7342249e9217f8814d13a4461b482e82a98d6dac`. Continua Draft até revisão da matriz e alinhamento da base da Sprint Mãe.
- PR #628: evolução adicional da fila Owner-only adiciona busca textual local no conteúdo das conversas carregadas (normalização de acentos/maiúsculas), contagem de resultados acessível e carregamento progressivo de 30 em 30 até o limite dos 500 registros consultados. Mantém consulta read-only, sem IDs de usuário expostos e sem nova rota.
- A ampliação da #628 foi commitada em `c75396c1a4820b2f45c21baac037af52388eb443`; o check do HEAD atual iniciou em estado queued. Review formal deverá ser renovado após CI verde.
- A busca é local sobre os dados já autorizados e carregados pelo endpoint Owner-only; não envia texto de busca a um novo endpoint nem cria logs adicionais.
- Nenhuma mudança em schema, Supabase, produção ou staging.

## Atualização consolidada da Sprint Mãe — 30/12/2026 (revalidação)

Esta seção corrige estados anteriores que ficaram desatualizados e registra as filhas abertas posteriormente. Estado consultado no GitHub nesta revisão; nenhum merge foi realizado.

### PRs prontas para revisão de Michele
- #625 — semântica da métrica de notificações; aberta, fora de Draft, review solicitado.
- #628 — inbox Owner-only read-only; aberta, fora de Draft, review solicitado.
- #629 — matriz de finalidades e fluxo de dados P07; aberta, fora de Draft, review solicitado.
- #630 — auditoria do perfil e direitos do titular P07; aberta, fora de Draft, review solicitado.
- #631 — semântica das preferências de notificações P08; aberta, fora de Draft, review solicitado.
- #632 — contrato de atendimento humano/tickets P09; aberta, fora de Draft, review solicitado.
- #633 — inventário de dados e direitos do consumidor P07; aberta, fora de Draft, review solicitado.
- Os estados fora de Draft e a solicitação de reviewer não equivalem a aprovação. Nenhuma dessas PRs foi considerada integrada.

### Correções de status
- #632 não está mais em Draft; a anotação anterior de que aguardava CI e permanecia Draft ficou obsoleta. Seu contrato continua não ativando permissões, respostas humanas, atribuição, transferência, prioridade ou SLA.
- #633 está fora de Draft e possui execução de CI concluída com sucesso no HEAD informado na verificação de 30/12/2026.
- #624 permanece Draft e aberta, como Sprint Mãe; aguarda consolidação das filhas e homologação integrada.
- #626 e #627 permanecem Draft. As migrations propostas não foram aplicadas. Replay isolado e revisão SQL independente continuam pendentes.
- Todas as PRs #625–#633 permanecem abertas e não merged nesta verificação. Nenhuma aprovação formal foi presumida.

### Gate de banco e segurança
- Não executar replay de #626/#627 em produção ou staging.
- A criação de branch Supabase descartável permanece condicionada à autorização explícita do Owner para o custo de compute já informado. Até essa autorização, avançar somente em auditoria, documentação, testes locais/estáticos e entregas sem escrita de banco.
- Manter commercial_admin e support_admin sem novas capacidades efetivas até matriz server-side, grants/RLS, testes de negação/aceitação e homologação.
- Nenhum estado de envio deve ser descrito como entrega ao dispositivo sem recibo verificável do provedor; nenhuma mensagem JSONB do consumidor deve ser tratada como resposta autenticada de agente.

## Correção de estratégia e revalidação — 30/12/2026

Esta seção **substitui qualquer orientação anterior deste documento que condicione as PRs #626 e #627 à criação de branch Supabase descartável, custo de compute ou replay em banco**. A orientação anterior foi descartada por decisão do Owner.

### Estratégia oficial mantida
- Não criar branch Supabase, banco descartável ou novo ambiente de validação para esta Copy.
- Não executar migrations, DDL, DML, grants, policies, seeds ou qualquer escrita em produção ou staging.
- Continuar no fluxo já adotado: Sprint Mãe #624 + PRs filhas GitHub, auditoria estática do SQL/catálogo, testes de contrato, QA/CI no HEAD exato, revisão da Michele e integração explícita na mãe.
- A auditoria read-only do catálogo de produção é somente evidência de leitura; não equivale a replay nem prova comportamento de runtime.
- As migrations #626 e #627 permanecem propostas. O aceite desta etapa deve declarar com clareza a limitação de não haver execução de banco, sem bloquear revisão independente do diff SQL e dos testes automatizados.
- Nenhuma aprovação, merge ou capacidade administrativa será presumida.

### Revalidação das PRs #626 e #627
- #626 — Pilar 08: PR aberta, fora de Draft, base na Sprint Mãe; revisão solicitada a `michelebezerra011-bot`. A migration restringe a leitura e marcação como lida em notificações próprias e limita preferências às colunas de consumidor, reservando `last_retention_sent_at` ao worker.
- #627 — Pilar 09: PR aberta, fora de Draft, base na Sprint Mãe; revisão solicitada a `michelebezerra011-bot`. A migration limita a conversa do consumidor à própria linha aberta e mantém `resolved` fora dos grants de escrita do consumidor.
- Em ambas, os checks de QA, Sprint 33 e auditoria read-only do catálogo estavam SUCCESS nos HEADs anteriores à ampliação dos testes. Os HEADs devem ser revalidados após os novos commits de testes antes de qualquer integração.
- Revisão solicitada não é review APPROVED. As duas continuam não integradas.

### Ampliação dos testes de contrato
- #626: o teste agora também exige a revogação de privilégios amplos sobre `notifications`, o grant de leitura/UPDATE apenas da coluna `read` e a policy que só permite transição de não lida para lida na própria linha.
- #627: o teste agora exige remoção das três policies históricas conhecidas e verifica que `resolved` não aparece nos grants de INSERT/UPDATE do consumidor.
- Os testes continuam estáticos; não são apresentados como execução de RLS em banco.

### Limites funcionais que continuam abertos
- P07: a matriz de finalidades e o inventário de direitos documentam lacunas; exportação integral, correção ampla, exclusão/encerramento e consentimento versionado ainda não estão comprovados como jornadas funcionais.
- P08: a semântica dos defaults `true/true/1` para contas sem linha e a distinção entre envio registrado e entrega real precisam de decisão/homologação. Não afirmar entrega ao dispositivo sem recibo verificável.
- P09: a inbox administrativa atual continua read-only. A bolha usa `messages` JSONB do consumidor; mensagens humanas, autoria autenticada, atribuição, transferência, prioridade, SLA e encerramento exigem modelo e APIs server-side próprios. Não simular atendimento humano.
- Governança: `commercial_admin` e `support_admin` permanecem sem capacidades novas até matriz server-side, grants/RLS, testes de permitir/negar e aprovação.

### Estado de integração
- Sete PRs filhas (#625, #628–#633) estão integradas à branch desta Sprint Mãe, conforme os respectivos merges já verificados.
- #626 e #627 seguem abertas aguardando revisão formal; após APPROVED e CI verde nos HEADs atuais, integrar primeiro à #624.
- #624 permanece Draft e não merged na `main`. A homologação final deve ocorrer no HEAD integrado atualizado, seguida de revisão/aprovação própria da mãe.


## Revalidação após aprovação da Michele e integração das PRs #626/#627 — 30/12/2026

### Estado confirmado no GitHub
- #626 — Pilar 08: review `APPROVED` por `michelebezerra011-bot`; merged na Sprint Mãe. Merge commit: `ae4f3a3778c4f76d15f3af57f56afff0336a6d6d`.
- #627 — Pilar 09: dois reviews `APPROVED` por `michelebezerra011-bot`; merged na Sprint Mãe. Merge commit: `7361e189ebc717f91b7401d2becc3a53d3104b78`.
- HEAD integrado atual da Sprint Mãe #624: `7361e189ebc717f91b7401d2becc3a53d3104b78`.
- No mesmo HEAD, os três workflows estão concluídos com SUCCESS: `Hub V1 integration QA` (run `52682350612`), `Sprint 33 QA` (run `52682350641`) e `RUBI Production Schema Snapshot Audit` (run `52682350534`).
- Jobs detalhados: `Install, build, TypeScript and lint` SUCCESS; job `qa` SUCCESS. A execução de QA integrada terminou sem falha.
- #624 continua aberta, Draft e não merged em `main`. Não promover para Ready nem fazer merge até a conclusão das próximas filhas e revisão final da mãe.

### Estratégia reafirmada
- A orientação antiga de replay/branch Supabase descartável está supersedida. Não criar branch Supabase nem banco descartável; não executar escrita em produção/staging.
- Para #626/#627, o gate aceito nesta Copy foi auditoria estática do SQL/catálogo, testes de contrato, CI no HEAD exato e review formal. A ausência de replay/runtime de banco deve continuar declarada como limitação, não ocultada.

### Próxima frente de implementação
- Prosseguir com as lacunas funcionais P07/P08/P09 por novas PRs filhas da mesma Sprint Mãe, após inspeção dos fluxos e contratos existentes.
- P07: detalhar e implementar direitos do titular somente onde a jornada e as fontes de dados possam ser comprovadas; exportação integral, retificação ampla, exclusão/encerramento e consentimento versionado continuam sem aceite funcional.
- P08: não tratar defaults `true/true/1` como escolha explícita; não rotular envio registrado como entrega. Campanhas/aprovação/agendamento/idempotência continuam pendentes.
- P09: inbox Owner-only permanece read-only; não usar JSONB `messages` como autoria de agentes. Tickets/mensagens humanas exigem modelo normalizado, autoria server-side, atribuição, transferência, prioridade, SLA e trilha auditável.
- Governança: apenas Shadow Master/Owner mantém autoridade geral; `commercial_admin` e `support_admin` não recebem novas capacidades até matriz server-side e testes permitir/negar.


## Atualização de integração — 30/12/2026 (PRs #642 e #643)

- #642 — P09, normalização da busca administrativa da FAQ: review formal `APPROVED` por `michelebezerra011-bot`; merged na Sprint Mãe #624. Merge commit: `46b87cfe9510dd1f5468441aa204ea7fdb6157ae`.
- #643 — P07, preferência de prova social fail-closed: review formal `APPROVED` por `michelebezerra011-bot`; merged na Sprint Mãe #624. Merge commit: `206a3618ce82e7920d7c021fc603d501734d80c1`.
- HEAD integrado reportado pela PR #624 após os dois merges: `46b87cfe9510dd1f5468441aa204ea7fdb6157ae`.
- No HEAD acima, Browser QA, notification integrity e Production Schema Snapshot Audit concluíram SUCCESS. Hub V1 integration QA e Sprint 33 QA estavam em execução na última consulta; não declarar homologação integrada completa até ambos terminarem com SUCCESS no mesmo SHA.
- Correção das seções anteriores: #642 e #643 não estão mais abertas; ambas foram aprovadas e integradas à mãe. As descrições antigas sobre review pendente foram supersedidas por este registro.
- A Sprint Mãe #624 permanece Draft, aberta e não merged na main. Nenhuma alteração foi aplicada em Supabase; não houve migration, DDL/DML, grants, policies, seeds ou criação de banco/branch descartável.
