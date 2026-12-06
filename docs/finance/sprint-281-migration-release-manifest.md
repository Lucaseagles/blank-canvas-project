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


## Sprint 381 — inventário SHA-256 completo das 58 candidatas (2026-12-05)

**Evidência reproduzível:** workflow Four Profiles E2E, execução PR #438, artefato `rubi-migration-release-inventory`, run [47541017683](https://github.com/Lucaseagles/blank-canvas-project/actions/runs/47541017683). O inventário foi calculado no checkout do merge ref `f7f4e9bf0ace2ec2a4128ab83b923f719d833967`, antes da consolidação local de colisões, usando `scripts/rubi-migration-release-inventory.mjs`.

Resultado: 294 arquivos SQL timestamped; zero nomes malformados; 58 candidatas posteriores ao baseline `20261118001747`; sete grupos de prefixos duplicados. Cada hash abaixo é SHA-256 do conteúdo exato do arquivo no checkout identificado. A classificação permanece deliberadamente **candidata / equivalência não demonstrada**; a lista não afirma que as migrations estejam pendentes ou ausentes em produção.

| Versão | Arquivo | SHA-256 | Classificação |
|---|---|---|---|
| `20261118010100` | `20261118010100_rubi_video_launch_atomic_audit.sql` | `e40d2f2e7cfe767ef74e6264bf39f998cf9d898414071c3668977650f2d43915` | candidato; equivalência ainda não demonstrada |
| `20261118020100` | `20261118020100_rubi_editorial_session_journey_uuid_fix.sql` | `78e02424a1316fdcf9713f8fe8e7eee9c0727c4e16587a1fe3084057b0f9bdd4` | candidato; equivalência ainda não demonstrada |
| `20261118020200` | `20261118020200_rubi_scheduled_post_worker_atomic_audit.sql` | `36e93320251ce4329ba8e64d7d8bdd2f0cfce0750cc8be814ac1a3f4ac6cad15` | candidato; equivalência ainda não demonstrada |
| `20261118030000` | `20261118030000_rubi_partner_payout_atomic_audit.sql` | `93e8e5976341b4596b711b2c775936a878dd6fab797b87569c2ea2affa403c95` | candidato; equivalência ainda não demonstrada |
| `20261118040000` | `20261118040000_rubi_partner_partial_payouts.sql` | `5f8d04c0f3447f2f04101818567bda812237be16cc19bb00329387804111708a` | candidato; equivalência ainda não demonstrada |
| `20261118050000` | `20261118050000_rubi_financial_domain_core_sprint252.sql` | `cbcc062f6cb005bf5dd4a920fe78f2d0d8fabb180e8877815e904badf3ae783a` | candidato; equivalência ainda não demonstrada |
| `20261118060000` | `20261118060000_rubi_finance_atomic_operations_sprint253.sql` | `2ffd03533213c7a1a96abdb37498355244b5549791b613cd87830366b2fe96b1` | candidato; equivalência ainda não demonstrada |
| `20261118070000` | `20261118070000_rubi_finance_source_idempotency_sprint273.sql` | `4f29f2d4ed121a1df3725fa9c378655385771a19bbad742ec8342aa226636e45` | candidato; equivalência ainda não demonstrada |
| `20261119000100` | `20261119000100_rubi_partner_public_storefront.sql` | `3ca300ed311441a45b2691076eabbc89a7f45c40db77dfcedc8aa276a60dcd7f` | candidato; equivalência ainda não demonstrada |
| `20261120190000` | `20261120190000_rubi_smart_collection_atomic_audit.sql` | `e8546710efc96308e91f7bbc814f51c3507c9f771357a713cf44c1d37b2a82e6` | candidato; equivalência ainda não demonstrada |
| `20261120210000` | `20261120210000_rubi_product_lifecycle_atomic_audit.sql` | `39d7b8b2186756fdceca4c9250ce038c2770e712501a8f6b18e8c3fbd06c0987` | candidato; equivalência ainda não demonstrada |
| `20261120220000` | `20261120220000_rubi_social_channel_atomic_audit.sql` | `f1ccb81bff94efe5157f4d47e58487b188f34d31d60378d0de7219bd7f700619` | candidato; equivalência ainda não demonstrada |
| `20261120230000` | `20261120230000_rubi_social_proof_settings_allowlist.sql` | `ab5999f46b5595cabcfab8b0384c9c34a183e9681d0fd17bb0fc3e08c74d2e07` | candidato; equivalência ainda não demonstrada |
| `20261121120000` | `20261121120000_restore_gamification_owner_policy.sql` | `32184659bf56728f608893b21018ce86ae4d84895eb7da2264d08ffabe1be588` | candidato; equivalência ainda não demonstrada |
| `20261122160000` | `20261122160000_restore_scheduled_posts.sql` | `f5242e6773114af2a68e7f5c3a02fc3887dc2f67ae3c27c86c56b06999650b4f` | candidato; equivalência ainda não demonstrada |
| `20261122170000` | `20261122170000_harden_rubi_audit_trigger_search_paths.sql` | `4fe02a4699cf2a26467d2a95026152bb9a9a57397ccf2c634a6ccc48dd0a6ea4` | candidato; equivalência ainda não demonstrada |
| `20261124010000` | `20261124010000_sprint306_admin_audit_actor_email.sql` | `fee8a14ca640b66b57ff9b0130f948e83159f6025be270b40781699e3b88481f` | candidato; equivalência ainda não demonstrada |
| `20261124020000` | `20261124020000_sprint306_atomic_story_checkout_eligibility.sql` | `88b836a7e2c48712efb94c3d97e2f20965da21cf9425be39d8e7ce41b14ea939` | candidato; equivalência ainda não demonstrada |
| `20261124120000` | `20261124120000_sprint306_harden_content_notification_queue_temp_table.sql` | `b234a99984dec55fcf0427c617eb7fba8acc09f84a3b4b3f299263bdc39874c8` | candidato; equivalência ainda não demonstrada |
| `20261125120000` | `20261125120000_rubi_strategy_orchestration_pause_audit.sql` | `c8c289ff384e75f5b989f62e5e4d9f3ed8deb089028735dee1af749df503a911` | candidato; equivalência ainda não demonstrada |
| `20261125143000` | `20261125143000_rubi_strategy_orchestration_create_audit.sql` | `880a79f1da0c2af9ddb6fc72379991ffab1352ffce9edebc09e2790242be2ea0` | candidato; equivalência ainda não demonstrada |
| `20261125160000` | `20261125160000_rubi_strategy_orchestration_plan_approval_audit.sql` | `36422c988c98c2371a275e26d9ed4bf17df78f1046170d614ae8da498f86b887` | candidato; equivalência ainda não demonstrada |
| `20261125170000` | `20261125170000_rubi_strategy_orchestration_close_legacy_writes.sql` | `a053025b82d388a49a5b37a357f109ca4beb963f551aa4f6652fdcb5ad93979f` | candidato; equivalência ainda não demonstrada |
| `20261125195000` | `20261125195000_rubi_smart_collection_server_only_grants.sql` | `19f1ca0070d03904233e06ac257fece188a299f97d3d1c22ff7e3c6cc90c1df3` | candidato; equivalência ainda não demonstrada |
| `20261126011000` | `20261126011000_rubi_public_table_privilege_hardening.sql` | `7f8de8fc6a27cfc3ccc673acaf5516bc996853d74525ac612c2d1a16c0a0754b` | candidato; equivalência ainda não demonstrada |
| `20261126020000` | `20261126020000_rubi_analytics_events_owner_scoped_read_and_least_privilege.sql` | `3c880cabe623476d0d09aa485683b58b644a41449a0547341b0d3610239deca7` | candidato; equivalência ainda não demonstrada |
| `20261126083000` | `20261126083000_rubi_brand_identity_atomic_audit.sql` | `9bc6fc31fec9f72fe710adaf078699ae9ce08bd9eb9384c02825522ac2cd256a` | candidato; equivalência ainda não demonstrada |
| `20261126100000` | `20261126100000_rubi_referral_tiers_atomic_audit.sql` | `1d610be6e59f69b41052612bcf7d9ac1ba6df11ceab12042b7584183203f90d8` | candidato; equivalência ainda não demonstrada |
| `20261126113000` | `20261126113000_rubi_telegram_config_atomic_audit.sql` | `8aefda6f300877962349e84d00af7fe6136dbaaf0f41adff7ce747a5654ce385` | candidato; equivalência ainda não demonstrada |
| `20261126123000` | `20261126123000_rubi_business_quote_admin_atomic_audit.sql` | `1b63206b24ee915a6fc75b433e2b7d72f669a395f6e0dcba52244c6be631dede` | candidato; equivalência ainda não demonstrada |
| `20261126130000` | `20261126130000_rubi_partner_creator_submissions.sql` | `dfc59f4029b9f9eba1100a411be6701e39b48ecfd021d0002f28ab20bf28d387` | candidato; equivalência ainda não demonstrada |
| `20261126140000` | `20261126140000_rubi_partner_customer_acquisition.sql` | `da38be47c08ab4dcc06c0993872c8828803712fff3e3d00ae47c2d2ec04dcd5d` | candidato; equivalência ainda não demonstrada |
| `20261126141000` | `20261126141000_rubi_opportunity_alert_atomic_audit.sql` | `fbc4cbced5072a3045e347365d95af6412d1243950faeab7b1f6d7479d72b60d` | candidato; equivalência ainda não demonstrada |
| `20261126142000` | `20261126142000_rubi_opportunity_refresh_atomic_audit.sql` | `3b087a581dc5adf8df351876939267135f271006bfb8b4fc535da5ae29aa2783` | candidato; equivalência ainda não demonstrada |
| `20261126150000` | `20261126150000_rubi_partner_academy_progress.sql` | `9a95ebf46c084975bd55bcc5a361091fec5c746b9aac8014a89a78e2dce26b67` | candidato; equivalência ainda não demonstrada |
| `20261127100000` | `20261127100000_rubi_customer_coupons_atomic_audit.sql` | `c6110a9fbc50a2cd8b0b277a55b89e03706709f810389fefcc1abeff52633722` | candidato; equivalência ainda não demonstrada |
| `20261127110000` | `20261127110000_rubi_support_faq_atomic_audit.sql` | `56615c0f81fecff7ee2f586ed7ee14d41fdfdcffbe6eb5e02a34d1e6591005b1` | candidato; equivalência ainda não demonstrada |
| `20261127120000` | `20261127120000_rubi_product_media_atomic_audit.sql` | `d20f5dd22a061a7d97d191ceae6b9ebbc0daab05f00f520b02cc13cc9c926859` | candidato; equivalência ainda não demonstrada |
| `20261127130000` | `20261127130000_rubi_manual_automation_atomic_audit.sql` | `2de164e1c740628e44d1d475839bdc081b38687b0dfe1d38710fba5b54a4cf7b` | candidato; equivalência ainda não demonstrada |
| `20261127150000` | `20261127150000_rubi_admin_user_ban_atomic_audit.sql` | `50dc3862d43ebf92fa465c144cc2fb3bb8811405264f1dabb8e948d366ba83ac` | candidato; equivalência ainda não demonstrada |
| `20261127160000` | `20261127160000_rubi_manual_trending_atomic_audit.sql` | `b480f5e0d05afb51db63442b0e9fb4adb95f907a452ba6470605fd42643ed798` | candidato; equivalência ainda não demonstrada |
| `20261127170000` | `20261127170000_rubi_telegram_manual_send_outbox.sql` | `2e206900c89abd421c39e3c247ffd9dac7d550f738fdef911114d4a2e9f33f0f` | candidato; equivalência ainda não demonstrada |
| `20261127180000` | `20261127180000_rubi_social_channel_dml_hardening.sql` | `d1c9ccc4f94f5b276f079c1e09d82401cb13a932a43ed4b6773e71889a7cc001` | candidato; equivalência ainda não demonstrada |
| `20261127210000` | `20261127210000_rubi_opportunity_alert_dml_hardening.sql` | `f3fe77c1c2a20b4b294826224a8ce5e328e2e1451ee3502a97325ea1c470dc46` | candidato; equivalência ainda não demonstrada |
| `20261127220000` | `20261127220000_rubi_telegram_messages_dml_hardening.sql` | `1c49d7b2991f4e8b4c7ef0b14db75cdb0b21a3b8712d75a9dc660dd0f4d92db9` | candidato; equivalência ainda não demonstrada |
| `20261127230000` | `20261127230000_rubi_admin_settings_dml_hardening.sql` | `7dd73d0ec1e91189b6c27db48c68be30f9cd29df78caab5cdce614973b574270` | candidato; equivalência ainda não demonstrada |
| `20261127235900` | `20261127235900_rubi_user_data_rls_policy_hardening.sql` | `75ccdf117b0b9039f843256af58735bb4fbfc66551512b7794e472d6b0036f8e` | candidato; equivalência ainda não demonstrada |
| `20261127240000` | `20261127240000_rubi_video_content_dml_hardening.sql` | `dbd8770334a96f09f487423190b33572062a5cac25793d3b74d5d8cc00d4f9c2` | candidato; equivalência ainda não demonstrada |
| `20261127250000` | `20261127250000_rubi_system_owned_legacy_dml_hardening.sql` | `21437e8c44162de93afb9367fb1a0c3aa0a89c09420ff0f8ae9b1cb8dd757b8c` | candidato; equivalência ainda não demonstrada |
| `20261127260000` | `20261127260000_rubi_share_studio_atomic_audit.sql` | `6343d6c1378cddb4bacc92bd31fe1e35471e6acefedd8885bc6b12a5b282978d` | candidato; equivalência ainda não demonstrada |
| `20261127270000` | `20261127270000_rubi_marketplace_server_only_writes.sql` | `2cfe29b2eae5e9a1965531b9270b60d5e9cbf3fd4bd903adfcbbe7ae10327413` | candidato; equivalência ainda não demonstrada |
| `20261128010000` | `20261128010000_rubi_definer_function_execute_grants.sql` | `c07c93fd88eca7633bdc09c073227a729e5aba0a93e20d05ebcb211f32fbb805` | candidato; equivalência ainda não demonstrada |
| `20261128090000` | `20261128090000_rubi_distribution_publication_reference_guard.sql` | `3bcf17cdc5c64662d4cbd85be2995f12acaa97ad592f5cc0cb6546fdf6a76dc3` | candidato; equivalência ainda não demonstrada |
| `20261130120000` | `20261130120000_rubi_story_version_history.sql` | `f0c01afff8d011f815672d86d3eb8b1dd0f73a1c7cd471c86ff0a8e8139ae346` | candidato; equivalência ainda não demonstrada |
| `20261130150000` | `20261130150000_rubi_story_logical_archive_restore.sql` | `919947948e1fb6efed6e37aeeaf8723802c671bcf38715999a050af895b1c62f` | candidato; equivalência ainda não demonstrada |
| `20261202120000` | `20261202120000_rubi_audience_review_transition_gate.sql` | `00d95f2f45fb8dea2f7a350f7f1ae100569b665565b3c1fa8424b7a21d7eaf99` | candidato; equivalência ainda não demonstrada |
| `20261202160000` | `20261202160000_rubi_video_retention_event_order.sql` | `fbc9e1cd316510fb7863f3a40eae414cf012f1752e02206ba8a38ff4d856e0bd` | candidato; equivalência ainda não demonstrada |
| `20261202180000` | `20261202180000_rubi_social_proof_optout_read_boundary.sql` | `238cdd86e36a6d69ada3ee0fb08d03c820976ca11b790134f31bf0b3ff80eabe` | candidato; equivalência ainda não demonstrada |

### Colisões de prefixo preservadas para reconciliação

| Versão | Arquivos |
|---|---|
| `20260902000002` | `20260902000002_sprint34_secure_hub_platform_registry.sql`; `20260902000002_sprint34_secure_hub_platforms.sql` |
| `20260903000000` | `20260903000000_sprint36_worker_truthfulness.sql`; `20260903000000_sprint37_categories_filters.sql` |
| `20260911000000` | `20260911000000_sprint31_strategy_orchestrator.sql`; `20260911000000_sprint40_opportunity_engine.sql` |
| `20261114060000` | `20261114060000_rubi_creator_fit_review.sql`; `20261114060000_rubi_partner_manual_reconciliation_evidence.sql` |
| `20261114070000` | `20261114070000_rubi_b2b_tier_integrity.sql`; `20261114070000_rubi_product_inline_atomic_audit.sql` |
| `20261114080000` | `20261114080000_rubi_bulk_product_status_atomic.sql`; `20261114080000_rubi_onboarding_quiz_atomic.sql` |
| `20261114090000` | `20261114090000_rubi_movement_controlled_ab.sql`; `20261114090000_rubi_scheduled_post_decision_atomic.sql` |

### Evidência do banco descartável e limite do replay

O runner corrigido comprovou PostgreSQL `17.6` (`server_version_num=170006`) e produziu snapshot read-only de 138 tabelas, 227 funções e 36 triggers, com zero policies irrestritas de escrita para PUBLIC/anon. O mesmo run concluiu 24/24 testes autenticados (0 falhas, 0 skipped) em mobile/desktop para consumidor, lojista, parceiro e Master, além dos smokes de segurança/atomicidade/concorrência executados antes dos E2E.

**Limite determinante:** esse banco descartável aplicou o conjunto local de 287 versões de migration até `20261202180000`; o histórico de produção continua com 219 registros até `20261118001747`. Portanto, este run comprova versão do PostgreSQL, integridade do bootstrap local e os testes listados, mas **não comprova replay integral das 58 candidatas a partir de um snapshot de schema equivalente ao baseline real de produção**. Não promover nenhuma das 58 a “pendente” sem equivalência de conteúdo/objeto e proveniência.

### Próxima classificação obrigatória

Para cada uma das 58 linhas: (1) recuperar proveniência Git incluindo renames/cópias; (2) mapear objetos criados/alterados/removidos e dependências SQL; (3) comparar definições, assinaturas, grants, RLS, triggers e constraints no catálogo de produção; (4) classificar como equivalente já aplicada, aplicada com drift, não aplicada comprovada, duplicada/renomeada ou indeterminada. O replay completo permanece bloqueado até existir snapshot de schema baseline equivalente, exportado de forma verificável e sem dados pessoais.


## Atualização de evidências — revalidação de catálogo e workflow (2026-12-05)

### Histórico de produção e impedimento de replay

Consulta somente leitura ao projeto \`akfvkjarpgocdsieuvvq\` confirmou novamente:
- PostgreSQL 17.6 (\`server_version_num=170006\`).
- 219 registros em \`supabase_migrations.schema_migrations\`.
- Última versão \`20261118001747\`.
- Cada uma das 219 linhas possui exatamente um item em \`statements\`; o SQL histórico agregado tem aproximadamente 593 KB. Os campos \`rollback\` estão nulos, portanto o histórico não fornece scripts de rollback utilizáveis por migration.

O workflow \`RUBI Production History Replay — Disposable PostgreSQL 17.6\`, PR #439, foi preparado para exportar e reproduzir esse SQL apenas em Supabase local descartável. As execuções #47545731337 e #47546543024 pararam na etapa de pré-condição porque o Actions secret \`RUBI_PRODUCTION_READONLY_DB_URL\` (ou \`SUPABASE_DB_URL\`) não está configurado. Os logs confirmam que nenhuma consulta remota, exportação de SQL ou inicialização de banco local ocorreu nessas execuções. Nenhuma escrita em produção foi executada.

A ausência do secret é um bloqueio operacional externo ao código. A conexão deve ser provisionada pelo Owner como credencial read-only no GitHub Actions; nunca colocar a URL/senha no repositório, issue ou chat.

### Revalidação de catálogo remoto (somente leitura)

Snapshot adicional:
- 174 relações de tabela/partição em schemas não-sistema, das quais 154 com RLS habilitado e 20 sem RLS habilitado; esse agregado inclui schemas gerenciados e não deve ser interpretado como contagem exclusiva de tabelas \`public\`.
- 133 policies encontradas no conjunto consultado; 18 incluem role \`public\`. Nenhuma policy de escrita com condição literalmente incondicional (\`true\`) foi identificada na consulta.
- 65 funções SECURITY DEFINER nos schemas não-sistema consultados; todas possuem configuração explícita de \`search_path\` segundo \`pg_proc.proconfig\`. Isso confirma presença de configuração, não prova por si só que cada valor seja seguro.
- As policies para \`public.videos\`, \`video_products\`, \`bundles\` e \`curated_collections\` concedem leitura pública sob condições de publicação/atividade. Policies de gerenciamento de dados próprios verificam \`auth.uid() = user_id\`.
- O snapshot de grants retornou privilégios de tabela amplos para \`anon\` em múltiplas relações públicas. A consulta agregada não foi suficientemente delimitada para decidir o acesso efetivo por objeto/coluna, então não classificar esse achado isolado como exposição nem como aprovação; exige matriz por tabela/coluna e teste com roles/JWT no ambiente descartável.

### Fluxo financeiro legado preservado

Confirmados no catálogo público:
- \`hub_partner_agreements\`
- \`hub_partner_product_grants\`
- \`hub_partner_referral_links\`
- \`hub_partner_referral_visits\`
- \`hub_partner_confirmed_sales\`
- \`hub_partner_commission_payouts\`
- \`hub_partner_commission_payout_items\`
- \`hub_partner_financial_notifications\`

RPCs encontradas:
- \`hub_settle_partner_commissions(uuid, uuid[], text, timestamptz, text) returns uuid\` — SECURITY DEFINER, \`search_path=public\`, sem EXECUTE para \`anon\`/\`authenticated\`.
- \`rubi_reconcile_partner_sale_audited(uuid, text, numeric, text, text, timestamptz, uuid) returns uuid\` — invoker, \`search_path=""\`, sem EXECUTE para \`anon\`/\`authenticated\`.
- \`rubi_set_partner_agreement_audited(...)\` e \`rubi_set_partner_product_grant_audited(...)\` — invoker, \`search_path=""\`, sem EXECUTE para \`anon\`/\`authenticated\`.
- Triggers \`hub_notify_partner_sale\` e \`hub_notify_partner_payout\` existem como funções SECURITY DEFINER com \`search_path=public\`; seu comportamento de notificação ainda precisa ser exercitado em replay e teste transacional.

O domínio \`rubi_finance_*\` das migrations 252/253/273 continua não encontrado no catálogo consultado. Isso é uma lacuna distinta do fluxo legado de vendas/liquidações. Preservar \`hub_partner_*\`; não criar segundo ledger nem segunda tabela de comissão.

### Correções de CI e validação offline

Na PR #439, o inventário do workflow foi corrigido para ler os arquivos originais preservados no stash, em vez de tentar inventariar o diretório de migrations já substituído pelo histórico reproduzido. O serviço de exclusão do Supabase CLI também foi alinhado aos nomes aceitos pela versão do runner, e a etapa de replay de candidatas agora depende explicitamente de \`baselineEquivalent=true\`.

Foi adicionado \`RUBI Production History Static Validation\`. Run #47546777572 concluiu com sucesso no HEAD \`e114d6982c4aa1290d896b2a54e10f4fd0903dae\`, validando:
- inventário determinístico: 294 arquivos SQL, 58 candidatas posteriores ao baseline, sete grupos de colisão;
- allowlist exata dos sete grupos de consolidação local;
- contratos estáticos do manifesto e do domínio financeiro;
- presença de controles fail-closed/read-only no workflow de replay.

Esse gate é estático e não substitui o replay. O replay histórico, equivalência schema/catalog, execução das 58 candidatas, grants/RLS dinâmicos, concorrência, idempotência, rollback e forward-repair permanecem pendentes até o secret read-only ser provisionado e a execução completa passar.

### Status de release

PR #439 segue aberta e sem conflito. PR #436 permanece aberta e não deve ser mesclada enquanto os gates dinâmicos e o aceite da Issue #426 não estiverem comprovados no mesmo HEAD integrado. Nenhuma migration foi aplicada em produção.
