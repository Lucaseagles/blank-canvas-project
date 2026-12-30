# Copy 03/09 — Pilar 08: semântica das preferências de notificação

Data: 30/12/2026  
Base de código inspecionada: `main` em `8872737657fd0dca7753c23096ab36e8726af8e0`.  
Escopo: leitura estática dos defaults, leitura/escrita server-side e consumo no perfil. Sem alteração funcional ou de banco.

## 1. Resultado executivo

A implementação possui preferências de conta para Web Push, Retention Pulse e limite de frequência. A leitura e escrita passam por server functions autenticadas, e a tela de perfil separa os controles por finalidade.

Há, porém, uma distinção importante que precisa ficar explícita na experiência e na governança: quando ainda não existe linha em `notification_preferences`, o servidor e o hook aplicam defaults efetivos `push_enabled=true`, `retention_enabled=true` e `frequency_cap_days=1`. O campo `updated_at=null` permite reconhecer que a linha ainda não foi persistida, mas a UI atualmente consome o fallback e pode apresentar Retention Pulse como habilitado.

Isso não prova que houve consentimento explícito do usuário. É um default operacional da implementação. O responsável pelo produto/privacidade deve decidir se esses recursos são preferências de serviço, comunicações opcionais ou outro enquadramento, e alinhar texto, default e comportamento real antes de alterar o valor.

## 2. Fluxo comprovado

### Leitura
- `getNotificationPreferences` exige `requireSupabaseAuth`.
- Consulta apenas a linha do usuário autenticado.
- Sem linha, retorna defaults efetivos true/true/1 e `updated_at: null`.

### Escrita
- `updateNotificationPreferences` exige autenticação.
- Aceita somente `push_enabled`, `retention_enabled` e `frequency_cap_days`.
- Valida frequência inteira entre 0 e 30.
- Faz upsert com `user_id` do contexto autenticado, não fornecido pelo cliente.
- Preserva valores atuais quando um campo não é enviado e aplica defaults apenas se ainda não houver valor.

### Hook de consumo
- `useNotificationPreferences` usa o mesmo fallback true/true/1 quando query não retorna dado.
- Atualiza cache após sucesso e informa o resultado por toast.
- A habilitação de Push faz subscribe do dispositivo antes de persistir a preferência; em falha, tenta remover somente a assinatura criada nessa tentativa.
- A desabilitação persiste primeiro a preferência e depois remove a assinatura; em falha, tenta restaurar o estado anterior.

### Interface
- `NotificationSettings` separa Web Push, Retention Pulse e prova social.
- Web Push considera também suporte/estado da assinatura do dispositivo.
- Retention Pulse reflete `retention_enabled`.
- Prova social usa controle próprio; não é intercambiável com Push ou Retention.

## 3. Matriz de semântica

| Estado persistido | Resposta efetiva atual | Interpretação segura |
|---|---|---|
| Sem linha | true / true / 1, updated_at null | Default técnico; não comprova escolha explícita |
| Linha com Push false | Push desativado | Preferência persistida |
| Linha com Retention false | Retention desativado | Preferência persistida |
| Linha com frequência 0–30 | Limite persistido | Regra operacional |
| Erro ao consultar | Hook sinaliza erro; tela de perfil desabilita alterações | Não tratar falha como escolha do usuário |

## 4. Riscos e decisões pendentes

1. Definir com produto/privacidade se Retention Pulse é comunicação opcional ou recurso esperado do serviço.
2. Definir se o default true deve permanecer para contas sem linha, ou se o estado desconhecido deve ser representado separadamente.
3. Se a decisão for mudar defaults, avaliar compatibilidade dos workers e campanhas antes de alterar o backend.
4. Exibir no perfil a diferença entre configuração padrão e escolha salva, caso essa distinção seja necessária para a decisão aprovada.
5. Confirmar como frequência `0` é interpretada por todos os produtores/consumidores.
6. Confirmar se Push enabled sem assinatura válida representa preferência de conta ou canal efetivamente disponível.
7. Preservar o rollback do subscribe/unsubscribe e testar falhas de rede e corrida de sessão.

## 5. Guardrails

- Não converter esses controles em consentimento geral de analytics.
- Não alterar defaults sem revisão dos workers, campanhas e critérios do Pilar 08.
- Não afirmar que Push foi entregue ao dispositivo só porque a preferência está habilitada ou um log registra envio.
- Não misturar prova social, WhatsApp, Push e Retention.
- Não criar outra tabela de preferências.
- Não escrever em produção ou staging.

## 6. Critérios de aceite

- [x] Rastrear defaults de leitura server-side e no hook.
- [x] Rastrear validação e identidade server-side na escrita.
- [x] Registrar semântica de `updated_at=null`.
- [x] Documentar subscribe/unsubscribe e rollback.
- [x] Preservar separação de finalidades.
- [ ] Decisão formal sobre o default true para contas sem linha.
- [ ] Homologar interpretação de frequência 0 e limites dos workers.
- [ ] Homologar falhas/rollback somente após decisão Owner e autorização explícita de ambiente; sem replay/runtime nesta Copy.
- [ ] Confirmar copy de interface após decisão de produto/privacidade.
