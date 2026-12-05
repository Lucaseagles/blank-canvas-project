# Sprint 281 — manifesto de reconciliação do release de migrations

Status: inventário versionado; produção consultada somente em leitura. Este manifesto **não autoriza deploy**.

## Regra de interpretação

A comparação de prefixos entre arquivos e `supabase_migrations.schema_migrations` é apenas um primeiro filtro. Um prefixo ausente não prova que o DDL não foi aplicado sob outra versão; um nome semelhante não prova equivalência. Cada decisão de release exige comparação do conteúdo, proveniência Git, objetos/assinaturas no schema real e ensaio da cadeia em banco descartável.

Os identificadores abaixo são **Git blob SHA-1** retornados pelo GitHub para os arquivos atuais (não são SHA-256 de release). O SHA-256 do conteúdo deve ser calculado e registrado no ambiente de release antes de qualquer implantação.

## Manifesto dos arquivos recentes

| Versão | Arquivo | Git blob SHA-1 | Commit de origem | Evidência em produção | Decisão |
|---|---|---|---|---|---|
| 20261118010100 | `rubi_video_launch_atomic_audit.sql` | `9112cde0f23e9533d8474c0f5e0d078ee74efa8b` | `cb6f075d01f2678cb26cdaf6108917e0f6981b2e` | Sem versão idêntica; efeitos ainda precisam de inspeção específica | Inconclusiva |
| 20261118020100 | `rubi_editorial_session_journey_uuid_fix.sql` | `55424355ac076f6000698b51f44fe428ef06cec2` | `cb6f075d01f2678cb26cdaf6108917e0f6981b2e` | Sem versão idêntica; assinatura/definição precisa de comparação completa | Inconclusiva |
| 20261118020200 | `rubi_scheduled_post_worker_atomic_audit.sql` | `9889eb959a671934cdb388f0607b8bae506abea8` | `cb6f075d01f2678cb26cdaf6108917e0f6981b2e` | Sem versão idêntica; RPCs e grants precisam de comparação completa | Inconclusiva |
| 20261118030000 | `rubi_partner_payout_atomic_audit.sql` | `b2507e2edf8b17b72147b9a451b165f3a0d270cf` | `93bd26463a1e8a79ac156f76145bd60ef2946833` | Produção expõe assinatura legada de liquidação; assinatura auditada nova não foi comprovada | Bloqueada |
| 20261118040000 | `rubi_partner_partial_payouts.sql` | `dd8638420715077f669399a7ca1a342b61198f87` | `fcf46c5074e838910c6db522c16f81e7e620093d` | RPC JSONB de alocações não coincide com a assinatura legada observada | Bloqueada |
| 20261118050000 | `rubi_financial_domain_core_sprint252.sql` | `c6ea039aa22b23cbaaf374c1a47747af2861c49c` | `f79c30deb268abc694d5b338183166797b934646` | Tabelas `rubi_finance_*` não foram encontradas no schema consultado | Bloqueada |
| 20261118060000 | `rubi_finance_atomic_operations_sprint253.sql` | `600e721561cd3f39491590da195edf450b8cc469` | `3fee1f3b97c1ac2eb5fa699ab6f0956705d32ebf` | Depende do domínio Sprint 252, ausente no schema consultado | Bloqueada |
| 20261118070000 | `rubi_finance_source_idempotency_sprint273.sql` | `14047ffe201a74e4b86ac0dfdab24a549327866b` | `0173129599a6037b914270e5b07dda26f17b9179` | Índices dependem das tabelas Sprint 252, não encontradas | Bloqueada |
| 20261119000100 | `rubi_partner_public_storefront.sql` | `726be6dd94eb84ece7ba4065bc8fd7159beee94d` | `98d9c2bb4b9644615f273f16cb9025502c667d51` | Coluna `commercial_profiles.public_store_code` não foi encontrada | Bloqueada |

## Verificação de proveniência Git — Sprint 381

Consulta ao histórico de commits por caminho no GitHub REST, realizada em 2026-12-04, confirmou que os nove caminhos atuais listados no manifesto retornam um commit de introdução/alteração cujo SHA coincide com a coluna "Commit de origem". Os nove commits retornados estão marcados pelo GitHub como assinatura verificada.

| Arquivo | Commit confirmado | Mensagem do commit |
|---|---|---|
| 20261118010100 | `cb6f075d01f2678cb26cdaf6108917e0f6981b2e` | fix(db): align recent Supabase migration versions |
| 20261118020100 | `cb6f075d01f2678cb26cdaf6108917e0f6981b2e` | fix(db): align recent Supabase migration versions |
| 20261118020200 | `cb6f075d01f2678cb26cdaf6108917e0f6981b2e` | fix(db): align recent Supabase migration versions |
| 20261118030000 | `93bd26463a1e8a79ac156f76145bd60ef2946833` | fix(finance): audit partner commission settlements atomically |
| 20261118040000 | `fcf46c5074e838910c6db522c16f81e7e620093d` | fix(finance): partial partner commission payouts |
| 20261118050000 | `f79c30deb268abc694d5b338183166797b934646` | feat(finance): canonical multi-provider finance schema |
| 20261118060000 | `3fee1f3b97c1ac2eb5fa699ab6f0956705d32ebf` | feat(finance): atomic allocations and ledger reversals |
| 20261118070000 | `0173129599a6037b914270e5b07dda26f17b9179` | fix(finance): enforce canonical source idempotency |
| 20261119000100 | `98d9c2bb4b9644615f273f16cb9025502c667d51` | feat(partners): Sprint 278 — vitrine individual sincronizada |

**Limite da evidência:** a consulta por caminho confirma a proveniência do nome atual e a correspondência do commit registrado; não é uma busca Git com `--follow` e, portanto, não prova ausência de renames anteriores, cópias ou caminhos históricos. Também não prova aplicação em produção nem equivalência do DDL com o catálogo. Esses pontos permanecem gates separados.

## Snapshot de equivalência no catálogo de produção — 2026-12-04

Consulta somente leitura ao catálogo público do projeto Supabase associado ao release, filtrando os objetos explicitamente criados/alterados pelas migrations financeiras 20261118030000 a 20261118070000, retornou:

- Tabelas presentes: `hub_partner_commission_payouts`, `hub_partner_commission_payout_items`, `hub_partner_confirmed_sales`.
- Tabelas ausentes na consulta: `rubi_finance_providers`, `rubi_finance_accounts`, `rubi_finance_import_batches`, `rubi_finance_documents`, `rubi_finance_events`, `rubi_finance_obligations`, `rubi_finance_entries`, `rubi_finance_allocations`, `rubi_finance_reconciliation_matches`.

A consulta das funções públicas de liquidação retornou somente a assinatura legada:
`hub_settle_partner_commissions(uuid, uuid[], text, timestamptz, text) returns uuid`.
Não foi encontrada a assinatura de seis argumentos com `p_actor` criada em 20261118030000, nem a assinatura JSONB de seis argumentos introduzida em 20261118040000. Também não foram encontradas as funções `rubi_finance_allocate_entry(uuid, uuid, numeric, uuid, text)` e `rubi_finance_reverse_entry(uuid, timestamptz, text, uuid)` esperadas por 20261118060000.

**Classificação atual:** o subledger histórico de comissões/liquidações existe; o domínio financeiro canônico das migrations 252/253/273 não está presente no schema público consultado. As assinaturas RPC de payout são incompatíveis com a cadeia candidata. Isso sustenta o bloqueio de release dessas migrations; não autoriza aplicá-las diretamente. Antes de qualquer decisão final, comparar o schema completo, extensões, dependências, grants, RLS e todos os namespaces relevantes, além de investigar se objetos equivalentes existem sob nomes diferentes.

## Refinamento do snapshot financeiro — 2026-12-04 (consulta somente leitura)

A investigação adicional refinou a leitura inicial e corrige qualquer interpretação de que a RPC de conciliação de venda estivesse ausente:

### Objetos e RPCs confirmados
- `hub_partner_commission_payouts`, `hub_partner_commission_payout_items` e `hub_partner_confirmed_sales` existem.
- `rubi_reconcile_partner_sale_audited(uuid, text, numeric, text, text, timestamptz, uuid) returns uuid` existe. Sua definição exige um `p_actor` com papel `owner`, valida link ativo, parceiro aprovado, concessão de produto e acordo ativo, insere venda confirmada e evento em `admin_audit_log` na mesma transação. A função é invoker (não SECURITY DEFINER) e fixa `search_path TO ''`.
- `hub_settle_partner_commissions(uuid, uuid[], text, timestamptz, text) returns uuid` existe como SECURITY DEFINER com `search_path TO 'public'`; exige `service_role`, bloqueia linhas de venda com `FOR UPDATE`, recusa IDs duplicados e vendas já liquidadas, e grava payout e itens.
- As três tabelas existentes têm RLS habilitado e não forçado. A consulta de políticas retornou zero políticas para essas tabelas. ACL consultada: postgres e service_role possuem privilégios; anon e authenticated não têm SELECT/INSERT direto.

### Objetos ainda não encontrados
- As nove tabelas `rubi_finance_*` do domínio financeiro canônico listadas no snapshot anterior.
- RPCs `rubi_finance_allocate_entry(uuid, uuid, numeric, uuid, text)` e `rubi_finance_reverse_entry(uuid, timestamptz, text, uuid)`.
- Overloads posteriores de `hub_settle_partner_commissions` esperados nas migrations 20261118030000 e 20261118040000.

### Classificação refinada
O fluxo existente de conciliação auditada de venda e o payout legado estão operacionais como objetos de banco e devem ser preservados/reutilizados. A ausência do subledger financeiro canônico é uma lacuna distinta; não se deve substituí-lo por uma segunda tabela de payout nem inferir que o fluxo legado cobre importação, alocação e reversão do novo domínio.

A evidência de ACL/RLS é somente um snapshot de catálogo. Ainda requer revisão de grants por coluna, ownership, policies em tabelas relacionadas, chamadas RPC, cenários de execução com JWT/roles e testes de concorrência em ambiente descartável. Nenhuma escrita foi feita.

## Resultado de teste de execução em CI — 2026-12-04

No HEAD `92abe53ef7f62b84f5efd642277af1acd8db5740`, Hub V1 integration QA e Four Profiles E2E concluíram com sucesso. Esse resultado pertence exclusivamente àquele commit.

O manifesto foi posteriormente atualizado para alinhar a pontuação vigente (39/48), e o teste de nomes SQL malformados foi acrescentado depois. O HEAD atual ainda não possui runs associados no momento deste registro; portanto, os gates precisam ser repetidos nesse novo HEAD. Não transferir a aprovação anterior para alterações posteriores.

## Matriz de integridade, autorização e notificações — produção (2026-12-04)

Consulta somente leitura adicional às três tabelas legadas confirmou:

### Integridade relacional
- `hub_partner_confirmed_sales`: PK, FK para referral link, unicidade `(source, external_order_id)`, check de fonte limitada a `verified_webhook/admin_reconciliation`, comissão entre 0 e 100, valor bruto não negativo e evidência obrigatória para conciliação administrativa.
- `hub_partner_commission_payouts`: PK, FK para perfil comercial, unicidade de `payment_reference` e valor pago positivo.
- `hub_partner_commission_payout_items`: PK composta `(payout_id, sale_id)`, FKs para payout e venda com ON DELETE RESTRICT, UNIQUE `sale_id` e comissão positiva. A unicidade de sale_id impede que a mesma venda seja incluída em mais de um payout.
- Índices auxiliares presentes para perfil/data do payout e link/data da venda.

### Autorização efetiva das RPCs
- Ambas as RPCs legadas têm owner `postgres`; EXECUTE está concedido a `service_role` e `postgres`, não a `anon` ou `authenticated`.
- `rubi_reconcile_partner_sale_audited` é invoker-security, não SECURITY DEFINER; exige contexto Owner dentro da função e é executada via service_role conforme ACL.
- `hub_settle_partner_commissions` é SECURITY DEFINER, search_path fixado em `public`, executável somente por service_role/postgres; a definição exige service_role.
- As tabelas têm RLS habilitado e não forçado; sem policies diretas no snapshot anterior e sem SELECT/INSERT direto para anon/authenticated. O acesso da aplicação deve permanecer mediado por RPCs/servidor autorizado.

### Triggers e ponto de atenção
- INSERT de venda dispara `hub_notify_partner_sale`; INSERT de payout dispara `hub_notify_partner_payout`.
- Ambas as funções de trigger são SECURITY DEFINER com `search_path=public` e fazem INSERT em `hub_partner_financial_notifications`.
- **Risco residual para revisão:** `search_path=public` em funções SECURITY DEFINER merece avaliação de hardening contra resolução de objetos não qualificados. Não alterar produção sem revisão de dependências, ownership, grants e teste em ambiente descartável. Avaliar qualificação explícita de objetos e `search_path` vazio, sem interromper notificações legítimas.

### Estado da matriz
Integridade referencial e proteção contra duplicidade do fluxo legado: confirmadas por catálogo. Autorização RPC e triggers: mapeadas. Segurança dinâmica com JWT/roles, concorrência real e efeitos de notificação: ainda requer testes de integração em PostgreSQL descartável. O snapshot não prova comportamento em carga nem confirma dados reais de pagamentos.

## Plano de aceite executável do fluxo financeiro legado — Sprint 381

Issue #426 registra a matriz de validação para o ambiente descartável PostgreSQL 17.6:

- Conciliação invoker: negar sem service_role; negar actor não-Owner; negar link/parceiro/grant/acordo inativo; aceitar Owner + evidência válida e confirmar exatamente uma venda + auditoria; repetição de `(source, external_order_id)` não duplica.
- Payout SECURITY DEFINER: negar anon/authenticated; permitir apenas service_role; negar IDs duplicados, venda já liquidada, perfil incompatível e referência de pagamento repetida; falha intermediária deve reverter toda a transação.
- Concorrência: duas liquidações simultâneas sobre a mesma venda resultam em no máximo um payout item.
- RLS/ACL: exercitar anon, authenticated, service_role e postgres, grants por coluna e tabelas relacionadas.
- Triggers: venda/payout válidos geram notificação; rollback não deixa notificação órfã; falha não gera estado financeiro parcial.
- Hardening: testar resolução de objetos em funções SECURITY DEFINER com `search_path=public`; avaliar search_path vazio e objetos totalmente qualificados em ambiente isolado antes de qualquer mudança remota.

Aceite exige resultados positivos e negativos, atomicidade e concorrência no mesmo PostgreSQL 17.6 descartável, sem dados reais e sem aplicar migrations na produção. Nenhuma alteração de produção autorizada.

## Dependências e ordem mínima conhecida

1. `20261118010100`, `20261118020100` e `20261118020200` dependem de objetos editoriais/vídeo, publicação agendada e auditoria que devem ser comparados ao baseline real antes do ensaio.
2. `20261118030000` precede `20261118040000`: a segunda substitui a interface legada de liquidação por alocações parciais e assinatura JSONB.
3. `20261118050000` cria o domínio financeiro canônico; `20261118060000` acrescenta operações atômicas sobre esse domínio; `20261118070000` acrescenta idempotência sobre obrigações e lançamentos.
4. `20261119000100` adiciona identificador público opaco à tabela `commercial_profiles`; não deve ser liberada antes de validar a tabela, dados existentes, unicidade e trigger.

A ordenação por versão é necessária, mas não substitui o teste de dependências e compatibilidade.

## Gates obrigatórios antes de release

- [ ] Calcular SHA-256 de cada arquivo no checkout de release e congelar o manifesto.
- [ ] Mapear renames e commits introdutores no histórico Git; nunca inferir aplicação só por rename.
- [ ] Comparar tabelas, colunas, constraints, índices, triggers, funções, overloads, grants e RLS no projeto alvo.
- [ ] Reproduzir o baseline em banco descartável e aplicar a cadeia candidata integralmente.
- [ ] Executar regressões de payout total/parcial, duplicidade, overpayment, rollback, ledger e vitrine.
- [ ] Testar anon, authenticated não-Owner, Owner e service_role.
- [ ] Conferir advisors, backup/restore e plano de rollback.
- [ ] Obter autorização explícita do responsável antes de qualquer escrita em produção.

## Resultado desta sprint

Este manifesto melhora a rastreabilidade do release, mas não resolve a divergência histórica nem prova que a cadeia é implantável. Não executar `db push`, `migration repair`, SQL manual ou replay em produção com base apenas neste documento.

Classificação: upgrade-only de governança de release. Cobertura V1 permanece 39/48 (81,3%), conforme baseline estratégico vigente da Sprint 381; este manifesto é upgrade-only e não conclui critério funcional.


## Atualização de revalidação — Sprint 381 Close + #426 (2026-12-05)

Esta seção registra uma nova consulta somente leitura ao projeto `heartful-helper-box` (`akfvkjarpgocdsieuvvq`). Ela não altera as observações históricas acima; cada snapshot precisa ser interpretado com sua própria data.

### Estado remoto observado nesta consulta

- PostgreSQL: `17.6`.
- `supabase_migrations.schema_migrations`: 219 registros; última versão `20261118001747`.
- Tabelas encontradas: `hub_products`, `products`, `hub_partner_confirmed_sales`, `hub_partner_commission_payouts`, `hub_partner_financial_notifications`.
- Tabelas não encontradas na consulta nominal: `hub_partner_customer_acquisitions`, `rubi_carts`, `rubi_cart_items`, `rubi_orders`, `rubi_order_items`, `rubi_order_events`, `rubi_finance_accounts`, `rubi_finance_ledger_entries`.
- RLS está habilitada e não forçada nas tabelas de venda/repasse/notificações consultadas.
- A consulta a `pg_policies` não retornou policies diretas para `hub_partner_confirmed_sales`, `hub_partner_commission_payouts` e `hub_partner_customer_acquisitions`. Isso não prova ausência de todas as camadas de autorização: grants, RPCs, triggers e funções devem ser avaliados individualmente.
- A assinatura observada para `rubi_reconcile_partner_sale_audited(uuid,text,numeric,text,text,timestamptz,uuid)` foi classificada como SECURITY INVOKER; não extrapolar para outras funções.
- Nenhuma escrita, migration, repair ou replay foi executado em produção.

### Contagem estática do repositório e classificação

O inventário determinístico de PR #430 identifica 294 arquivos SQL na fotografia documentada, dos quais 58 têm versão posterior ao baseline `20261118001747`. Esses 58 são **candidatos para reconciliação**, não 58 migrations comprovadamente pendentes. O script calcula SHA-256 do conteúdo no checkout executado, bytes, versão, HEAD, grupos de prefixos duplicados e nomes inválidos.

A tabela de nove migrations deste manifesto continua sendo o recorte financeiro/editorial previamente detalhado. Ela não substitui a classificação individual de todos os 58 candidatos nem a cadeia histórica completa. A saída integral do inventário precisa ser preservada como artefato de CI vinculado ao HEAD exato da release.

### Renames e dependências

O relatório Sprint 269 já identifica cinco renames comprovados no Git:
- Dois alinham caminhos atuais a versões já registradas no histórico remoto.
- Três são renames de migrations posteriores ao último registro remoto e não comprovam aplicação.
- Renomear um arquivo não significa que seu DDL foi executado.

Dependências financeiras conhecidas:
1. Payout audit precede partial payouts.
2. Partial payouts depende do contrato de payout anterior e substitui sua interface.
3. Sprint 252 cria o domínio financeiro canônico.
4. Sprint 253 depende do domínio Sprint 252.
5. Sprint 273 adiciona idempotência sobre as tabelas do domínio Sprint 252.
6. A cadeia não pode ser reduzida a replay isolado de Sprint 252/253.

### Limite do ensaio descartável

O ambiente de execução disponível nesta rodada não contém Docker nem cliente `psql`; portanto não foi possível criar um PostgreSQL 17.6 descartável nem afirmar replay, grants/RLS pós-replay, concorrência, idempotência, rollback ou forward-repair aprovados. Essa parte permanece bloqueada. A ausência de ferramentas locais não autoriza substituir o ensaio por revisão estática.

### Decisão

- Status #426: **aberta / reconciliação incompleta / replay pendente**.
- Produção: **somente leitura; nenhuma migration aplicada**.
- Não executar `migration repair`, `db push`, SQL manual ou replay em produção.
- Próximo aceite: inventário SHA-256 completo preservado por HEAD, mapeamento de renames e dependências por migration, baseline reproduzível em PostgreSQL 17.6 descartável, suíte de autorização/atomicidade/concorrência/idempotência/rollback/forward-repair e autorização explícita do Owner.


## Solicitação formal de autorização de produção — bloqueada, não executar

**Destinatário:** Owner / Shadow Master único  
**Objeto:** eventual implantação de migrations após reconciliação da Sprint 381 / Issue #426  
**Decisão solicitada nesta etapa:** não autorizar execução ainda; manter produção somente leitura.

A solicitação definitiva de execução somente poderá ser emitida após:
1. manifesto congelado por HEAD, com SHA-256 de todas as migrations candidatas e classificação individual reconciliada;
2. histórico de renames, proveniência e dependências revisados;
3. baseline compatível reproduzida em PostgreSQL 17.6 descartável;
4. cadeia integral aprovada nos testes de schema, RPCs, grants, RLS, SECURITY DEFINER/search_path, autorização Owner/não-Owner, concorrência, idempotência, rollback e forward-repair;
5. backup/restore e plano de recuperação revisados;
6. relatório sanitizado, com lista exata das migrations e comandos/ações propostos, submetido ao Owner.

**Estado atual:** os itens 1–6 ainda não estão integralmente comprovados; o replay descartável não foi executado nesta sessão por indisponibilidade de Docker/psql no runner disponível. Portanto, este registro é uma pré-solicitação formal e um bloqueio explícito, não uma autorização.

**Proibição vigente:** não executar `db push`, `migration repair`, SQL manual, replay, alteração de schema ou deploy no Supabase de produção. Nenhuma aprovação tácita será inferida de CI verde ou merge de código.
