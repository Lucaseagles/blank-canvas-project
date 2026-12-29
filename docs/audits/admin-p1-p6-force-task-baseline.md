# Força-tarefa administrativa — Pilares 01 a 06

Data da linha de base: 2026-12-29  
Base auditada: `main` em `98a8c24df9b44e1f2c8095df00b7b95ac1f19341`  
Projeto Supabase consultado: `heartful-helper-box` (`akfvkjarpgocdsieuvvq`)  
Escopo: complemento administrativo das Copies 01/09 e 02/09. Esta auditoria é uma linha de base, não uma declaração de conclusão.

## Critério de classificação

- 🟢 **VERDE** — implementação e evidência funcional verificadas na mesma revisão.
- 🔵 **AZUL** — existe parcialmente ou precisa de integração/homologação.
- 🔴 **VERMELHO** — lacuna ou risco confirmado.
- **NÃO VERIFICADO** — não há evidência suficiente para aprovar.

Não transformar falta de evidência em aprovação. Não inferir vendas, métricas, publicação ou permissões a partir de existência de tela/tabela.

## Estado executivo

| Meta | Escopo | Linha de base | Próximo trabalho |
|---|---|---|---|
| 1 | Segurança, RLS, grants, RPCs e auditoria | 🔴 risco confirmado de grants amplos; RLS habilitado em todas as 127 tabelas públicas consultadas | Inventário por tabela, origem do grant, políticas, funções SECURITY DEFINER e testes de negação/aceitação |
| 2 | Governança Shadow Master, Comercial e Suporte | 🔴 backend e layout administrativo usam `requireOwnerRole` / `has_role(owner)`; perfis administrativos separados não comprovados | Definir matriz de capacidades server-side, sem delegação implícita nem promoção automática |
| 3 | Pilar 01 — Início e navegação | 🔵 há Banner Studio, módulos da Home, preview sazonal e rotas; fluxo integrado completo ainda não homologado | validar criar/editar, agendar, pré-visualizar, publicar, histórico e reflexo na Home |
| 3 | Pilar 02 — Feed e descoberta | 🔵 há controle de mix, personalização e painel de inteligência; critérios de campanhas/recomendações precisam de prova ponta a ponta | auditar configuração, segmentação, transparência, preview, publicação e eventos reais |
| 3 | Pilar 03 — Busca e categorias | 🔵 rota e funções de categoria existem; governança de termos/sinônimos e preview completo não comprovados | auditar busca, categorias, filtros, hierarquia, ordenação, sinônimos e reflexo no consumidor |
| 4 | Pilar 04 — Vídeos e Stories | 🔵 rotas e editores existem; PR #555 segue Draft e depende de integração/homologação com outras entregas | revalidar Stories, uploads/links, direitos, agendamento, aprovação, navegação e histórico |
| 4 | Pilar 05 — Produtos e ofertas | 🔵 há catálogo Marketplace, RUBI Store, ofertas e funções administrativas; não presumir equivalência entre `products` e `hub_products` | auditar ciclo de vida, oferta, publicação, histórico, preview e métricas verdadeiras |
| 4 | Pilar 06 — Favoritos e histórico | 🔵 funcionalidades e PRs de isolamento de sessão existem em branches; integração e privacidade precisam ser comprovadas | revalidar #553/#554 e confirmar isolamento, exclusão, consentimento e métricas agregadas |
| 5 | Homologação administrativa + consumidor | NÃO VERIFICADO | testes por papel, viewport móvel/desktop e efeitos reais nas rotas consumidoras |
| 6 | Revisão e integração | NÃO VERIFICADO | PRs pequenas, checks no mesmo HEAD, revisão humana Michele e integração autorizada |

## Evidência técnica já consultada

### Repositório

- `src/routes/admin.tsx` verifica a sessão e chama `has_role(owner)`; o layout administrativo atual não oferece roteamento por perfil Comercial ou Suporte.
- `src/lib/auth-guards.server.ts` define `requireOwnerRole`, usado pelos serviços administrativos.
- `src/lib/admin-audit.functions.ts`, `src/lib/admin-settings.functions.ts` e `src/lib/admin_intel.functions.ts` usam `requireOwnerRole`.
- `src/lib/commercial-admin.functions.ts` e `src/lib/admin-support.functions.ts` também usam `requireOwnerRole`; não há evidência de escopos independentes para Administrador Comercial e Administrador de Suporte.
- Existem rotas e módulos de administração para dashboard, categorias, vídeos, banners, módulos da Home, suporte, configurações, auditoria e direção visual sazonal. A existência dessas telas não comprova todos os ciclos de aprovação/publicação/histórico.
- `src/admin/admin-premium.css` fornece uma base visual genérica, mas a experiência usa padrões distintos entre telas. A Meta 3/4 inclui consolidar um sistema visual premium coerente, mobile-first, com azul/preto/azul-claro, hierarquia, estados, tabelas/cartões e acessibilidade; sem rosa, sem sobreposição e sem animações em loop.
- O painel de vídeos distingue produtos Marketplace e HUB no vínculo de conteúdo. Essa separação deve ser preservada.

### Supabase — consulta somente leitura

- Foram listadas 127 tabelas/partições no schema público; 127 têm RLS habilitado e 0 estão com RLS desabilitado.
- A consulta de privilégios encontrou grants diretos amplos: `anon` possui `TRUNCATE` em 66 objetos e `authenticated` em 70 objetos. A consulta também encontrou privilégios de INSERT/UPDATE em 57 objetos para `anon` e em 60/59 objetos, respectivamente, para `authenticated`.
- RLS habilitado não neutraliza o privilégio de `TRUNCATE`; a permissão de tabela precisa ser tratada separadamente.
- Os papéis `anon` e `authenticated` não têm `BYPASSRLS`; `service_role` tem `BYPASSRLS`, como esperado para operações confiáveis. Isso não torna os grants públicos seguros.
- O catálogo de migrações consultado termina em `20261118001747` (`rubi_profile_privilege_hardening_sprint234`). A migração em Git desse nome só restringe explicitamente `profiles` e `user_preferences`; não resolve por si só os grants observados nas demais tabelas.
- Os avisos do Supabase incluem políticas permissivas múltiplas de SELECT em tabelas como `admin_audit_log`, `banners`, `bridge_videos`, `bundles`, `categories` e coleções. Cada caso precisa de análise de equivalência e exposição efetiva.
- Nenhuma alteração, seed, migration, publicação ou write foi executada no projeto conectado.

### PRs abertas relacionadas encontradas

- #555 — Story viewer e navegação: Draft, base antiga; requer rebase/integração com #551 e homologação.
- #551 — expiração auditada de Stories: Draft.
- #553 — isolamento do histórico por sessão: Draft.
- #554 — isolamento de favoritos RUBI Store por sessão: Draft.
- #552 — autoria de vídeos de parceiros: Draft.
- #556 — vídeos de parceiros vinculados a produtos HUB concedidos: Draft.
- #521 — homologação Preview dos Pilares 01–03: aberta, precisa ser revalidada contra a main atual.
- #527 — E2E de quatro perfis: aberta, precisa ser revalidada contra a main atual.
- #567 e #568 — correções de identidade/navbar e estados do Feed: Drafts.
  
Essas PRs não são consideradas aprovadas apenas por estarem abertas ou por terem passado em um HEAD anterior. Cada uma será comparada com a main corrente, dependências e checks serão atualizados.

## Matriz de requisitos — inventário de trabalho

| Requisito administrativo | Status inicial | MAIN | PR/branch | O que existe | O que falta comprovar/corrigir |
|---|---|---|---|---|---|
| Identidade e acesso Shadow Master | 🔵 | Sim | — | `owner` verificado no layout e em middleware server-side | E2E de acesso/negação e trilha de delegação |
| Perfil Administrador Comercial | 🔴 | Parcial | — | rotas e serviços comerciais protegidos como Owner | papel separado, capacidades mínimas, escopo de dados e auditoria |
| Perfil Administrador de Suporte | 🔴 | Parcial | — | rotas/serviços de suporte protegidos como Owner | papel separado, escopo de conversas, FAQ e dados pessoais |
| Grants/RLS de tabelas públicas | 🔴 | Parcial | — | RLS ligado nas 127 tabelas consultadas | remover privilégios excedentes com inventário e testes de regressão |
| RPCs privilegiadas e SECURITY DEFINER | NÃO VERIFICADO | Parcial | — | funções auditadas já existem | inventário completo de owner, search_path, EXECUTE e autenticação |
| Auditoria before/after e autor | 🔵 | Parcial | — | `admin_audit_log` e wrappers auditados existem | cobertura funcional por mutação, append-only e falha fechada |
| Banners: criar/editar/duplicar | 🔵 | Sim | — | Banner Studio e funções auditadas | E2E e consistência de validação |
| Banners: preview por dispositivo | 🔵 | Sim | — | preview desktop/tablet/mobile na tela | evidência visual real e sem divergência de publicação |
| Banners: agendar/publicar/expirar | 🔵 | Parcial | — | campos de período e estado derivados | worker, timezone, histórico e ciclo ponta a ponta |
| Home: módulos e selos | 🔵 | Sim | — | editores existentes | preview/publicação e rollback comprovados |
| Feed: mix e recomendações | 🔵 | Sim | — | configurações e dashboard | explicabilidade, segmentação e reflexo controlado |
| Busca: termos e sinônimos | NÃO VERIFICADO | Parcial | — | busca e categorias existentes | confirmar editor administrativo, preview e persistência |
| Categorias: CRUD/hierarquia/ordem | 🔵 | Sim | — | tela e RPC auditada | RLS/grants, before/after e E2E |
| Vídeos: upload e link externo | 🔵 | Sim | #555/#552/#556 | editor distingue upload, URL e vínculo de catálogo | validar direitos, host, aprovação e fluxo de erro |
| Stories: revisão/navegação/expiração | 🔵 | Parcial | #551/#555 | estrutura e PRs existentes | integrar, testar e provar histórico/publicação |
| Produtos Marketplace vs RUBI Store | 🔵 | Sim | — | fontes e vínculos distintos | comprovar todas as operações sem cruzar catálogo |
| Ofertas: aprovação/publicação/preview | 🔵 | Parcial | — | editores e RPCs existentes | mapear fluxo completo e permissões |
| Favoritos e histórico | 🔵 | Parcial | #553/#554 | recursos e PRs de isolamento | revalidar sessão, consentimento, exclusão e E2E |
| Histórico de alterações | 🔵 | Parcial | — | auditoria administrativa | cobertura por pilar e consultas protegidas |
| Reflexo no consumidor | NÃO VERIFICADO | Parcial | #521/#527 | rotas consumidoras e testes E2E | homologação de cada mudança por viewport |
| Visual premium consistente | 🔵 | Parcial | — | CSS e páginas premium isoladas | sistema único de design, acessibilidade e QA visual |

## Sequência de execução

1. **Meta 1 — Segurança:** inventariar grants por tabela e origem, políticas RLS, funções/RPCs privilegiadas, views e Storage. Preparar migrations aditivas e testes locais/descartáveis; produção permanece read-only.
2. **Meta 2 — Governança:** documentar matriz de capacidades do Shadow Master, Administrador Comercial e Administrador de Suporte. Implementar middleware server-side somente depois de mapear ações e dados de cada área.
3. **Meta 3 — Pilares 01–03:** fechar Home/navegação, Feed/descoberta e Busca/categorias, incluindo preview, programação, aprovação, publicação, histórico, auditoria e reflexo no consumidor.
4. **Meta 4 — Pilares 04–06:** fechar vídeos/Stories, produtos/ofertas e favoritos/histórico, integrando PRs existentes quando seguras e eliminando duplicações.
5. **Meta 5 — Homologação:** E2E por perfil autorizado e não autorizado, mobile e desktop, regressão de consumidor e visual; evidência no mesmo HEAD.
6. **Meta 6 — Revisão:** PRs separadas por meta/risco, com descrição, testes, screenshots/artefatos, dependências e links. Solicitar revisão humana Michele quando a conta correta estiver confirmada. Não fazer merge sem aprovação e autorização.

## Direção visual premium

- Paleta RUBI: azul profundo, preto/grafite, azul-claro luminoso; superfícies neutras e contraste acessível.
- Layout com sidebar clara, cabeçalhos consistentes, títulos e subtítulos curtos, cards de indicadores úteis, tabelas responsivas, filtros e ações agrupadas.
- Estados padronizados: carregando, vazio, erro, sem permissão, salvo, agendado, publicado e expirado.
- Pré-visualização explícita para mobile/tablet/desktop; não publicar automaticamente ao salvar rascunho.
- Sem dados falsos, métricas inventadas, animações contínuas, texto vertical ou elementos sobrepostos.

## Limites de segurança e arquitetura

- Nenhuma escrita/migration em produção sem autorização explícita posterior.
- Não adicionar tabelas/rotas/editor/fila/auditoria duplicados quando já existe fonte canônica.
- Preservar `hub_products ≠ products`; aquisição, catálogo, oferta, redirect e venda confirmada são estados distintos.
- Checkout externo e confirmação do provedor permanecem fora do controle RUBI sem integração oficial comprovada.
- Não atribuir capacidades administrativas por e-mail, metadata editável ou simples presença no frontend.
- Uma PR só fica pronta para revisão quando diff, dependências, testes e checks forem verificáveis no mesmo HEAD.
