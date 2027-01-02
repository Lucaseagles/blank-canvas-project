# Copy 03/09 — Pilar 07: auditoria de perfil e direitos do titular

Data: 30/12/2026  
Base de código inspecionada: `main` em `8872737657fd0dca7753c23096ab36e8726af8e0`.  
Escopo: auditoria estática da experiência de perfil, persistência e fronteiras entre consumidor e perfil comercial.  
Natureza: documentação e teste de contrato; não altera comportamento, banco ou dados.

## 1. Resultado executivo

A rota `/profile` já oferece edição do nome de exibição e das preferências declaradas de categorias e marketplaces. Ela também apresenta interesses comportamentais, indicadores de atividade e controles específicos para notificações e prova social.

A auditoria não encontrou, na rota examinada, um fluxo funcional de:
- solicitação de cópia/exportação dos dados pessoais;
- correção estruturada de outros dados cadastrais além do nome de exibição;
- solicitação de exclusão/encerramento da conta;
- consulta pelo consumidor do histórico/versionamento de consentimentos por finalidade.

A ausência na rota não prova que inexista processo operacional externo ou recurso em outro serviço. Significa que a jornada do perfil analisada não comprova essas capacidades e não deve apresentá-las como disponíveis.

## 2. Evidências da implementação existente

### 2.1 Identidade e sessão
- `src/routes/profile.tsx` obtém o usuário autenticado por Supabase Auth, acompanha `onAuthStateChange` e redireciona para `/auth` quando não há sessão.
- O carregamento de perfil e preferências é condicionado ao `userId` autenticado.
- A rota permite editar `profiles.display_name` e salva `updated_at`.
- A operação de salvamento também atualiza `user_preferences.preferred_categories` e `preferred_marketplaces`.
- A gravação de preferências dispara `trackEvent("PREFERENCE_UPDATED", ...)`; esse writer deve entrar no inventário de finalidades/consentimento do P07.

### 2.2 Dados comportamentais e atividade
- O perfil lê `user_interests` ordenado por score e apresenta categorias/interesses.
- Indicadores consultam contagens de favoritos, notificações, eventos de analytics e alertas de preço.
- A presença de uma métrica de atividade no perfil não equivale a uma ferramenta de exportação, correção ou exclusão.

### 2.3 Preferências e controles específicos
- Categorias e marketplaces são escolhas explícitas de descoberta.
- Web Push e Retention Pulse são preferências de canal/funcionalidade.
- Prova social é controlada separadamente.
- Avisos de atividade na tela são preferência local do navegador.
- Nenhum desses controles pode ser renomeado ou reutilizado como consentimento geral de analytics, personalização ou marketing.

### 2.4 Perfil comercial
- A migration existente define `commercial_profiles` como estrutura separada de `profiles` e `user_preferences`.
- O registro comercial distingue `consumer`, `merchant` e `partner`, com tipos e status próprios.
- A política de leitura é própria do usuário e a inserção inicia como `pending`.
- Não criar uma segunda tabela de perfil para resolver os direitos do titular. Uma futura exportação deverá mapear as fontes existentes, respeitando os acessos e a finalidade de cada conjunto.

## 3. Matriz de capacidade comprovada

| Capacidade | Evidência na rota auditada | Estado |
|---|---|---|
| Consultar nome de exibição | Leitura de `profiles` | Existente |
| Corrigir nome de exibição | Update de `profiles.display_name` | Existente |
| Consultar preferências declaradas | Leitura de `user_preferences` | Existente |
| Corrigir categorias/marketplaces | Upsert das preferências | Existente |
| Consultar interesses comportamentais | Leitura de `user_interests` | Existente |
| Consultar sinais específicos | Push, retenção, prova social | Parcial e finalidade-específica |
| Exportar cópia integral dos dados | Não localizado na jornada auditada | Não comprovado |
| Corrigir outros dados cadastrais | Não localizado na jornada auditada | Não comprovado |
| Solicitar exclusão/encerramento | Não localizado na jornada auditada | Não comprovado |
| Consultar consentimentos versionados | Não localizado na jornada auditada | Não comprovado |

## 4. Contrato para a próxima implementação

Antes de exibir botões de exportação ou exclusão:
1. Inventariar tabelas, RPCs, funções, workers e fornecedores que contenham dados associados ao usuário.
2. Definir escopo de exportação e formato legível, incluindo dados derivados e metadados relevantes.
3. Definir exclusão, anonimização, retenções legais/operacionais e tratamento de registros financeiros/auditáveis; não apagar dados indiscriminadamente.
4. Exigir autenticação recente, autorização server-side e idempotência para solicitações sensíveis.
5. Registrar solicitação e resultado em trilha de auditoria sem copiar segredos ou dados excessivos para logs.
6. Informar estado real: solicitado, em análise, processando, concluído ou não atendido com justificativa operacional apropriada.
7. Não prometer prazo, conclusão automática ou cobertura integral até existir implementação e homologação.
8. Testar isolamento entre usuários, acesso Owner, falha parcial, reexecução, exportação com dados ausentes e exclusão com dependências.

## 5. Decisões pendentes

- Quais campos cadastrais além do nome podem ser alterados pelo consumidor?
- Qual é o fluxo de verificação reforçada para exportação e exclusão?
- Quais categorias de dados são exportáveis, retidas, anonimizadas ou excluídas?
- Como tratar histórico de compra, eventos de segurança, auditoria e dados de terceiros?
- Qual canal e SLA operacional serão exibidos para solicitações que não possam ser automatizadas?
- Qual versão de aviso/política será vinculada a cada escolha por finalidade?

## 6. Guardrails

- Não adicionar botão inerte de "baixar meus dados" ou "excluir conta".
- Não declarar conformidade legal com base nesta auditoria.
- Não reutilizar opt-in de WhatsApp, push, retenção, prova social ou preferências de categoria.
- Não criar tabelas, RPCs, policies ou migrations sem auditoria estática de schema, testes de contrato, CI no HEAD exato e revisão independente. Não criar banco/branch descartável nem executar replay nesta Copy; runtime futuro exige decisão Owner explícita.
- Não executar escrita em produção ou staging.
- Não modificar a separação entre consumidor e perfil comercial.
- Não enfraquecer os guards de sessão existentes na rota de perfil ou Navbar.

## 7. Critérios de aceite

- [x] Evidenciar as capacidades de perfil que já existem.
- [x] Distinguir controles de descoberta, canais e prova social.
- [x] Registrar que exportação/exclusão não foram comprovadas na jornada examinada.
- [x] Preservar a separação `profiles` / `commercial_profiles`.
- [ ] Aprovar escopo operacional e retenção com responsável de privacidade.
- [ ] Implementar endpoints server-side e trilha de auditoria após desenho técnico.
- [ ] Implementar UX somente quando houver fluxo funcional ponta a ponta.
- [ ] Definir e autorizar eventual homologação runtime em ambiente próprio, se necessária; não faz parte desta Copy.
