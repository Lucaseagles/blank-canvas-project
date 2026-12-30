# Copy 03/09 — Pilar 09: contrato de atendimento humano e tickets

Data: 30/12/2026  
Base auditada: main em 8872737657fd0dca7753c23096ab36e8726af8e0.  
Escopo: desenho técnico pré-implementação para evoluir o suporte sem transformar o JSONB atual em falsa conversa de agente.

## 1. Estado comprovado

A migration 20260901015000_sprint27_part3_support.sql cria:
- support_faq: artigos públicos ativos;
- support_conversations: user_id, messages jsonb, resolved, whatsapp_handoff, created_at e updated_at.

O consumidor pode criar e atualizar sua própria conversa conforme policies históricas. O modelo não possui autoria de agente, atribuição, transferência, prioridade, SLA, estado de ticket ou trilha de transições.

A evolução recente da fila em /admin/support é somente leitura e Owner-only. Ela não responde, atribui, transfere ou encerra conversas.

## 2. Regra de arquitetura

Não adicionar mensagens de agente ao array JSONB controlado pelo consumidor. A autoria e integridade não podem depender de um campo type enviado pelo navegador.

A conversa atual deve continuar sendo compatível com a bolha de suporte existente durante a transição. Um futuro modelo de ticket deve ter fonte de verdade server-side, com vínculo explícito à conversa quando aplicável, sem criar uma segunda inbox paralela.

## 3. Modelo lógico proposto — sujeito a inventário de schema

A implementação deverá primeiro verificar se entidades equivalentes já existem. Se não existirem, avaliar o menor conjunto normalizado:

### Ticket / atendimento
- identificador próprio;
- referência à conversa de origem (nullable apenas para abertura por outro canal);
- consumidor proprietário;
- estado controlado por enumeração validada;
- prioridade com conjunto limitado;
- responsável atual e equipe/fila, se houver;
- timestamps de abertura, primeira resposta, última atividade e resolução;
- vencimento de SLA calculado a partir de política versionada, não editável livremente pelo cliente;
- origem/canal (bolha, WhatsApp ou outro canal efetivamente integrado).

### Mensagens
- ticket/conversa de referência;
- autor autenticado e tipo de autor derivado no servidor (consumidor, agente, sistema);
- conteúdo com limites de tamanho e validação;
- timestamps server-side;
- metadados de anexos apenas após política de upload/antimalware;
- sem edição retroativa silenciosa; correções devem gerar evento/auditoria.

### Eventos de auditoria
- ator, ação, estado anterior/novo, motivo quando aplicável e instante;
- transferência, atribuição, prioridade, resposta, reabertura e resolução;
- sem duplicar admin_audit_log se o mecanismo existente puder registrar o evento com contexto adequado; confirmar retenção e acesso antes.

## 4. Máquina de estados proposta

Estados mínimos a validar com operação:
- open: ticket aberto;
- in_progress: atendimento assumido;
- waiting_consumer: aguardando retorno do consumidor;
- waiting_third_party: dependência externa real;
- resolved: resolvido;
- closed: encerrado conforme regra aprovada.

Regras:
1. Somente o consumidor autenticado ou agente autorizado pode executar transições permitidas.
2. Reabrir exige regra explícita e preserva histórico.
3. Consumidor não pode definir responsável, prioridade interna, SLA ou autoria de agente.
4. Toda transferência exige destino autorizado e evento de auditoria.
5. Resolução exige ator e timestamp server-side; encerramento não apaga mensagens.
6. Mensagens automáticas do sistema devem ser identificadas como sistema, nunca como agente humano.

## 5. Matriz mínima de capabilities

| Ação | Consumidor dono | Agente de suporte | Supervisor | Shadow Master |
|---|---:|---:|---:|---:|
| Ler próprio atendimento | Sim | Conforme fila | Conforme escopo | Sim |
| Enviar mensagem própria | Sim | Sim | Sim | Sim |
| Responder como agente | Não | Sim | Sim | Sim |
| Atribuir/transferir | Não | Conforme permissão | Sim | Sim |
| Alterar prioridade | Não | Conforme permissão | Sim | Sim |
| Resolver/reabrir | Solicitar | Conforme política | Sim | Sim |
| Alterar SLA/política | Não | Não | Não | Sim |

Esta matriz é proposta, não autorização de grants. Não criar roles ou permissões até o contrato de capabilities ser aprovado e testado.

## 6. SLA e operação

Antes de ativar SLA:
- definir horário de atendimento, feriados, fuso e pausas válidas;
- separar tempo de primeira resposta, tempo em atendimento e tempo aguardando consumidor/terceiro;
- definir prioridades e metas com Owner;
- registrar versão da política aplicada a cada ticket;
- apresentar aviso de horário e expectativa sem prometer atendimento humano 24/7;
- medir violações sem alterar retroativamente a meta do ticket.

## 7. Segurança e privacidade

- Toda mutação de agente deve passar por função server-side autenticada e capability explícita.
- Não confiar em user_id, papel, author_type, prioridade, responsável ou timestamp enviados pelo browser.
- Isolar leitura do consumidor por proprietário e leitura do agente por fila/capability.
- Proteger anexos por storage privado e URLs temporárias, após revisão própria.
- Definir retenção, exportação e exclusão em conjunto com o inventário de direitos do P07.
- Sanitizar conteúdo ao renderizar; não tratar mensagem como HTML.
- Rate limit e limites de tamanho para consumidor e agente.
- Testar tentativas de forjar autoria, acessar outro ticket, reatribuir sem permissão, reordenar timestamps e alterar histórico.
- Nenhuma mensagem deve afirmar que um humano respondeu se o ator não for um agente autenticado.

## 8. Sequência de implementação

1. Inventariar schema completo e rotas/RPCs existentes para confirmar ausência de entidades equivalentes.
2. Aprovar estados, capabilities, horários, SLA, retenção e canais com Owner.
3. Desenhar migrations e RLS no branch de código, sem aplicar em produção.
4. Nesta Copy, validar contratos por auditoria estática, testes e CI no HEAD exato. Não criar banco/branch descartável nem executar replay; runtime futuro depende de decisão explícita do Owner e autorização específica.
5. Implementar server functions para abertura, resposta, atribuição, transferência, prioridade e resolução.
6. Construir UI de fila operacional sobre /admin/support, evoluindo a tela atual, sem painel duplicado.
7. Integrar consumidor na conversa existente, preservando compatibilidade e indicando claramente quando aguarda humano.
8. Homologar os quatro perfis, mobile/desktop, concorrência, histórico e isolamento.
9. Só depois solicitar review e integrar à Sprint Mãe.

## 9. Critérios de aceite

- [x] Documentar modelo JSONB atual e seus limites.
- [x] Definir que a fila atual é somente leitura.
- [x] Definir contrato de autoria server-side.
- [x] Propor estados e capabilities sem conceder permissões.
- [x] Registrar SLA, auditoria, privacidade e sequência de validação estática, sem replay.
- [ ] Confirmar por inventário se já há tabelas/roles equivalentes em outros módulos.
- [ ] Aprovar estados, capabilities e política SLA.
- [ ] Implementar após aprovação de capabilities/SLA; eventual runtime exige decisão Owner e ambiente explicitamente autorizado, fora do escopo atual.
- [ ] Homologar fluxos reais de consumidor e agentes.

## 10. Guardrails

- Não usar support_conversations.messages para mensagens humanas.
- Não abrir uma segunda inbox nem duplicar FAQ.
- Não liberar support_admin / commercial_admin por nome de role sem capability matrix.
- Não simular resposta humana, atribuição, transferência, SLA ou encerramento.
- Não alterar produção/staging; não criar branch/banco descartável nem executar replay nesta Copy.
