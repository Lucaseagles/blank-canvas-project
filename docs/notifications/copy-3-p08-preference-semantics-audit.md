# Copy 03/09 — Pilar 08: semântica das preferências de notificação

Data: 01/01/2027  
Base de código inspecionada: branch de integração da Sprint Mãe #624.  
Escopo: leitura estática dos defaults, leitura/escrita server-side e consumo no perfil. Sem alteração de dados ou runtime.

## 1. Resultado executivo atualizado

A implementação atual distingue preferência padrão de escolha explícita para Retention Pulse:

- Sem linha em notification_preferences, o servidor retorna push_enabled=true, retention_enabled=false, retention_choice_at=null, frequency_cap_days=1 e updated_at=null.
- O hook useNotificationPreferences usa os mesmos defaults.
- Mesmo que uma linha antiga contenha retention_enabled=true, a leitura efetiva só retorna Retention habilitado quando retention_choice_at também não é nulo.
- Quando o usuário envia explicitamente retention_enabled, a escrita grava retention_choice_at com o instante da escolha.

Portanto, o estado sem linha não habilita Retention Pulse e não é apresentado como escolha explícita. O Push mantém seu default técnico separado; isso não comprova inscrição válida de dispositivo nem entrega de mensagem.

## 2. Fluxo comprovado

### Leitura
- getNotificationPreferences exige requireSupabaseAuth.
- Consulta somente a linha vinculada ao userId do contexto autenticado.
- Seleciona push_enabled, retention_enabled, retention_choice_at, frequency_cap_days e updated_at.
- Retention só é efetivamente true quando retention_enabled === true e retention_choice_at !== null.
- Sem linha, retorna Push true, Retention false, frequência 1 e timestamps nulos.

### Escrita
- updateNotificationPreferences exige autenticação.
- Aceita somente Push, Retention e limite de frequência.
- Valida frequência inteira entre 0 e 30.
- Usa o userId do contexto, nunca um ID de usuário fornecido pelo navegador.
- A gravação usa o cliente server-only supabaseAdmin; retention_choice_at não recebe grant de escrita para authenticated. O middleware valida a sessão antes da escrita.
- Atualiza somente os campos enviados, evitando sobrescrever alterações concorrentes feitas em outra aba/dispositivo.
- Uma escolha explícita de Retention grava retention_choice_at.
- Na primeira gravação, defaults são aplicados apenas aos campos não enviados; em corrida de inserção, a função repete a atualização parcial após conflito de chave única.

### Hook e interface
- useNotificationPreferences mantém Retention false e retention_choice_at=null no fallback local.
- O fluxo de inscrição/desinscrição Web Push preserva o rollback de assinatura em caso de falha.
- Prova social permanece em controle próprio; não é intercambiável com Push ou Retention.
- O perfil exibe controles separados e avisa que o timestamp de atualização é compartilhado pelo conjunto de preferências, não identificando isoladamente cada alteração.

## 3. Matriz de semântica atual

| Estado | Resposta efetiva | Interpretação |
|---|---|---|
| Sem linha | Push true / Retention false / frequência 1 / timestamps nulos | Defaults técnicos; nenhuma escolha explícita de Retention |
| Linha com Retention true e retention_choice_at nulo | Retention false | Valor legado não comprova escolha explícita |
| Linha com Retention true e timestamp preenchido | Retention true | Escolha registrada |
| Linha com Retention false e timestamp preenchido | Retention false | Recusa/desativação explicitamente registrada |
| Erro de leitura | Hook sinaliza erro | Não tratar falha como escolha |
| Frequência 0–30 | Limite persistido | Regra operacional, interpretação 0 a homologar |

## 4. Riscos e decisões ainda pendentes

1. Confirmar com Owner/privacidade a semântica operacional do Push default true e se o estado deve ser apresentado como preferência de conta, inscrição do dispositivo ou ambos.
2. Homologar a interpretação de frequência 0 em todos os produtores e consumidores.
3. Homologar subscribe/unsubscribe, rollback, troca de conta e falhas concorrentes em ambiente autorizado.
4. Confirmar o texto final de interface para distinguir default de escolha salva.
5. Não inferir entrega de Push a partir de preferência habilitada, tentativa de envio ou log sent.

## 5. Guardrails

- Não converter Push/Retention em consentimento geral de analytics.
- Não misturar prova social, WhatsApp, Push e Retention.
- Não afirmar entrega real ao dispositivo sem recibo do canal.
- Não criar outra tabela de preferências.
- Não escrever em produção ou staging.
- Não executar replay/runtime nesta Copy sem autorização explícita do Owner.

## 6. Critérios de aceite

- [x] Confirmar defaults atuais server-side e no hook.
- [x] Distinguir default técnico de escolha explícita de Retention.
- [x] Confirmar timestamp de escolha e escrita parcial concorrente.
- [x] Registrar autenticação e vínculo ao usuário do contexto.
- [x] Preservar separação entre Push, Retention e prova social.
- [ ] Homologar frequência 0 e rollback em ambiente autorizado.
- [ ] Confirmar copy final de interface e semântica operacional do Push com Owner/privacidade.


## 7. Notification Intelligence — contrato de métricas corrigido em 2027-01-01

A inspeção do painel e da RPC mostrou que a interface consumia queued_30d, delivered_30d, other_status_30d, read_30d, unread_30d e read_unknown_30d, mas a RPC antiga não devolvia esses campos. A UI usava fallback zero, ocultando a divergência do contrato. A função antiga também incluía status delivered dentro de sent_30d, embora o painel exibisse os dois indicadores separadamente.

A chamada server-side também usava supabaseAdmin (service_role), enquanto a RPC antiga dependia de auth.uid(). A conexão service_role não representa a sessão Owner em auth.uid(); por isso a verificação interna precisava receber e revalidar explicitamente o actor confiável que o middleware Owner já autenticou.

A migration 20270101020000_copy3_p08_notification_intelligence_metrics.sql:
- altera a RPC para receber p_actor uuid e validar public.has_role(p_actor, 'owner');
- mantém execução exclusiva para service_role, sem liberar a RPC diretamente para authenticated/anon/PUBLIC;
- devolve todos os campos consumidos pelo painel;
- separa pending/queued, sent/success, delivered, failed/error e status desconhecidos;
- separa lidas, não lidas e leitura desconhecida na central do aplicativo;
- conta Retention somente quando retention_enabled=true e retention_choice_at não é nulo.

Limite: delivered continua sendo status interno registrado, não comprovante de entrega no dispositivo. Sem recibo verificável do provedor, não se deve apresentar esse número como entrega confirmada. A migration está apenas no branch/PR; não foi aplicada ao Supabase conectado.
