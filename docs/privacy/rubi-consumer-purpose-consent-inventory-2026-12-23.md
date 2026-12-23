# RUBI — Inventário de finalidade e consentimento do consumidor

**Data da auditoria:** 2026-12-23  
**Base de código:** `main` no corte desta auditoria  
**Branch de trabalho:** `sprint/consumer-privacy-purpose-inventory`  
**Pacote:** Sprint #488 / PR-D1  
**Estado:** auditoria documental; nenhuma política nova, migration ou mudança de dados foi aplicada.

## 1. Objetivo e limites

Este documento organiza os fluxos de dados do consumidor para que decisões de consentimento sejam tomadas por finalidade e com base no comportamento real do código. Não é parecer jurídico nem define, por conta própria, base legal, prazo de retenção, compartilhamento ou consentimento presumido.

A auditoria não autoriza:
- criar um booleano global de consentimento que desligue indiscriminadamente funções essenciais;
- adicionar tabela, coluna, RPC, trigger ou migration antes de mapear os mecanismos existentes;
- tratar preferências de notificação, opt-out de prova social ou categorias escolhidas como consentimento geral para analytics;
- registrar dados comportamentais como prova de pedido, pagamento ou liquidação;
- ativar personalização comportamental sem decisão de produto e governança documentada.

## 2. Inventário observado no código

| Fluxo | Dados/sinais observados | Mecanismo existente | Lacuna / decisão necessária |
|---|---|---|---|
| Telemetria de produto e navegação | evento, sessão, ID anônimo, usuário, produto/categoria/campanha, origem e metadata | writer canônico `trackEvent` em `src/lib/analytics.ts`; deduplicação limitada em `trackDiscoveryEvent` | writer cria/usa IDs e tenta inserir sem consultar uma preferência geral por finalidade. Classificar eventos essenciais de segurança/operação versus analytics opcional. |
| Personalização por interesse | ação `view`, `click`, `favorite`, `video_start`, `video_complete`; categoria e metadata | `updateInterestScore` valida usuário/token e chama RPC `record_consumer_interest_signal`; conclusão de vídeo pode chamar `grant_points` | validação de identidade não equivale a consentimento. Definir se cada sinal é necessário, opcional, configurável ou desativável; definir revogação e efeito nos sinais futuros. |
| Feed e recomendação | categorias explicitamente escolhidas, itens recentemente exibidos e afinidade disponível | `getPersonalizedFeed` prioriza categorias explícitas; comentário do código declara que não deriva categorias de scores comportamentais quando não há preferência explícita | preservar distinção entre preferência declarada e inferência comportamental; auditar a origem/uso de `content_affinity_log` e a retenção de `recently_shown`. |
| Prova social | configuração/limiar de afinidade e controles específicos | controles e opt-out específicos já existentes, referenciados na auditoria da Sprint | não ampliar o significado do opt-out: confirmar exatamente quais superfícies e eventos ele cobre. |
| Notificações e reengajamento | preferências de push/reengajamento e estado de leitura | preferências específicas já existentes | mapear canal, frequência, finalidade, fornecedor, deep link, opt-in/opt-out e comportamento após revogação. |
| Preferências declaradas | categorias selecionadas e outras preferências de conta | mecanismos atuais em perfil/preferências | manter como dado declarado separado de inferências e de consentimento para outros tratamentos. |
| Histórico e favoritos | itens salvos/visualizados e estado associado à conta | funcionalidades persistentes existentes | documentar finalidade, retenção, exportação/exclusão e comportamento em logout/encerramento de conta. |
| Suporte e handoff | mensagens/contexto de conversa e encaminhamento externo | bubble global, FAQ/IA, persistência autenticada e WhatsApp | limitar contexto enviado; não incluir tokens, dados sensíveis, endereço ou dados de pagamento. A persistência do handoff está sendo tratada na PR #489. |
| Indicação e atribuição | `ref`, `campaign_id` e `partner_ref` | callback de indicação e contexto de campanha já existentes | manter atribuição separada de telemetria e de evidência financeira; definir transparência e retenção do contexto. |

## 3. Evidências técnicas diretas

### 3.1 Writer canônico de analytics

Arquivo: `src/lib/analytics.ts`.

- `trackEvent` consulta o usuário autenticado e bloqueia a gravação para conta Owner.
- Para demais sessões, obtém/cria identificador anônimo e identificador de sessão e tenta inserir em `analytics_events`.
- Os campos incluem usuário (quando autenticado), ID anônimo (quando anônimo), sessão, produto, categoria, campanha, origem e metadata.
- O writer não consulta uma preferência geral de analytics/consentimento antes do insert.
- `trackDiscoveryEvent` deduplica alguns eventos de impressão por aba, mas deduplicação não é consentimento nem política de retenção.

### 3.2 Personalização por interesse

Arquivo: `src/lib/personalization.functions.ts`.

- `updateInterestScore` verifica a identidade opcional via `verifyOptionalUser`, carrega pesos e chama a RPC existente `record_consumer_interest_signal`.
- A verificação de identidade e autorização da RPC não demonstram que existe escolha do consumidor para cada finalidade.
- `video_complete` também pode conceder pontos via RPC existente `grant_points`; gamificação deve permanecer separada da finalidade de recomendação.
- `getPersonalizedFeed` usa categorias explicitamente escolhidas como prioridade e não infere categorias a partir de scores comportamentais quando não há categorias explícitas. Essa separação deve ser preservada.

### 3.3 Segurança e grants já existentes

O teste `src/lib/rubi-analytics-privacy-hardening.test.mjs` verifica contratos da migration de analytics e do smoke PostgreSQL local: RLS, leitura pessoal, preservação de leitura Owner, restrição de mutações de cliente e grants mínimos. O workflow E2E aplica o smoke em Supabase descartável.

Esses controles tratam isolamento e privilégio de acesso. **Não substituem** uma decisão de finalidade/consentimento nem demonstram, sozinhos, retenção, exportação ou exclusão seletiva completas.

## 4. Classificação provisória para decisão do Owner

A classificação abaixo é uma pauta de decisão, não uma conclusão legal:

1. **Operação estritamente necessária:** autenticação, segurança, prevenção de fraude/abuso, integridade de sessão e execução da funcionalidade solicitada. Identificar os eventos mínimos e impedir reutilização para marketing/perfil sem justificativa separada.
2. **Analytics de produto:** medição de navegação, impressões, cliques, campanhas e funil. Definir granularidade, anonimização/pseudonimização, retenção, acesso e escolha do consumidor.
3. **Personalização comportamental:** sinais de visualização, clique e consumo de vídeo usados para perfil/ordenação. Definir se será opt-in, opt-out ou desligada por padrão, quais sinais entram e como revogação interrompe gravações futuras.
4. **Preferências declaradas:** categorias e configurações escolhidas diretamente. Preservar como finalidade própria; não interpretar como autorização automática para rastreamento.
5. **Comunicação e reengajamento:** push, mensagens e campanhas. Respeitar preferência por canal, finalidade, frequência e revogação.
6. **Prova social:** manter controles existentes com escopo explícito; não combinar com personalização/analytics sem avaliação específica.
7. **Suporte:** usar somente contexto necessário para resolver a solicitação; transparência antes de encaminhar para canal externo.

## 5. Decisões pendentes — não presumir

Antes de implementar um gate:
- quais eventos são necessários para segurança/operação e quais são opcionais;
- comportamento padrão para analytics opcional (incluindo visitantes anônimos);
- se personalização comportamental exige escolha separada de analytics;
- como preferências existentes se relacionam sem serem sobrescritas;
- prazo e critério de retenção por classe de dado;
- fluxo de revogação, incluindo bloqueio de novas gravações e tratamento dos dados já coletados;
- processo autorizado de acesso, exportação, correção e exclusão;
- fornecedores/compartilhamentos e informação apresentada ao consumidor.

Sem essas decisões, não criar um consentimento geral fictício nem inferir aceitação pelo uso do produto.

## 6. Plano de implementação após decisão

1. Completar matriz evento → finalidade → dado → writer/RPC/tabela → controle atual → retenção → acesso → revogação.
2. Definir contratos tipados e fonte única para preferências, reutilizando as estruturas existentes quando adequadas.
3. Aplicar gates no ponto de escrita (writer canônico e writers de sinais), sem depender apenas de esconder UI.
4. Cobrir anônimo/autenticado, consentimento ausente, permitido, recusado, revogado, falha de leitura da preferência e sessão expirada.
5. Testar que recusa de analytics não bloqueia autenticação, navegação, suporte ou checkout solicitado.
6. Testar que revogação impede novos eventos opcionais e não afeta eventos estritamente necessários classificados.
7. Verificar RLS/grants e comportamento em banco PostgreSQL/Supabase descartável.
8. Só então atualizar a maturidade do domínio e propor mudança de schema, se demonstradamente necessária.

## 7. Critérios de aceite desta auditoria

- [x] Writer canônico de analytics identificado.
- [x] Writer de sinais de personalização identificado.
- [x] Separação entre preferência declarada e inferência comportamental registrada.
- [x] Controles RLS/grants existentes identificados como controles de acesso, não consentimento.
- [ ] Matriz completa de todos os eventos/writers e RPCs concluída.
- [ ] Decisões de finalidade, padrão, retenção e revogação aprovadas pelo Owner.
- [ ] Implementação de gate e testes de consentimento/revogação concluídos.
- [ ] Revisão independente e gates no mesmo SHA.

**Conclusão:** esta entrega é uma auditoria inicial fundamentada em arquivos concretos. Ela identifica uma lacuna no writer canônico e no registro de sinais, mas não autoriza um gate genérico antes das decisões acima. Nenhuma alteração de produção foi feita.
