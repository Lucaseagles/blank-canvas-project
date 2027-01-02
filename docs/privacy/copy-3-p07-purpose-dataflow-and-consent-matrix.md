# Copy 03/09 — Pilar 07: matriz de finalidade, fluxo de dados e consentimento

**Data:** 30/12/2026  
**Pacote:** Copy 03/09 — PR mãe #624  
**Branch de integração:** `audit/copy3-pilares-07-09-20261229`  
**Tipo:** auditoria técnica/documental + contrato de aceite; sem mudança de comportamento ou schema.

## 1. Resultado executivo

A revisão direta da `main` confirma que o RUBI já possui controles específicos úteis, mas eles não formam uma política geral de consentimento:

- `profiles.whatsapp_opt_in` governa WhatsApp.
- `user_preferences.show_in_social_proof` governa exposição de prova social.
- `notification_preferences.push_enabled` e `retention_enabled` governam canais/recursos de notificação.
- `user_preferences.preferred_categories` registra escolhas explícitas de descoberta.
- Nenhum desses campos deve ser reutilizado como autorização genérica para analytics ou perfil comportamental.

Também foi confirmado que existem múltiplos pontos de coleta e gravação, inclusive RPCs e writers server-side. Portanto, adicionar apenas um switch visual em `/profile` ou bloquear somente `trackEvent` não fecharia o domínio.

**Decisão de segurança desta etapa:** não criar UI que prometa controle ainda não aplicado no servidor; não criar tabela/coluna/RPC/migration por suposição; não alterar a coleta até a matriz de finalidade e o padrão de tratamento serem aprovados pelo Owner e revisados por privacidade/jurídico.

## 2. Inventário de writers e dados observados

O inventário abaixo é o conjunto de caminhos confirmados nesta rodada. Ele é uma base rastreável, não uma declaração de que todo o call graph do repositório já foi exaurido.

| Origem / arquivo | Operação observada | Dados / efeito | Finalidade técnica candidata | Lacuna / ação |
|---|---|---|---|---|
| `src/routes/__root.tsx` | RPC `track_event`, evento `SESSION_START` | Cria/recupera `analytics_session_id` em sessionStorage e `analytics_anonymous_id` em localStorage; envia evento | Telemetria de sessão / diagnóstico de uso | Definir se é estritamente necessário ou analytics opcional; não persistir identificadores opcionais antes da escolha aplicável |
| `src/components/PopupTimingController.tsx` | RPC `track_event`, `POPUP_TIMING_TRIGGER` | `store_entry`, `product_view`, `affiliate_return`, `exit_intent`, `browse_time`; path, dispositivo, IDs e cooldown local | Temporização funcional + telemetria | Separar cooldown funcional da gravação analítica; classificar cada gatilho; respeitar a política aprovada |
| `src/lib/analytics.ts` | `trackEvent`, `trackDiscoveryEvent`, `trackOutboundClick` | Usuário/ID anônimo, sessão, produto, categoria, campanha, origem e metadata; outbound persiste host de destino, não URL integral | Analytics de produto, descoberta e funil | Ponto canônico client-side sem gate geral; preservar minimização do outbound; aplicar política no writer e nos caminhos alternativos |
| `src/routes/product/$slug.tsx` | `trackEvent` para produto/vídeo e upsert de progresso | Visualização, início/conclusão/progresso de vídeo; progresso associado ao usuário e vídeo | Analytics + continuidade solicitada de reprodução | Separar evento opcional do progresso funcional solicitado; não bloquear vídeo/progresso por toggle genérico |
| `src/components/store/RubiMovementABOffer.tsx` | `trackEvent` | Exposição de variante e CTA de experimento | Medição de experimento/A-B | Definir elegibilidade, granularidade, retenção e comportamento sem analytics |
| `src/components/profile/RubiAffiliateMiniInvite.tsx` | `trackEvent` | Exibição/abertura de convite e score de prontidão | Funil/experiência de indicação | Classificar telemetria; score não deve ser exposto como dado necessário sem finalidade |
| `src/components/store/RubiStorefrontSections.tsx` | `trackEvent` | Clique em seção/produto e contexto editorial | Analytics de descoberta | Gate no writer canônico e minimização de metadata |
| `src/components/store/RubiProductStories.tsx` | `trackEvent` | Visualização de Story e interesse na oferta | Analytics de conteúdo/descoberta | Distinguir interação solicitada de registro analítico |
| `src/components/growth/RubiConversionGuide.tsx` | `trackEvent` | Abertura de guia e público | Medição de engajamento | Definir se a medição é opcional; conteúdo do guia continua acessível |
| `src/components/store/RubiPostSignupActivation.tsx` | `trackEvent` | Exibição/ação de ativação pós-cadastro | Métrica de ativação | Não bloquear onboarding ou acesso ao produto por recusa |
| `src/components/store/RubiPreCheckout.tsx` | `trackEvent` | Exibição e ações de convite de cadastro pré-checkout | Funil de pré-checkout | Não confundir telemetria com autorização de checkout; manter compra/redirect funcional |
| `src/components/product/ProductCard.tsx` | `trackDiscoveryEvent` para `recommendation_view` e `recommendation_click` | Impressão visível do card, produto, posição/rota e clique de navegação | Medição de descoberta e interação com produto | Classificar impressão/click como telemetria; não bloquear navegação nem tratar clique como intenção de compra confirmada |
| `src/components/product/CategoryStrip.tsx` | `trackDiscoveryEvent` para clique em categoria e acesso a todas as categorias | Destino, ID/slug da categoria quando disponível | Medição de descoberta por categoria | Não confundir navegação solicitada com autorização para perfil comportamental; manter categorias declaradas separadas |
| `src/components/product/BannerCarousel.tsx` | `trackDiscoveryEvent` para `banner_view` e `promotion_click` | ID do banner, dispositivo, posição e clique | Medição de exposição e interação promocional | Definir finalidade/retention da impressão e do clique; o banner e seu destino devem continuar acessíveis sem analytics opcional |
| `src/routes/videos.tsx` | `trackDiscoveryEvent` para visualização/clique de vídeo/produto e `handleVideoEvent` para `video_start`, `video_complete` e `favorite` | Vídeo, produto associado, posição, destino e sinais de interação; pode acionar o writer de interesse/gamificação | Descoberta de vídeo, progresso solicitado, favorito e personalização são efeitos distintos | Separar telemetria de reprodução/progresso, favorito, sinal comportamental e recompensa; recusa de analytics não deve bloquear vídeo ou recompensa válida |
| `src/hooks/useEngagement.tsx` | `trackDiscoveryEvent` após mutação de favorito confirmada | Produto, ação adicionar/remover e rota de exposição | Métrica de interação após favorito | O favorito é a funcionalidade solicitada; classificar separadamente o evento derivado e não condicionar persistência do favorito à telemetria |
| `src/routes/profile.tsx` | `trackEvent("PREFERENCE_UPDATED")` após salvar nome/preferências | Evento de alteração de perfil; sem campos adicionais na chamada atual | Telemetria de uso do perfil/preferências | A persistência de preferência é funcional e deve continuar; classificar o evento separado e não presumir que a ação de salvar autorize analytics geral |
| `src/components/search/InstantSearch.tsx` | `trackEvent("SEARCH")` e insert em `search_history` para sessão autenticada | Termo pesquisado e histórico vinculado à conta | Busca solicitada + histórico pessoal + analytics | Separar histórico que o consumidor espera consultar de métrica de analytics; definir retenção e controle próprio |
| `src/lib/personalization.functions.ts` | RPC `record_consumer_interest_signal` | Ações `view`, `click`, `favorite`, `video_start`, `video_complete`; altera `user_interests` | Perfil comportamental/recomendação | Autenticação não é consentimento; definir opção independente e efeito de revogação |
| `src/lib/personalization.functions.ts` | RPC `grant_points` em `video_complete` | Concede pontos após conclusão de vídeo | Gamificação/recompensa | Desacoplar recompensa de analytics e de perfil comportamental; não desligar recompensa válida por recusa de analytics |
| `src/lib/personalization.functions.ts` | Insert em `recently_shown` e leitura de `content_affinity_log` | Histórico anti-repetição e sinal de afinidade | Continuidade de descoberta / sinal de relevância | Definir retenção, minimização e se o histórico é funcional ou perfil comportamental; feed não deve inferir preferências sem escolha explícita |
| `src/lib/social-cross-promo.functions.ts` | Insert server-side direto em `analytics_events`, evento `FOLLOW_CLICK` | Usuário, plataforma, ponto de exposição e canal | Métrica de intenção social | Writer alternativo ao canônico; aplicar a mesma política server-side |
| `src/lib/rubi-onboarding-quiz.functions.ts` | Insert best-effort em `analytics_events` após onboarding de afiliado | Evento de candidatura, programa e origem | Métrica de funil | O cadastro/candidatura é registro operacional; telemetria é secundária e não pode bloquear o onboarding |
| Worker de afinidade de conteúdo | Grava `content_affinity_log` e notificações | Afinidade por conteúdo/usuário e estado de notificação | Prova social/afinidade e notificação operacional | Classificar finalidade e base do cálculo; preservar controle específico de prova social e limites do worker |

### 2.1 Distinções importantes

1. `trackDiscoveryEvent` deduplica algumas impressões por aba; deduplicação não é consentimento, anonimização ou retenção.
2. A exclusão de contas Owner do tracking client-side é uma regra interna de instrumentação, não um controle de privacidade para consumidores.
3. `verifyOptionalUser` e a RPC de interesse verificam identidade/autorização; não demonstram escolha do titular sobre perfil comportamental.
4. `getPersonalizedFeed` prioriza `preferred_categories` explicitamente escolhidas e não deriva categorias a partir de `user_interests` quando não há preferência explícita. Preservar esse comportamento.
5. O feed lê `content_affinity_log` para um indicador de afinidade; isso não prova que `user_interests` controle a ordenação do catálogo.
6. `video_watch_progress`, favoritos, busca e preferências declaradas têm componentes funcionais que não podem ser desligados como se fossem analytics opcional.
7. O registro de candidatura comercial, a conclusão de onboarding, auditoria de segurança, antifraude e integridade operacional devem ser distinguidos de métricas opcionais de funil.

### 2.2 Eventos de atores administrativos e parceiros — fronteira de identidade

A busca complementar por chamadas de `trackEvent(` também encontrou eventos que não são ações do consumidor final:

| Origem / arquivo | Evento / momento | Identidade e finalidade candidata | Fronteira obrigatória |
|---|---|---|---|
| `src/routes/admin/videos.tsx` | `ADMIN_VIDEO_PUBLISHED`, `ADMIN_VIDEO_UNPUBLISHED` após alteração de status e `ADMIN_VIDEO_DELETED` após exclusão | Atividade do ator administrativo sobre conteúdo de vídeo; a gravação usa o writer de analytics e pode ficar associada ao usuário autenticado | Não tratar analytics como trilha de auditoria suficiente. A mutação administrativa deve continuar coberta pelo mecanismo canônico de auditoria; analytics não pode substituir autoria, alvo, resultado ou histórico imutável. |
| `src/components/partner/PartnerCreativeKit.tsx` | `RUBI_PARTNER_KIT_COPIED` após cópia bem-sucedida | Uso do kit pelo parceiro; metadata atual registra o template selecionado, enquanto o writer pode associar a conta autenticada | Classificar como atividade do perfil parceiro, não como evento de consumidor. Não ampliar acesso do parceiro a dados de consumidor nem misturar permissões/identidades. Incluir a atividade vinculada ao usuário no inventário de direitos conforme o escopo aprovado. |

Esses pontos foram identificados por busca no código e inspeção dos callsites, mas não representam uma exaustão de todas as ações administrativas ou de parceiros. A trilha de auditoria operacional e a telemetria de produto continuam sendo superfícies distintas: a primeira preserva prova de mutação e ator; a segunda mede uso e não deve ser usada como substituta.

## 3. Matriz de finalidade — classificação provisória

Esta tabela é uma pauta de decisão de produto/privacidade. Não declara base legal nem substitui avaliação jurídica.

| Classe | Exemplos | Comportamento técnico a decidir | Estado |
|---|---|---|---|
| Serviço essencial e segurança | autenticação, sessão necessária, prevenção de abuso, auditoria de mutação | Minimizar dados e restringir acesso; não reaproveitar automaticamente para marketing | Classificação por evento pendente |
| Analytics de produto | views, cliques, busca medida, funil, A/B, sessão e popup | Definir aviso/consentimento aplicável, default, granularidade e retenção | Pendente Owner + privacidade |
| Perfil comportamental | sinais view/click/favorite/video e scores | Preferência separada, revogação e efeito sobre sinais futuros/derivados | Pendente Owner + privacidade |
| Preferências declaradas | categorias/marketplaces escolhidos | Preservar escolha explícita e permitir edição; não usar como consentimento de rastreamento | Existente, cobertura a homologar |
| Funcionalidade solicitada | favoritos, progresso de vídeo, histórico de busca quando ativado, anti-repetição | Explicar e controlar conforme finalidade funcional própria; não desligar por toggle genérico | Contrato por recurso pendente |
| Comunicação | WhatsApp, Push e Retention Pulse | Manter controles separados por canal/finalidade e registrar revogação efetiva | Controles específicos existentes; ciclo completo pendente |
| Prova social | visibilidade e avisos de atividade | Manter escopo explícito do opt-out; não ampliar para analytics geral | Controle específico existente |
| Gamificação | pontos por conclusão de vídeo e missões | Separar recompensa solicitada/legítima da coleta analítica e perfil comportamental | Desacoplamento pendente |
| Suporte | mensagens e contexto de atendimento | Limitar ao necessário; handoff externo transparente | Auditoria de contexto/retention pendente |

## 4. Decisões bloqueadoras antes de qualquer gate ou schema

O Owner e a revisão de privacidade precisam aprovar explicitamente:

- Eventos estritamente necessários versus opcionais, com lista nominal e campos mínimos.
- Padrão de analytics para visitante anônimo e usuário autenticado quando a preferência estiver ausente.
- Se perfil comportamental é opt-in separado, opt-out ou desativado por padrão.
- Relação entre preferência declarada, analytics, personalização, gamificação, prova social e comunicação.
- Política de versão, estados (não perguntado, aceito, recusado, revogado), data/hora, origem e reexibição.
- Retenção por tabela/evento, incluindo `analytics_events`, `user_interests`, `recently_shown`, `content_affinity_log`, `search_history` e progresso de vídeo.
- Efeito de revogação sobre novas gravações, scores existentes, dados derivados, workers e campanhas já programadas.
- Processo de acesso, exportação, correção, anonimização/exclusão e exceções de retenção.
- Fornecedores/compartilhamentos, informação apresentada ao titular e canal de atendimento.

**Não presumir** que ausência de registro signifique aceitação. Também não presumir que todo evento exige consentimento: classificar finalidade e base aplicável com assessoria competente.

## 5. Arquitetura de implementação depois das decisões

1. Completar call graph de todos os writers, RPCs, triggers e workers com pesquisa por tabela/evento e inspeção das migrations.
2. Definir contrato tipado central para finalidades e versões; reutilizar estruturas existentes somente se o schema/RLS permitir sem ambiguidade.
3. Separar writers de analytics dos efeitos funcionais: progresso, favoritos, preferências, recompensas e onboarding.
4. Aplicar enforcement server-side em cada ponto de escrita, incluindo writers service-role; esconder botão ou condicionar apenas o client não é suficiente.
5. Evitar gerar/ler IDs persistentes opcionais antes da escolha aplicável.
6. Garantir que falha ao ler preferência não vire autorização silenciosa para analytics opcional.
7. Manter fallback funcional: recusar analytics não pode impedir login, navegação, busca, reprodução, suporte, favorito ou checkout solicitado.
8. Implementar UI PM1 no perfil somente após o contrato server-side existir: explicação simples, escolhas separadas, estados de carregamento/erro/salvo e revogação.
9. Definir migração apenas se o schema existente for comprovadamente insuficiente; replay em PostgreSQL descartável e revisão independente obrigatórios.
10. Testar anônimo/autenticado, desconhecido/aceito/recusado/revogado, troca de conta, sessão expirada, indisponibilidade do banco, chamadas diretas ao servidor e efeitos derivados.

## 6. Matriz de homologação exigida

| Cenário | Resultado esperado |
|---|---|
| Visitante sem decisão registrada | Nenhuma autorização implícita para tratamento opcional; serviço essencial segue conforme classificação aprovada |
| Consumidor autenticado sem decisão | Mesmo padrão conservador; sem herdar escolha de outra conta/dispositivo |
| Analytics opcional recusado | Writers client-side e server-side opcionais não persistem eventos; funções essenciais continuam |
| Personalização comportamental recusada | Não gravar novos sinais nem atualizar score derivado; categorias explicitamente escolhidas continuam disponíveis |
| Revogação após aceitação | Bloquear novas gravações opcionais e aplicar política aprovada a scores/histórico derivados |
| Consentimento atualizado para nova versão | Reavaliar escolha conforme política de versionamento; não tratar versão antiga como aceite automático |
| Falha ao consultar preferências | Falhar fechado para tratamento opcional; não bloquear a funcionalidade essencial |
| Troca de conta A → B ou logout | Nenhum estado/cache/consentimento de A aplicado a B |
| Conclusão de vídeo com analytics recusado | Reprodução/progresso e recompensa elegível permanecem independentes conforme decisão aprovada |
| Candidatura/onboarding concluído | Registro operacional permanece; falha da telemetria não reverte onboarding |
| Writer service-role direto | Enforcement central/servidor não pode ser contornado por ausência de UI |
| Acesso/exportação/exclusão | Resultado limitado ao titular, auditado e coerente com retenção/exceções aprovadas |

## 7. Critérios de saída do Pilar 07 — privacidade

- [x] Writers principais e pontos alternativos encontrados nesta rodada documentados.
- [x] Controles específicos existentes separados de consentimento geral.
- [x] Diferença entre analytics, perfil comportamental, preferência declarada, funcionalidade e gamificação documentada.
- [x] Bloqueadores de decisão do Owner identificados.
- [ ] Call graph exaustivo de todos os writers/RPCs/triggers/workers concluído.
- [ ] Finalidade, default, retenção, revogação e direitos aprovados.
- [ ] Contrato de enforcement server-side implementado e testado.
- [ ] UI de privacidade no perfil integrada ao backend real.
- [ ] Exportação/correção/exclusão e tratamento de dados derivados homologados.
- [ ] Revisão de privacidade, E2E por perfis e acessibilidade aprovados no mesmo HEAD.

## 8. Guardrails de regressão

- Não criar booleano global de consentimento.
- Não reaproveitar `whatsapp_opt_in`, `show_in_social_proof`, Push/Retention ou categorias explícitas como consentimento de analytics.
- Não colocar resposta humana, consentimento ou dado sensível em metadata de analytics.
- Não condicionar checkout, login, favoritos ou reprodução a aceite de analytics opcional.
- Não ativar targeting comportamental sem escolha e enforcement correspondentes.
- Não apresentar UI como funcional antes da persistência e enforcement server-side.
- Nenhuma alteração de produção/staging integra esta entrega.

**Conclusão:** o Pilar 07 ganha uma matriz rastreável e testável, mas a implementação de consentimento permanece bloqueada pelas decisões de finalidade/default/retenção/revogação. O estado correto é auditoria documental concluída parcialmente; não declarar conformidade ou homologação integral.
