# Copy 03/09 — Pilar 07: inventário de dados e direitos do consumidor

Data: 30/12/2026  
Base de referência: main em `8872737657fd0dca7753c23096ab36e8726af8e0`.  
Escopo: inventário técnico de superfícies já existentes que armazenam ou expõem dados do consumidor. Auditoria documental; não implementa exportação, exclusão de conta ou consentimento.

## 1. Perfil e preferências

A rota `/profile` consulta:
- `profiles` por `user_id`, incluindo dados de perfil usados pela tela;
- `user_preferences` por `user_id`, incluindo categorias e marketplaces declarados;
- `user_interests` por `user_id`, exibidos como interesses inferidos/derivados;
- dados de gamificação, indicações e acompanhamento de compra por funções existentes.

A gravação atual de perfil altera `profiles.display_name` e faz upsert de `user_preferences.preferred_categories/preferred_marketplaces`; também emite `PREFERENCE_UPDATED`. Isso não constitui exportação integral nem prova de que os interesses derivados foram apagados ou recalculados após revogação.

A migration `20261118001747_rubi_profile_privilege_hardening_sprint234.sql` limita updates autenticados de `profiles` a colunas de autoatendimento e mantém RLS como limite de propriedade. Ela não implementa encerramento de conta.

## 2. Histórico e sinais de descoberta

O inventário de rotas e migrations identificou:
- `favorites`: favoritos do consumidor;
- `browsing_history`: histórico de navegação;
- `search_history`: consultas salvas;
- `hidden_from_recently_viewed`: exclusões da visualização recente;
- `user_interests`: sinais/interesses derivados;
- `analytics_events`: eventos de atividade.

A migration `20261226120000_rubi_consumer_search_history_delete_policy.sql` permite que o consumidor autenticado exclua somente suas próprias linhas de `search_history`. Isso é uma capacidade pontual; não deve ser descrita como “limpar todos os dados” ou “excluir conta”.

A RPC `rubi_get_consumer_signal_aggregates` fornece ao servidor métricas agregadas e não retorna IDs, termos de busca ou linhas individuais. É observabilidade agregada, não exportação individual.

## 3. Exportações existentes — não confundir público-alvo

Foi localizada `src/lib/supabase/importExport.ts` e a rota `/admin/products/export`. A função exporta catálogo de produtos para CSV. Não exporta dados pessoais de um consumidor e não atende, por si só, a um pedido de acesso/portabilidade.

## 4. Limites comprovados e lacunas

| Capacidade | Evidência atual | Conclusão |
|---|---|---|
| Editar nome de exibição | `/profile` atualiza `profiles.display_name` | Existe |
| Editar preferências declaradas | `/profile` faz upsert de categorias e marketplaces | Existe |
| Consultar interesses derivados | `/profile` lê `user_interests` | Existe leitura na UI; não prova controle de correção/exclusão |
| Apagar buscas próprias | Policy dedicada em `search_history` | Existe apenas para essa tabela |
| Exportar dados pessoais completos | Export CSV localizado é de produtos/admin | Não comprovado |
| Corrigir todos os dados pessoais | Não há fluxo integral identificado neste inventário | Não comprovado |
| Excluir/encerrar conta e propagar exclusão | Nenhum fluxo integral identificado neste inventário | Não comprovado |
| Revogar consentimentos versionados por finalidade | Matriz de consentimento ainda depende de decisão e implementação | Não comprovado |

“Não comprovado” significa que esta auditoria não encontrou uma capacidade integral no escopo examinado; não é afirmação jurídica nem substitui inventário completo de banco, storage, fornecedores e retenção.

## 5. Requisitos antes de implementar exportação ou exclusão

1. Mapear tabelas, buckets, funções, eventos, caches e fornecedores que podem conter dados vinculados ao consumidor.
2. Separar dados fornecidos, dados transacionais/legais, sinais derivados, logs de segurança e dados de terceiros.
3. Definir escopo, formato, autenticação reforçada, expiração e trilha de auditoria para exportação.
4. Definir política de exclusão, anonimização, retenção obrigatória, dependências financeiras/antifraude e tratamento de dados em backups.
5. Garantir que exclusão seja server-side, idempotente, autorizada pelo próprio titular e resistente a IDOR; nunca aceitar uma lista de user IDs fornecida pelo browser.
6. Integrar revogação de consentimento por finalidade sem reutilizar `whatsapp_opt_in`, push, prova social ou preferências de categoria como consentimento geral.
7. Nesta Copy, validar por auditoria estática de schema, testes de contrato e CI no HEAD exato. Não criar banco/branch descartável nem executar replay; qualquer validação runtime futura depende de decisão Owner e autorização explícita.

## 6. Guardrails

- Não adicionar botão “baixar meus dados” sem exportação completa e validada.
- Não adicionar botão “excluir conta” se o fluxo não tratar dependências, retenção e confirmação.
- Não ampliar a policy de exclusão de `search_history` para outras tabelas por analogia.
- Não apagar automaticamente registros financeiros, auditoria ou evidências sujeitas a retenção sem política aprovada.
- Não afirmar conformidade legal com base neste inventário.
- Reutilizar o fluxo de perfil e governança existente; não criar tabelas ou rotas duplicadas antes do inventário completo.

## 7. Critérios de aceite desta auditoria

- [x] Distinguir preferências declaradas de interesses derivados.
- [x] Distinguir exportação administrativa de catálogo da exportação de dados pessoais.
- [x] Identificar a exclusão pontual de histórico de busca e seu limite.
- [x] Registrar lacunas sem prometer capacidades ausentes.
- [x] Definir guardrails para futuras implementações.
- [ ] Inventário integral de schema, storage, eventos e fornecedores.
- [ ] Decisão Owner/privacidade sobre retenção e fluxo de direitos.
- [ ] Implementação e homologação de exportação/exclusão após decisão Owner sobre ambiente, retenção e escopo; sem replay/runtime nesta Copy.
