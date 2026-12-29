# Copy 2/9 — Sprint Mãe de fechamento dos Pilares 04, 05 e 06

**Objetivo:** concluir a Copy 2/9 com evidências verificáveis, sem duplicar rotas, componentes, migrations, tabelas, RPCs ou fluxos existentes. Esta PR é o índice/orquestrador da sprint; implementação funcional permanece nas PRs filhas.

**Baseline inicial:** `main` em `09e4c6f5a2d10db81f1c5145ba282834fd02cb87` (28/12/2026). Toda PR filha deve ser sincronizada/rebaseada sobre a main vigente antes da rodada final de revisão e executar novamente os gates no HEAD exato.

## Regras de execução

1. Desenvolver várias PRs filhas em sequência ou paralelo quando não houver dependência de arquivos/contratos.
2. Manter PRs filhas em Draft durante desenvolvimento. A revisão da Michele será coordenada por esta Sprint Mãe, com relatório consolidado e links de todas as filhas.
3. A aprovação da Sprint Mãe não substitui a aprovação formal exigida em cada PR pelo GitHub. Cada filha precisa receber os reviews/checks requeridos; nenhuma proteção será contornada.
4. Não integrar código antigo só porque seus checks históricos passaram. Rebase/sincronização, revisão de diff e novos checks no mesmo SHA são obrigatórios.
5. Não iniciar Supabase Local/Branching nem usar banco remoto de teste. Não executar migrations, DDL, DML, grants, policies, alterações de Storage ou qualquer escrita no Supabase conectado/produção. Priorizar testes sem banco; requisitos que dependam de runtime PostgreSQL/RLS/Storage permanecem não comprovados até existir método sem banco ou autorização expressa.
6. Não enfraquecer testes, ocultar falhas, inventar evidências ou usar `continue-on-error` para transformar falha em sucesso.
7. Integrar em ordem de dependência, verificando o SHA da main e os workflows pós-merge após cada merge autorizado.
8. Reaproveitar PRs existentes quando o diff for compatível; fechar/substituir apenas depois de comprovar que não há trabalho exclusivo a perder.

## Escopo e critérios de aceite

### Pilar 04 — Vídeos e Stories
- Feed/listagem e reprodução responsiva em mobile e desktop.
- Stories, validade/expiração e visibilidade correta por status de aprovação.
- Links externos seguros; navegação para produto associado sem simular checkout concluído.
- Upload/submissão e moderação por perfis autorizados; limites de acesso e armazenamento.
- Privacidade, RLS, integridade de proprietário e ausência de conteúdo não aprovado.
- Estados vazios, falhas, acessibilidade, controles de reprodução e ausência de animações/overlaps indevidos.

### Pilar 05 — Produtos e Ofertas
- Separação explícita entre RUBI Store e Achadinhos/fontes externas.
- Contratos corretos de `hub_products` e `products`; não confundir aquisição com venda.
- Cards, busca, detalhes, preço, disponibilidade, cupons e origem sem dados fictícios.
- Alertas de preço idempotentes: criar, duplicar, editar, pausar, retomar, excluir e persistir após reload.
- Pré-checkout e limites Kairos: RUBI registra intenção e retorno; redirecionamento não comprova pagamento.
- Segurança de RPCs, permissões, autenticação e tratamento de concorrência.

### Pilar 06 — Favoritos e Histórico
- Adicionar/remover favoritos e persistência após reload.
- Histórico persistente, ordenação e remoção/ocultação coerentes.
- Isolamento por consumidor, inclusive troca de conta A→B→A e respostas assíncronas atrasadas.
- Eventos e consultas compatíveis com o contrato de dados existente.
- RLS, grants, privacidade, estados vazios/erro e responsividade.

### Integridade transversal
- Nenhuma duplicação de rota, componente, migration, tabela, função ou evento.
- Nenhuma mudança em produção; sem ledger, comissão ou payout novos.
- Preservar o modelo de três portas e a prioridade do consumidor final.
- Identidade visual RUBI: azul, preto/navy, azul-claro, prata e dourado; sem rosa, texto vertical, sobreposição ou loop de animação.

## PRs filhas e inventário inicial

Os itens abaixo são candidatos encontrados no inventário em 28/12/2026. **Nenhum está automaticamente aprovado para merge**; cada diff será classificado como reaproveitar, portar, dividir, supersedido ou fora do escopo.

| PR | Assunto | Estado inicial / ação |
|---|---|---|
| [#512](https://github.com/Lucaseagles/blank-canvas-project/pull/512) | Ciclo E2E de alerta de preço | Baseia-se em branch antiga; portar testes/ajustes úteis para branch filha baseada na main atual; não mergear diretamente. |
| [#516](https://github.com/Lucaseagles/blank-canvas-project/pull/516) | Social Proof respeita opt-out agregado | Draft antigo; auditar contrato, migration, ACL e semântica de eventos; portar somente após confirmar schema atual. |
| [#517](https://github.com/Lucaseagles/blank-canvas-project/pull/517) | Revogar execução anon do RPC de checkout-intent | Draft antigo; confirmar assinatura e grants atuais; replay local e smoke ACL antes de portar. |
| [#511](https://github.com/Lucaseagles/blank-canvas-project/pull/511) | Retomar conversa de suporte após reload | Candidato transversal; confirmar aderência ao escopo e compatibilidade atual; revalidar autenticação/troca de conta. |
| [#518](https://github.com/Lucaseagles/blank-canvas-project/pull/518) | Login existente retorna ao Feed | Draft e branch antiga; avaliar como dependência de jornada, sem misturar se fora dos Pilares 04–06. |
| [#519](https://github.com/Lucaseagles/blank-canvas-project/pull/519) | Identidade da Navbar/descoberta | Draft e branch antiga; avaliar dependência compartilhada e evitar ampliar escopo sem necessidade. |
| [#521](https://github.com/Lucaseagles/blank-canvas-project/pull/521) | Browser QA Pilares 01–03 | QA de outra copy; checks anteriores incluem falha; não integrar na Copy 2 sem justificativa. |
| [#527](https://github.com/Lucaseagles/blank-canvas-project/pull/527) | Reexecução Four Profiles E2E | QA-only; não integrar como funcionalidade. Usar apenas como evidência se SHA/base e escopo forem pertinentes. |
| [#503](https://github.com/Lucaseagles/blank-canvas-project/pull/503) | Sprint anterior de fechamento 100% | Documento/orquestração anterior; consolidar referências úteis sem duplicar plano ou reabrir escopo já concluído. |

## Organização pretendida das filhas

- **F04 — Vídeos/Stories:** lacunas funcionais, moderação, storage/RLS e QA do Pilar 04.
- **F05 — Produtos/Ofertas:** contratos do catálogo, detalhes, alertas e pré-checkout do Pilar 05.
- **F06 — Favoritos/Histórico:** persistência, isolamento entre contas, eventos e UX do Pilar 06.
- **FSEC — Segurança transversal:** somente correções comprovadas de ACL/RLS/privacidade compartilhadas, agrupadas sem duplicar migrations.
- **FQA — Homologação integrada:** testes E2E, mobile/desktop, acessibilidade e relatório de evidências. Não deve copiar código de produto.

As filhas serão criadas/reutilizadas após a auditoria de cada diff e dependências; não criar PR vazia ou duplicada apenas para preencher a lista.

## Gates obrigatórios por PR filha

- Sprint 33 QA.
- Hub V1 Integration QA.
- Four Profiles E2E somente se houver método de execução sem Supabase Local/Branching e sem escrita em banco; caso contrário, marcar como pendente, sem substituir por contrato estático.
- Browser QA público/guest quando a superfície pública ou navegação for alterada.
- Revisão estática dos contratos de RLS/grants/migrations e auditoria read-only do schema; sem execução em banco enquanto a política sem ambiente de teste estiver vigente.
- Revisão de diff e review formal requerido.
- Evidência no mesmo SHA: nome do workflow, run, conclusão e artefatos sanitizados.

## Quadro de conclusão

| Pilar | Estado inicial desta sprint | Evidência para fechar |
|---|---|---|
| 04 — Vídeos/Stories | A verificar | Matriz funcional + E2E + segurança + visual mobile/desktop |
| 05 — Produtos/Ofertas | Parcial / a verificar | Catálogo, detalhes, alertas, pré-checkout e limites Kairos testados |
| 06 — Favoritos/Histórico | Parcial / a verificar | Persistência, privacidade, troca de conta e E2E comprovados |

**Regra de saída da Copy 2/9:** os três pilares devem estar fechados com evidências, PRs integradas na main, workflows pós-merge verdes e pendências explicitamente resolvidas. Só então recomendar iniciar a Copy 3/9. Não atualizar percentuais sem nova auditoria.

## Log de execução

- 28/12/2026 — Sprint Mãe criada a partir da main baseline acima. Inventário inicial das PRs candidatas registrado; nenhuma PR filha foi aprovada ou integrada por presunção.


### Primeira filha criada nesta rodada

- [#546 — Pilar 05: ciclo completo de alertas de preço](https://github.com/Lucaseagles/blank-canvas-project/pull/546) — branch nova baseada diretamente na main baseline; E2E portado seletivamente, sem os commits laterais da antiga #512. Estado: Draft, aguardando workflows no HEAD atualizado. Compare verificado: 5 commits à frente, 0 atrás da main baseline; diff contém apenas 3 arquivos (workflow, E2E e detalhe de produto).

- [#547 — Pilar 05: Social Proof respeita opt-out nos contadores agregados](https://github.com/Lucaseagles/blank-canvas-project/pull/547) — Draft; migration/RPC server-only + teste de contrato + smoke SQL transacional; aguardando gates no HEAD.

- [#548 — Pilar 05: restringir RPC de intenção de checkout a authenticated](https://github.com/Lucaseagles/blank-canvas-project/pull/548) — Draft; migration transacional e assertions para anon/authenticated/service_role; gates disparados no HEAD atualizado.

## Auditoria inicial da main para Pilares 04 e 06 (28/12/2026)

### Pilar 04 — Vídeos e Stories
- Implementado no código atual: feed nativo + bridge externo em /videos; consulta pública filtra status published e agenda; mídia em Storage usa URL assinada temporária; produto associado é filtrado por catálogo/origem e elegibilidade; Story público exige aprovação, direitos confirmados, produto/fornecedor ativo e checkout oficial elegível.
- Contratos: src/lib/video.functions.ts, src/routes/videos.tsx, src/components/store/RubiProductStories.tsx e src/lib/rubi-product-stories.functions.ts.
- Testes existentes: rubi-story-offer-journey.test.mjs, rubi-story-mobile-emulation.test.mjs e rubi-local-story-offer.e2e.spec.mjs; cobrem bloqueios de publicação, aprovação, navegação para o mesmo produto e mobile/desktop.
- Pendência: workflow rubi-story-staging-e2e.yml é manual e exige confirmação explícita de staging descartável. Não foi disparado nem se presumiu autorização. Falta execução autorizada e QA visual/manual. Estado: [~] implementação presente, validação integrada pendente.

### Pilar 06 — Favoritos e Histórico
- Implementado: favoritos Marketplace e RUBI Store persistem por usuário; remoção verifica a linha excluída; histórico filtra por usuário, suporta eventos de produto/vídeo, remoção persistente e deep-link para retomar vídeo; caches são particionados por identidade e leituras atrasadas revalidam a sessão.
- Contratos: src/lib/engagement.functions.ts, src/routes/favorites.tsx, src/routes/history.tsx e src/components/product/ContinueBrowsing.tsx.
- Testes: rubi-consumer-history-event-contract.test.mjs cobre isolamento, remoção, catálogo legado, favoritos HUB, histórico e deep-link. E2E autenticado existente cobre favorito persistente após reload, remoção pela lista/detalhe e remoção de histórico persistida após reload.
- Pendência: reexecutar Four Profiles E2E no HEAD atual e inspecionar artefato sanitizado; QA visual mobile/desktop ainda pendente. Estado: [~] implementação e contratos presentes, homologação desta sprint pendente.

**Importante:** leitura estática de código/testes em main não equivale à execução nesta sprint. Pilares 04 e 06 não foram declarados concluídos.

### Atualização da homologação local integrada
- A configuração `rubi-local-playwright.config.mjs` inclui `rubi-local-story-offer.e2e.spec.mjs` junto do E2E autenticado. Portanto, a homologação local Four Profiles cobre também os cenários Story; o workflow de staging separado é uma validação adicional, não deve ser confundido com o gate local.
- Na execução #547 (run `52329846217`), as etapas de fixture Story, integridade de vídeo, opt-out Social Proof, isolamento de favoritos entre perfis e boundary de grants já concluíram com sucesso. A etapa Playwright autenticada mobile/desktop ainda estava em execução no último polling; nenhuma conclusão E2E foi presumida.
- Isso reduz a pendência do Pilar 04: aguardar o E2E local terminar e inspecionar artefato. O QA visual/manual continua pendente.

### Resultado concluído — PR filha #547
- HEAD `c126cc42fd2216b8025ecac0b1c7fcdb63e234e` permaneceu baseado na main baseline (5 commits à frente, 0 atrás).
- Sprint 33 QA: success; Hub V1 integration QA: success; Production Schema Snapshot Audit: success.
- Four Profiles E2E run `52329846217`: **22 passed**, com etapa de enforcement de evidência concluída; 0 falhas, 0 skipped e 0 flaky (o workflow rejeita qualquer valor diferente de zero).
- O run executou Supabase local descartável; smoke Social Proof/opt-out, isolamento de favoritos, grants e fixtures Story passaram; banco local foi encerrado e evidência sanitizada publicada.
- Estado: **tecnicamente validada no HEAD exato**, continua Draft para a rodada consolidada de Michele junto às demais filhas. Não houve migration em produção.

## Conexão entre logins e pré-checkouts — requisito transversal obrigatório

A Copy 2 não pode ser considerada concluída apenas com as telas isoladas de consumidor/parceiro. A integração precisa preservar os três domínios: Consumidor (`/comprar`), Parceiro (`Monetizar`) e Shadow Master/Admin (governança e oferta própria), cada um com sessão/permissão adequada e capacidades conectadas por contratos server-side.

### O que já existe e deve ser reutilizado
- PRs #446/#447 e contratos de S382/S383: contexto de parceiro sobrevive ao fluxo de autenticação; aquisição first-touch é vinculada após autenticação verificada; retorno do pré-checkout do consumidor preserva caminho interno e contexto permitido. Não criar login paralelo, nem duplicar aquisição.
- `hub_partner_customer_acquisitions`: vínculo first-touch imutável com janela de 90 dias; não é pedido, venda, pagamento ou comissão.
- `rubi-precheckout.functions.ts`: um ponto de decisão de prontidão. Sem `partnerCode`, usa o destino HUB direto configurado/aprovado pelo Owner/Admin. Com `partnerCode`, valida link ativo, parceiro aprovado e grant ativo; atualmente fecha o checkout do parceiro até existir URL oficial e mecanismo de atribuição verificável do provedor. Não pode cair silenciosamente no link direto do Admin, pois isso perderia a atribuição.
- `RubiPreCheckout.tsx` e os eventos de jornada observam visualização, tentativa e retorno; nenhum deles prova pagamento.
- `hub_partner_confirmed_sales` e reconciliação auditada continuam a fonte existente para vendas de parceiro confirmadas; não criar ledger paralelo.

### Lacunas que impedem declarar a conexão completa
1. O checkout HUB direto do Owner/Admin está configurado como caminho sem contexto de parceiro; a validação automatizada de produto/preço/destino existe, mas precisamos provar o caminho ponta a ponta no E2E com o perfil Shadow Master.
2. O pré-checkout específico de parceiro valida elegibilidade e registra visualização, mas o redirecionamento externo está deliberadamente bloqueado até haver link oficial do provedor e regra de atribuição demonstrável. Não inventar URL, API ou webhook.
3. A rodada de E2E deve provar a cadeia Parceiro aprovado → link/grant → consumidor (cadastro/login/confirmação de e-mail quando aplicável) → retorno ao mesmo produto com origem preservada → pré-checkout correspondente; também provar que consumidor não recebe permissões de parceiro e que Admin pode publicar/configurar o destino direto.
4. Atribuição first-touch, conflitos entre parceiros, grants e elegibilidade de produto para comissão futura exigem precedência comercial aprovada. Aquisição não cria comissão automaticamente.
5. Prova real do round-trip do provedor e configuração de Google/email continuam dependências externas; os testes locais sintéticos não substituem essas provas.

### Nova PR filha
- [#549 — Cross-login / limites de pré-checkout](https://github.com/Lucaseagles/blank-canvas-project/pull/549) — teste de contrato para preservar o caminho direto Admin e bloquear fallback indevido de link parceiro. Não altera runtime.

### Auditoria de cobertura existente — fluxo transversal
- O E2E local já possui um cenário real de cadastro de consumidor por convite: lê `RUBI_QA_PARTNER_REFERRAL_CODE`, registra conta nova, captura e-mail no Mailpit, confirma o endereço e verifica a linha first-touch em `hub_partner_customer_acquisitions` vinculada ao referral link. Isso é prova de cadastro/atribuição, não de checkout ou venda.
- O E2E também cobre cadastro de consumidor sem convite, onboarding, retorno ao Feed e segundo login; cobre os quatro perfis em mobile/desktop; cobre Master criando/publicando produto HUB e consumidor encontrando a oferta; e cobre Story aprovado levando ao produto e ao limite de checkout HTTPS permitido.
- O cenário de catálogo valida favorito/histórico, remoção, reload e isolamento de cache A→B→A; o E2E de alertas (#546) cobre ciclo completo de alertas. Não duplicar esses cenários.
- **Lacuna específica remanescente:** ainda não foi encontrada prova E2E única que comece em um link de parceiro para um produto HUB, passe por autenticação/cadastro e retorne ao mesmo produto preservando `partnerCode`, e então confirme que o pré-checkout do parceiro permanece fail-closed sem cair no destino direto Admin. O teste de contrato #549 protege a decisão de prontidão, mas não substitui essa jornada de navegador.
- **Lacuna Admin:** há CRUD/publicação de produto HUB e prova de checkout externo autorizado no cenário Story, mas falta evidência explícita de teste isolado que invoque o caminho `getRubiCheckoutReadiness` sem `partnerCode` com destino direto Owner/Admin e, em contraste, com `partnerCode` não elegível/bloqueado. Não presumir que o CRUD, sozinho, prova o destino correto.
- **Limite externo:** o checkout do parceiro permanece corretamente bloqueado até existir link oficial do provedor e mecanismo verificável de atribuição. Não criar URL fictícia nem simular callback de pagamento.

**Critério de aceite adicional da Copy 2:** não declarar 100% enquanto o caminho Admin e a continuidade Parceiro→Consumidor não tiverem E2E same-HEAD com perfis isolados, e enquanto a limitação do checkout parceiro não estiver explicitamente classificada como bloqueio externo ou resolvida com evidência oficial.

## Atualização de gates same-HEAD — 28/12/2026

- **#546 — ciclo de alertas:** Sprint 33 e Hub V1 success; Four Profiles E2E success no HEAD `4bbe4e49ee7f60958ae7eedfeeef9d99acf6f59e`; relatório Playwright: **23 passed**, zero unexpected/skipped/flaky. Cobriu os quatro perfis em mobile/desktop, confirmação de e-mail/onboarding/segundo login, CRUD de catálogo, Story→oferta e ciclo completo de alerta de preço. Artefato E2E sanitizado disponível.
- **#548 — ACL pré-checkout:** Production Schema Snapshot Audit, Sprint 33 e Hub V1 success; Four Profiles E2E success no HEAD `68f80e6ef727e237a7cdcab3b153be252c38c0d0`; relatório Playwright: **22 passed**, zero unexpected/skipped/flaky. Artefato sanitizado disponível. Migration continua apenas na PR; nenhum deploy de produção.
- **#547 — Social Proof/opt-out:** todos os quatro gates verdes no HEAD `c126cc42fd2216b8025ecac0b1c7fcdb63e234e0`; Four Profiles E2E 22 passed, zero falhas/skips/flaky; smoke local de privacidade/grants e fixture Story concluído.
- **#549 — teste da fronteira cross-login:** Sprint 33, Hub V1 e Four Profiles E2E ainda em execução no último polling. Não classificar como verde até conclusão.

Estes resultados validam as respectivas PRs nos HEADs listados; não equivalem à aprovação da Michele nem a merge. O teste cross-login #549 protege o comportamento atual; ainda falta E2E específico que prove o fluxo parceiro→consumidor e o checkout direto Admin no mesmo pacote de homologação.


## Retificação de evidências e lacunas — 28/12/2026 (auditoria final desta rodada)

### #549 — resultado real do Four Profiles E2E
- HEAD: `6f0051845d5209010d0fb1415dc6969ffb0dfcbe`.
- Run Four Profiles E2E `52331718088`: **success**. A inspeção do job `authenticated-local` confirmou sucesso também em inicialização do Supabase local descartável, migrations locais, seed de Master/consumidor/lojista/parceiro, smokes de Story/Video Commerce, aquisição first-touch, privacidade Social Proof, favoritos/histórico, execução Playwright, enforcement do relatório, upload sanitizado e encerramento do banco.
- Sprint 33 QA `52331718074`: success. Hub V1 Integration QA `52331718093`: success.
- Isso comprova os cenários selecionados pelo workflow e o teste estático de fronteira adicionado em #549. **Não comprova** a jornada de navegador parceiro→produto→cadastro/confirmação→retorno ao mesmo produto com `partnerCode`, porque o teste de convite existente não está incluído na expressão `--grep` do workflow atual e o fixture `seed-profiles` não cria referral link nem product grant. Não declarar essa jornada E2E concluída.
- A PR #549 permanece test-only; protege por contrato a separação entre caminho direto e contexto de parceiro, sem alterar runtime. O teste atual é útil, mas não substitui o cenário integrado que ainda falta.

### Situação consolidada das filhas no HEAD auditado
| PR | HEAD | Gates observados | Resultado / limite |
|---|---|---|---|
| [#546](https://github.com/Lucaseagles/blank-canvas-project/pull/546) | `4bbe4e49ee7f60958ae7eedfeeef9d99acf6f59e` | Sprint 33, Hub V1, Four Profiles | Verdes; Playwright 23 passed, zero falhas/skips/flaky. |
| [#547](https://github.com/Lucaseagles/blank-canvas-project/pull/547) | `c126cc42fd2216b8025ecac0b1c7fcdb63e234e0` | Production Schema Snapshot Audit, Sprint 33, Hub V1, Four Profiles | Verdes; Playwright 22 passed, zero falhas/skips/flaky; smoke SQL valida exclusão de opt-out/anônimo e grants. A leitura do contador usa eventos `PRODUCT_VIEW`/`ADD_FAVORITE` com `product_id`; confirmar compatibilidade dos emissores para ofertas HUB e nomenclatura real antes de ampliar a promessa de cobertura. |
| [#548](https://github.com/Lucaseagles/blank-canvas-project/pull/548) | `68f80e6ef727e237a7cdcab3b153be252c38c0d0` | Production Schema Snapshot Audit, Sprint 33, Hub V1, Four Profiles | Verdes; Playwright 22 passed, zero falhas/skips/flaky. Migration revoga PUBLIC/anon e concede authenticated; replay somente local. |
| [#549](https://github.com/Lucaseagles/blank-canvas-project/pull/549) | `6f0051845d5209010d0fb1415dc6969ffb0dfcbe` | Sprint 33, Hub V1, Four Profiles | Verdes; prova de contrato, não E2E integrado parceiro→consumidor. |

### Pendências que continuam impedindo “pronto para Michele”
1. Construir fixture descartável completo de parceiro aprovado + referral link ativo + grant para o produto HUB e variável de referral code; só então habilitar o teste de navegador de parceiro→autenticação/confirmação→mesmo produto, preservando contexto, e assertar fail-closed sem fallback Admin.
2. Adicionar prova explícita do caminho direto Owner/Shadow Master sem `partnerCode` usando destino configurado, em contraste com caminho parceiro elegível porém bloqueado por falta de integração oficial de provedor.
3. Auditar emissores reais de eventos de produto/offer para confirmar que contadores Social Proof agregam apenas os eventos e identificadores que o consumidor realmente emite; não contar visualização de checkout como venda nem alterar nomes globais de eventos.
4. Executar homologação visual/manual mobile e desktop e revisão de acessibilidade para Pilares 04–06. Os gates automatizados não substituem essa inspeção.
5. Executar o workflow de staging de Story apenas se houver autorização explícita e ambiente descartável disponível; a execução local já cobre os testes de Story integrados, mas não é round-trip de staging/provedor.
6. Revalidar todos os gates no HEAD final depois de qualquer correção/fixture e atualizar esta matriz; aprovação formal da Michele ainda não ocorreu.

### Decisão de estado
A #549 já tem três workflows verdes no HEAD listado, corrigindo o registro anterior que dizia “em execução”. A Copy 2/9, porém, permanece **aberta**: há pendências de jornada transversal e QA visual/manual; nenhuma destas PRs foi aprovada/mergeada por esta atualização. Nenhum write/migration foi executado em produção.

## Auditoria read-only do Supabase conectado — 28/12/2026 (após retomada da Copy 2)

**Escopo da consulta:** leitura somente; nenhuma migration, DDL, DML ou alteração de configuração foi aplicada ao banco conectado.

### Drift de migrations e contratos de runtime

- A lista de migrations do Supabase conectado termina em 20261118001747 (rubi_profile_privilege_hardening_sprint234). O repositório main já contém migrations posteriores, incluindo 20261215110000_rubi_consumer_purchase_declaration_rpc.sql, 20261221131500_rubi_hub_favorites_support.sql, 20261221140000_rubi_consumer_saved_videos.sql, 20261226123000_rubi_social_proof_aggregate_optout.sql e 20261226130000_rubi_checkout_intent_anon_execute_revoke.sql.
- A tabela conectada public.favorites ainda possui apenas id,user_id,product_id,created_at; a coluna hub_product_id não existe nesse ambiente. O código atual possui fallback que mantém favoritos Marketplace, mas não comprova persistência de favoritos de hub_products nesse banco.
- public.rubi_saved_videos não existe no banco consultado, embora a rota /videos e SavedVideosSection já a utilizem. A biblioteca de vídeos salvos não está operacionalmente comprovada nesse ambiente até a migration existente ser aplicada em implantação autorizada.
- A RPC rubi_record_checkout_intent(uuid,text) e a nova RPC rubi_get_aggregated_social_proof_counts(uuid,timestamptz) não foram encontradas no catálogo consultado. As migrations/PRs correspondentes não equivalem a implantação.
- videos, video_products, favorites, browsing_history, hidden_from_recently_viewed, price_alerts, hub_products e rubi_product_stories estão presentes com RLS habilitado. Foram lidas as policies existentes; não houve alteração.
- O snapshot atual de policies apresenta políticas públicas de SELECT em videos para status published e também active, além de duas policies Owner de gestão. É necessária reconciliação do contrato de status com a consulta pública getVideos (que filtra published) antes de considerar a segurança/visibilidade do Pilar 04 aprovada.
- O Supabase Security Advisor também sinalizou public.rubi_product_stories entre tabelas com RLS habilitado e sem policy direta. O acesso de leitura/publicação é feito por server functions com supabaseAdmin; a revisão deve confirmar que todas as rotas expostas passam por essas funções e que não existe acesso direto indevido. Não criar policy ampla apenas para eliminar o aviso.
- O snapshot de grants/RPCs mostrou que as novas funções das PRs #547/#548 ainda não estão implantadas no banco conectado. O Schema Snapshot Audit verde em PR é uma validação do workflow, não um atestado de implantação das migrations no ambiente conectado.

### Classificação atualizada dos itens afetados

| Requisito | Estado | Evidência / pendência |
|---|---|---|
| 4.1–4.4 feed de vídeos, reprodução e associação com produtos | 🔵 Implementação principal na main; catálogo cruzado incompleto no Supabase conectado | /videos, video.functions.ts, VideoPlayback, feed nativo + bridge; video_products ainda não possui source_kind/hub_product_id no banco conectado; HUB Store association cai no fallback Marketplace. |
| 4.5–4.7 Stories, aprovação e administração | 🔵 Core Owner/Creator Studio na main; expiração e ambiente conectado pendentes | rubi_product_stories e Creator Studio existem; expires_at não existe na main/base auditada (corrigido em #551); rubi_partner_creator_submissions ausente no Supabase conectado; staging manual pendente. |
| 4.x biblioteca de vídeos salvos | 🔵 Código + migration na main; não implantado no Supabase consultado | rubi_saved_videos ausente no banco conectado. |
| 5.1–5.7 catálogo, Store/Achadinhos e ProductCard | 🔵 Estruturas e contratos na main; homologação cruzada e visual pendentes | products e hub_products permanecem separados; revisão de preços/origem e catálogo em todas as superfícies; video_products multicatalog ainda não implantado no Supabase conectado. |
| 5.8 RPC de intenção de checkout | 🔵 Migration existente na main; função ausente no banco consultado | Depende da implantação controlada da migration de 15/12 e ACL da #548; não declarar compra/pagamento. |
| 5.x Social Proof agregado com opt-out | 🔵 #547 aberta; RPC ausente no banco consultado | Requer revisão do contrato de eventos e implantação controlada. |
| 6.1 favoritos Marketplace | 🟢 Código/tabela/RLS presentes; validar comportamento final por conta | favorites.product_id com isolamento por user_id. |
| 6.1 favoritos RUBI Store (hub_products) | 🔵 Código + migration na main; não implantado no Supabase consultado | favorites.hub_product_id ausente no banco conectado. |
| 6.3–6.6 histórico, isolamento e privacidade | 🟢 Persistência e isolamento presentes na main e no Supabase conectado; homologação visual final pendente | browsing_history, hidden_from_recently_viewed, analytics_events; E2E autenticado inclui histórico e troca de perfil; manter QA visual/manual. |

### Evidência automatizada e limites

- No HEAD da #549, os runs 52331718074 (Sprint 33), 52331718093 (Hub V1) e 52331718088 (Four Profiles E2E) terminaram com sucesso. Os jobs principais foram concluídos; isso não substitui a prova de jornada completa de parceiro → autenticação/confirmação de e-mail → retorno ao mesmo produto com partnerCode.
- A fixture determinística já existe: o workflow executa scripts/rubi-local-partner-acquisition-smoke.sh, que cria acordo, grant e link de indicação no Supabase local e exporta RUBI_QA_PARTNER_REFERRAL_CODE. O E2E de confirmação de e-mail também já existe em scripts/rubi-local-authenticated.e2e.spec.mjs, mas estava fora do --grep da etapa Playwright. A branch #549 foi atualizada para incluí-lo; a execução no novo HEAD ainda precisa ser confirmada. Mesmo com esse teste, o retorno pós-login ao mesmo produto (returnTo com productId e partnerCode preservados até a página de produto) permanece uma verificação separada.
- QA visual/manual mobile e desktop continua pendente; nenhum preview visual foi aprovado nesta auditoria.
- Nenhuma migration foi aplicada ao Supabase conectado. Não declarar os requisitos afetados como verdes no ambiente até que a implantação autorizada seja feita e validada.

**Decisão:** preservar as migrations existentes no repositório; não criar tabelas/colunas/RPCs paralelas. A diferença de schema deve ser resolvida por uma janela de implantação controlada, após aprovação/revisão das PRs e replay local completo. Copy 2 permanece aberta.


### Nova filha aberta — #550 Pilar 04: sessão de vídeos salvos

- PR #550: https://github.com/Lucaseagles/blank-canvas-project/pull/550
- Branch: fix/copy2-video-feed-auth-session-20261228
- HEAD auditado nesta atualização: a24d111d704b31bd3074a576df40af919d331808.
- Corrige estado de vídeos salvos obsoleto quando a sessão muda sem desmontar a rota /videos; limpa o estado anterior e descarta respostas atrasadas por geração.
- Também remove o acento rosa do rótulo da biblioteca de vídeos salvos, substituindo-o pela cor primária RUBI, e remove o pulso animado contínuo do botão de play pausado.
- Testes de contrato adicionados para troca de conta, stale reads, escopo por user_id, ausência de cor rosa e ausência de pulse contínuo.
- Estado: Draft, sem review formal. Workflows no HEAD a24d111... foram disparados; aguardar resultados. A migration rubi_saved_videos permanece a existente na main; a tabela segue ausente no Supabase conectado e não foi aplicada.

**Observação de release:** #550 corrige isolamento do estado de sessão no frontend; não resolve o schema drift de rubi_saved_videos. O recurso só pode ser homologado integralmente no ambiente conectado após implantação controlada da migration já existente e teste real de salvar/remover/recarregar.


### Complemento da inspeção read-only — mídia, Creator Studio e schema Stories

- public.video_products no Supabase conectado contém apenas id, video_id, product_id, position e created_at. Não contém source_kind nem hub_product_id. O código de main tem fallback explícito para o catálogo legado; associação de vídeo a hub_products não está disponível nesse ambiente até aplicar as migrations 20261217193000 e 20261217194500.
- public.rubi_partner_creator_submissions não está presente no Supabase conectado; a migration existente 20261126130000_rubi_partner_creator_submissions.sql está no repositório. O Creator Studio e a fila Owner existem no código, mas o envio/moderação não pode ser considerado operacional nesse banco antes da implantação controlada.
- storage.buckets não contém o bucket videos. A função Owner createVideoUploadUrl cria o bucket privado com limite 50 MB e MIME MP4/WebM quando o Owner inicia upload; a função de upload de parceiro deliberadamente não cria nem altera configuração do bucket e falha de forma segura se ele ainda não estiver provisionado. Nenhum bucket foi criado nesta auditoria.
- A policy de storage.objects para bucket videos é Owner-only e exige pasta owner/{userId}; não há leitura pública direta. O acesso publicado usa signed URL temporária no servidor.
- public.rubi_product_stories não possui expires_at. O helper de elegibilidade e os endpoints públicos não filtravam expiração. A PR #551 passa a adicionar expiração opcional e auditada sem apagar ou recriar Stories existentes; NULL mantém o comportamento evergreen até decisão explícita do Owner.
- O Creator Studio permite upload MP4/WebM e links HTTPS em plataformas permitidas, envia submissões para status pending e não publica automaticamente; a aprovação Owner cria draft. A migration e tabela de submissões ainda não estão no Supabase conectado.
- O bucket videos ausente é uma configuração/runtime pendente, não evidência de que a feature de upload não exista no código. A distinção foi preservada na classificação.

### Nova filha aberta — #551 expiração auditada de Stories

- PR #551: https://github.com/Lucaseagles/blank-canvas-project/pull/551
- Branch: feat/copy2-story-expiry-control-20261228
- HEAD inicial da PR: f220003792be4a182dff78ee800ff1c4959e993e (atualizar após novos commits).
- Migration 20261228170000_rubi_product_story_expiry.sql adiciona expires_at nullable à tabela existente; cria RPC Owner-only revision-checked com auditoria atômica; não cria tabela paralela.
- Editor Owner atual recebe campo datetime-local opcional. Os endpoints públicos do produto e Storefront excluem automaticamente Stories expirados.
- Estado: Draft, sem review formal; workflows aguardando confirmação. Migration não aplicada no Supabase conectado.

**Conclusão provisória de auditoria:** os três pilares continuam abertos. O principal bloqueio não é falta de componentes, mas diferença entre o schema do repositório/main e o Supabase conectado, além de homologação visual/manual ainda pendente. Não iniciar Copy 03.


### Snapshot de conteúdo real no Supabase conectado — 28/12/2026

Consulta somente de contagens; nenhum registro foi lido individualmente, criado ou alterado.

| Estrutura | Linhas | Leitura para a Copy 2 |
|---|---:|---|
| videos | 0 | Nenhum vídeo real publicado no banco conectado. |
| video_products | 0 | Nenhuma associação de vídeo-produto disponível. |
| bridge_videos | 0 | Nenhum vídeo externo cadastrado na ponte. |
| rubi_product_stories | 0 | Nenhum Story de produto publicado. |
| hub_products | 0 | Vitrine RUBI Store sem produtos no ambiente conectado. |
| products | 4 | 1 active, 1 published e 2 draft; todos os 4 têm imagens e link externo. |
| favorites | 3 | Existem registros; a auditoria não leu identidades ou conteúdo dos registros. |
| browsing_history | 0 | A tabela legada está vazia; a jornada atual também usa analytics_events/recently_shown. |
| recently_shown | 480 | Existem registros nessa estrutura; não foram inspecionados dados pessoais. |

- A tabela rubi_partner_creator_submissions não existe no banco consultado; a query de contagem falhou explicitamente com relation does not exist. A migration 20261126130000 existe na main, mas não foi aplicada.
- Como videos, bridge_videos e rubi_product_stories estão vazios, a experiência de vídeo no ambiente conectado depende do estado vazio/estante demonstrativa identificada; não há conteúdo real para validar reprodução de ponta a ponta nesse ambiente.
- Como hub_products está vazio, não há produto RUBI Store real para validar detalhes, preço, fornecedor, checkout e cross-sell no ambiente conectado. O código e o workflow local validam a arquitetura com fixture descartável; isso não substitui conteúdo real.
- Achadinhos possui base real limitada: 1 produto Marketplace active e 1 published com imagem e link externo. A existência de link não prova integração automática com Shopee/TikTok/Instagram/Kwai/SHEIN/Mercado Livre; o código distingue embed oficial e link-out.
- Não inserir vídeos, Stories, produtos, avaliações, vendas, preços ou cupons fictícios para preencher essas lacunas.

### Atualização de evidências das filhas

- #549: HEAD 7adfc1d... executou Four Profiles E2E com sucesso. O log confirmou o teste “email confirmation preserves partner_ref and installs first-touch acquisition” aprovado, dentro do run 52337035425; o conjunto terminou com 23 testes aprovados e zero inesperados/skipped/flaky. No HEAD ab0bd85d..., o E2E ampliado também passou pelo onboarding e retornou ao mesmo /hub-product/{productId}; partner_ref/returnTo foram preservados. Run 52339425056 concluído com sucesso.
- #550: HEAD 42e53af... tem Sprint 33 QA, Hub V1 QA e Browser QA verdes; Four Profiles E2E run 52337576102 concluiu sucesso. O log mostra 22 testes aprovados em mobile/desktop, incluindo quatro perfis, catálogo CRUD, jornada de Story e privacidade do histórico. Os testes novos de isolamento da sessão de vídeos salvos também estão no HEAD validado pelo Sprint 33; nenhuma migration de produção foi aplicada.
- #551: o primeiro Hub V1 QA falhou apenas por uma asserção de teste sensível a maiúsculas/minúsculas na palavra FOR UPDATE; a asserção foi corrigida para case-insensitive. O código também evita atributo datetime-local dependente do relógio do servidor na hidratação. Novos workflows no HEAD mais recente ainda precisam terminar; não considerar aprovada.

**Classificação de conteúdo/ambiente:** funcionalidades de vídeo, Stories e RUBI Store com código na main, mas sem conteúdo real ou schema necessário no Supabase conectado permanecem AZUIS para homologação operacional. A presença do código não muda esse estado.


### Atualização das novas filhas — 28/12/2026

- #549 — Cross-login: Sprint 33 e Hub V1 verdes no HEAD ab0bd85d...; Four Profiles E2E 52339425056 verde. O teste de confirmação de e-mail validou first-touch acquisition, onboarding do consumidor e retorno ao mesmo /hub-product/{productId}. A PR segue Draft e sem aprovação formal.
- #550 — Vídeos salvos: no HEAD 97c3bb66..., Sprint 33 verde, Hub V1 verde e Browser QA verde; Four Profiles E2E 52340993213 ainda em execução. A implementação também passou a preservar o estado de erro da biblioteca quando rubi_saved_videos não existe, proteger remoção contra troca de conta e remover shimmer/pulse contínuo. Não está liberada para review até E2E terminar.
- #551 — Expiração Stories: HEAD 4ca61510... com Sprint 33, Hub V1, Production Schema Snapshot Audit e Four Profiles E2E todos verdes. A migration é local à PR; Supabase conectado permanece sem alterações. Draft e sem revisão formal.
- #552 — Autoria dos vídeos: HEAD 8f18fec4... com Sprint 33, Hub V1, Browser QA e Four Profiles E2E todos verdes. Usa o vínculo aprovado submission→video e expõe apenas display_name público. Draft e sem revisão formal.
- #553 — Histórico: HEAD 350a66c7... com Sprint 33, Hub V1 e Browser QA verdes; Four Profiles E2E 52340229469 ainda em execução. Corrigida falha de transformação causada por newline literal durante edição; build passou no HEAD atual. Draft e sem revisão formal.
- #554 — Favoritos: HEAD 4634e158... em validação. A PR foi ampliada para proteger favoritos Marketplace e RUBI Store com expectedUserId validado no servidor, estado atualizado em mudanças de conta, invalidação do cache e fallback explícito quando hub_product_id ainda não existe. Workflows ainda em execução. Draft e sem revisão formal.

**Importante:** os HEADs de PRs são independentes e cada status vale somente para o SHA informado. Não somar checks verdes de commits diferentes para declarar um único HEAD aprovado. Nenhuma dessas PRs foi integrada à main.


### Novas filhas em validação

- #554 — Favoritos cross-account: HEAD 464742ad... corrige o estado de favoritos HUB/Marketplace e exige expectedUserId validado no servidor, evitando que uma ação iniciada por uma conta altere a conta seguinte. Também limpa caches por usuário e invalida a lista ao alternar favorito na página do produto. A primeira rodada falhou em duas asserções estáticas por ausência de invalidateQueries no detalhe HUB; correção aplicada em 464742ad. Workflows desse HEAD estão em execução; não aprovar até terminar.
- #555 — Story viewer: HEAD e393f709... adiciona viewer acessível de Stories com navegação anterior/próximo, progress bar, player vertical sem loop, CTA para o produto atual e evento persistido no histórico/Continue Browsing. Fixture local passa a criar dois Stories para o mesmo produto; E2E mobile/desktop agora navega entre ambos e segue para o pré-checkout autorizado sem pagamento. Workflows desse HEAD estão em execução; o HEAD anterior falhou somente porque um teste antigo ainda esperava aspect-video depois da mudança para cards verticais 9:12; assertion atualizada para o layout real.

**Pendência funcional explícita:** a tabela de Stories continua vinculada apenas a hub_products. O viewer desta PR cobre Stories da RUBI Store. Não foi criada associação de Stories para produtos Marketplace/Achadinhos; os vídeos conseguem associar-se ao catálogo cruzado por video_products após a migration existente, mas isso não equivale a Stories de Achadinhos. Manter esse requisito como NÃO CONCLUÍDO até decisão/implementação específica, sem usar um produto HUB fictício para contornar a FK.


### Reconciliação read-only do histórico de migrations — Supabase conectado

Consulta somente leitura em supabase_migrations.schema_migrations: **219 migrations aplicadas; última versão 20261118001747**. Não houve DDL, DML, alteração de bucket, grants ou policy no projeto conectado.

Objetos usados pela Copy 2 que estão no repositório/main, mas ainda não aparecem no schema conectado:

| Recurso | Migration/objeto no repositório | Estado conectado |
|---|---|---|
| Favoritos HUB | 20261221131500_rubi_hub_favorites_support.sql | coluna favorites.hub_product_id ausente |
| Vídeos salvos | 20261221140000_rubi_consumer_saved_videos.sql | tabela rubi_saved_videos ausente |
| Vídeo ↔ HUB/Marketplace | migrations 20261217193000 e 20261217194500 | video_products.source_kind e hub_product_id ausentes |
| Creator Studio | 20261126130000_rubi_partner_creator_submissions.sql | tabela rubi_partner_creator_submissions ausente |
| Stories com expiração | nova migration da PR #551 | expires_at ausente; PR ainda não integrada |

**Ação segura necessária:** reconciliar a fila completa de migrations posteriores a 20261118001747 com o snapshot real, dependências, grants e policies antes de qualquer implantação. Não executar db push ou aplicar todas as migrations em lote. A auditoria atual não autorizou escrita em produção.

**Impacto operacional:** as rotas/código estão na main, mas Favoritos HUB, Vídeos salvos, vínculo de vídeos ao catálogo cruzado e submissões de parceiros não funcionam no Supabase conectado enquanto seus objetos estiverem ausentes. As novas PRs acrescentam fallbacks explícitos, mas isso não substitui a implantação segura das migrations.


### Auditoria de dados de histórico — 28/12/2026

- public.analytics_events possui 1.933 registros no total.
- Tipos mais frequentes: POPUP_TIMING_TRIGGER 1.119; SESSION_START 396; banner_view 266; recommendation_view 146; favorite 3; RUBI_CONVERSION_GUIDE_OPEN 2; recommendation_click 1.
- Não há registros nos tipos que a página de Histórico usa para produto/vídeo/Story: PRODUCT_VIEW, RUBI_STORE_PRODUCT_VIEW, VIDEO_START, VIDEO_PROGRESS, VIDEO_COMPLETE, RUBI_STORY_VIEWED e OUTBOUND_CLICK.
- Portanto, o código de histórico está presente e os testes locais cobrem a jornada, mas o banco conectado não contém evidência de visitas reais a produtos, vídeos ou Stories para exibir. recommendation_view não foi contado como visualização de produto porque é impressão de recomendação, não abertura confirmada.


### Atualização de auditoria — HEADs reais e divergência do histórico Supabase

**Snapshot verificado em 28/12/2026 (sem alterações em produção):**
- MAIN: `09e4c6f5a2d10db81f1c5145ba282834fd02cb87`.
- PRs filhas #546–#555 continuam abertas/Draft; nenhuma recebeu review formal da Michele e nenhuma foi integrada.
- Gates observados nos HEADs consultados: #546, #548, #549, #550, #551, #552, #554 e #555 passaram nos workflows apresentados; #547 concluiu também o Four Profiles E2E com sucesso. #553 recebeu atualização para incluir o evento `RUBI_STORY_VIEWED`; seu HEAD `b72ad1ad` ainda aguarda novos workflows e não pode ser considerado validado.
- HEADs atuais: #547 `d89c7aa1`; #550 `97c3bb66`; #551 `4ca61510`; #552 `8f18fec4`; #553 `b72ad1ad`; #554 `3367e9f8`; #555 `ab8cf022`. (As PRs #546, #548 e #549 mantêm os HEADs documentados acima.)

**Supabase — auditoria read-only ampliada:**
- O repositório MAIN contém 307 arquivos de migration; o ledger remoto contém 219 versões.
- A comparação literal dos identificadores encontrou somente 34 versões coincidentes, 273 arquivos do repositório sem versão correspondente no ledger remoto e 185 versões remotas sem arquivo com o mesmo identificador na MAIN. Isso é divergência de histórico/identidade de migrations, não prova de que cada arquivo esteja simplesmente “pendente”. É proibido tentar corrigir com `db push`, reset ou aplicação em lote.
- O banco conectado tem `rubi_product_stories`, `rubi_movements`, `hub_products`, `products`, `favorites`, `video_products` e `analytics_events`. Não tem `rubi_saved_videos` nem `rubi_partner_creator_submissions`.
- Colunas ausentes confirmadas: `favorites.hub_product_id`, `video_products.source_kind`, `video_products.hub_product_id` e `rubi_product_stories.expires_at`. A existência de tabelas-base não prova que as extensões da MAIN/PRs estejam instaladas.
- RLS está ativo em `favorites`, `video_products`, `rubi_product_stories` e `analytics_events`. `favorites` tem policy de ownership por `auth.uid()=user_id`; `video_products` tem leitura pública apenas para associações de vídeos publicados e gestão Owner; `rubi_product_stories` não tem policy de cliente e usa acesso server-side/service_role; `analytics_events` tem policies de inserção própria/anônima e leitura Owner. Os grants de tabela são mais amplos do que a superfície de linha; RLS é parte essencial da restrição atual. Nenhum grant/policy foi alterado.
- A migration de expiração #551 inclui coluna opcional, RPC auditada e filtro de Stories expirados; o schema remoto ainda não tem `expires_at`, então a expiração não está operacional nesse projeto até uma reconciliação aprovada.

**Correção de cobertura de histórico em andamento:**
- #553 agora inclui `RUBI_STORY_VIEWED` no conjunto de eventos consultados em `/history`; o evento carrega `hub_product_id` e `catalog_type=hub_product`, permitindo recuperar o produto relacionado. O primeiro teste revelou que uma asserção foi aplicada indevidamente também ao componente ContinueBrowsing; a asserção foi restringida à rota Histórico. Novo HEAD `b72ad1ad` precisa de CI verde antes de ser considerado aprovado.
- A leitura de eventos reais no banco continua sem linhas para PRODUCT_VIEW, RUBI_STORE_PRODUCT_VIEW, VIDEO_START, VIDEO_PROGRESS, VIDEO_COMPLETE, RUBI_STORY_VIEWED ou OUTBOUND_CLICK. A funcionalidade é testável em ambiente descartável, mas não há histórico real desses eventos no projeto conectado no momento da consulta.

**Pendências que impedem 100% e integração:**
1. Resolver a divergência do migration ledger por reconciliação formal entre snapshot, histórico, objetos, funções, policies, grants e buckets — sem escrita de produção durante esta auditoria.
2. Habilitar e validar os objetos ausentes necessários a Favoritos HUB, vídeos salvos, vídeo multi-catálogo, Creator Studio e expiração de Stories, por plano de implantação aprovado.
3. Stories da estrutura atual estão vinculados a `hub_products`; ainda não existe vínculo equivalente de Stories para Marketplace/Achadinhos. O vídeo multi-catálogo não substitui esse requisito.
4. O E2E cross-login específico parceiro→autenticação→retorno ao mesmo produto preservando `partnerCode`, com referral link e grant reais de fixture, ainda não está comprovado no navegador; o contrato estático #549 não substitui essa prova.
5. Homologação visual e acessibilidade manual mobile/desktop dos três pilares permanece pendente; CI automatizado não é essa homologação.
6. PRs ainda aguardam revisão formal da Michele. Não marcar Ready, não integrar e não declarar Copy 2 concluída antes de resolver as pendências e os gates do mesmo HEAD.

Nenhuma migration, DDL, DML, escrita em Storage ou mudança de grant/policy foi executada no Supabase conectado.


### Auditoria complementar de mídia e página de produto

- Storage remoto: o único bucket encontrado foi `rubi-creative-license-evidence` (privado, 10 MiB, PDF/PNG/JPEG). O bucket `videos` não existe no projeto conectado.
- O código de upload nativo de vídeos para parceiros existe em `src/lib/rubi-partner-creator-studio.functions.ts` e exige bucket privado `videos`, MP4/WebM e até 50 MiB; ele falha explicitamente quando o bucket não foi configurado. A migration `20261126130000_rubi_partner_creator_submissions.sql` existe na MAIN, mas a tabela correspondente não existe no banco conectado. Assim, upload e submissão de parceiro estão implementados em código, porém indisponíveis no Supabase atual.
- O fluxo administrativo `src/lib/video.functions.ts` pode provisionar o bucket privado quando o Owner inicia upload, mas nenhuma ação de provisionamento foi executada nesta auditoria. A policy de Storage da migration exige pasta `owner/{uid}` para Owner; o caminho `partner/{uid}` depende do fluxo assinado/server-side. Não abrir bucket publicamente.
- Vídeos externos: há validação por host permitido e UI que diferencia embed, link para plataforma de origem e URL inválida; um link social não equivale a incorporação automática nem a upload nativo.
- Reviews: `ProductReviews` apresenta nota/quantidade atribuídas ao marketplace e evita selo “Verificado” sem prova. Comentários individuais só podem ser mostrados quando fornecidos por fonte real.
- Perguntas/respostas e conversa comprador-vendedor: não foi localizado fluxo de conversa contextual por produto nem CTA “Falar com vendedor” na página de detalhes auditada. O chat de suporte geral não substitui conversa comprador↔vendedor. Requisito permanece vermelho/não iniciado nesta Copy 2 e exige arquitetura própria ou reaproveitamento comprovado antes de implementação.
- Página de detalhes de marketplace tem eventos `PRODUCT_VIEW` e controles de favoritos/vídeo; HUB usa evento legado `RUBI_STORE_PRODUCT_VIEW`. A rota de Histórico e ContinueBrowsing estão sendo alinhadas para incluir ambos e `RUBI_STORY_VIEWED` (PR #553 em CI).


### Correção de evidência — E2E parceiro→consumidor (#549)

Releitura do workflow e do log completo de Four Profiles E2E da #549 confirmou que a jornada não está apenas em teste estático:
- o workflow executou o teste `email confirmation preserves partner_ref and installs first-touch acquisition`;
- cadastro de consumidor usa `partner_ref` e `returnTo=/hub-product/{id}`;
- o teste verifica o e-mail de confirmação no Mailpit, abre o link real de verificação do Supabase, confirma sessão, verifica uma única aquisição `hub_partner_customer_acquisitions`, conclui onboarding como consumidor e retorna ao mesmo produto;
- log do run `52339425056`, job `161880923822`: **23 test records**, 0 unexpected/skipped/flaky, conclusão success.

Assim, o requisito de preservação de contexto de parceiro durante signup/confirmação/retorno ao produto está **AZUL — implementado e testado na PR #549, ainda não integrado**. Corrigida a anotação anterior que o tratava como ausência de E2E. O que permanece sem jornada E2E dedicada é o contraste navegador Admin direto versus parceiro fail-closed para checkout externo; a fronteira de autorização tem contrato automatizado na #549.


### Auditoria de funções/RPCs e Storage no projeto conectado

Consulta read-only de `pg_proc`, grants e `storage.buckets`:
- Presentes e server-only (`anon=false`, `authenticated=false`, `service_role=true`): `rubi_save_story_draft_audited`, `rubi_set_story_approval_audited`, `rubi_manage_video_audited`, `rubi_manage_bridge_video_audited`, `rubi_variant_video_retention`.
- Ausentes no banco conectado: `rubi_record_checkout_intent(uuid,text)`, `rubi_get_aggregated_social_proof_counts(uuid,timestamptz)` e `rubi_set_story_expiry_audited(uuid,uuid,integer,timestamptz,uuid)`. Logo, a jornada de pré-checkout auditado, os contadores agregados Social Proof e a expiração de Stories dependem de migrations ainda não reconciliadas/aplicadas.
- A policy `storage.objects.rubi_videos_owner_manage` existe e restringe o caminho `owner/{uid}` ao Owner autenticado. O bucket `videos` está ausente; policy sem bucket não habilita upload nem playback. Não foi criada policy pública.
- A tabela `rubi_product_stories` existe com RLS ligado e sem policies de cliente; grants de leitura/escrita são apenas para service_role. Isso é coerente com as server functions atuais.


### Resultado de CI após correções de Histórico

- #553 HEAD `7a5c45b5`: Four Profiles E2E, Sprint 33 QA, Hub V1 Integration QA e Browser QA concluídos com sucesso. A cobertura inclui os eventos HUB/Story e isolamento de sessão.
- #555 recebeu atualização adicional para que ContinueBrowsing reconheça `RUBI_STORE_PRODUCT_VIEW` e para adicionar contrato de controles do player, redução de movimento e exclusão de reprodução simultânea. Novo HEAD `e4abd785`; CI desse SHA ainda não foi iniciado/concluído. O HEAD anterior `ab8cf022` tinha os quatro gates verdes, mas isso não aprova o novo HEAD.


### Integração comercial entre catálogos — resultado da auditoria

- `products` continua sendo o catálogo Marketplace/Achadinhos; `hub_products` é o catálogo da RUBI Store. As páginas e serviços são separados e não foram fundidos.
- O contrato de arquitetura documenta que o feed personalizado de produtos consulta Marketplace `products`, enquanto `hub_products` aparece em superfícies editoriais/loja e páginas próprias. Não há algoritmo único de recomendação cruzada comprovado.
- A migration de vídeo multi-catálogo cria a associação `video_products.source_kind` e `hub_product_id`, com leitura filtrada por catálogo; o schema conectado não possui essas colunas. O código do feed tem fallback legado para Marketplace, mas o vínculo de vídeos com RUBI Store não está operacional no banco atual.
- O componente público ProductCard não deve expor pontuação interna; a auditoria preserva a regra de não mostrar `offer_score`/métricas internas ao consumidor. Reviews só podem mostrar os dados fornecidos pela fonte Marketplace, sem selo de verificação indevido.
- A arquitetura de oferta complementar/movimentos e administração de bump/cross-sell/down-sell existe no RUBI, mas isso não prova que Kairos executa esses passos. Sem API/webhook/retorno oficial demonstrado, bump/upsell dentro do checkout externo continua fora do controle RUBI.


### Pilar 05 — lacunas da página de detalhes HUB (5.5)

Auditoria de `getRetailHubProduct` e `/hub-product/$productId`:
- O detalhe público retorna `id, title, description, image_url, category, retail_price`, após validar produto e fornecedor ativos e preço positivo; não expõe custos privados nem tiers B2B.
- A página exibe imagem, título, categoria, descrição, preço de varejo cadastrado, aviso de condições finais no checkout do fornecedor, favorito, acesso a vídeos/Stories, pré-checkout e sugestões complementares.
- Não exibe hoje nome/identidade pública do fornecedor, vendedor responsável, disponibilidade/estoque por variação, prazo/frete, cupom ou avaliação/Q&A vinculados ao produto HUB. Esses dados não devem ser inventados; precisam de fonte e contrato público seguro.
- Não foi encontrado CTA de conversa comprador↔vendedor no detalhe. A lacuna permanece VERMELHA até existir fluxo de mensagens contextual, autorização e isolamento por participante. Não reaproveitar `support_conversations` como se fosse chat de venda sem validar seu contrato.


### Atualização de execução — PRs 550 a 556 (28/12/2026)

Snapshot da auditoria:
- MAIN permanece em `09e4c6f5a2d10db81f1c5145ba282834fd02cb87`; nenhuma das PRs abaixo foi integrada.
- PRs #550–#556 permanecem abertas, Draft, mergeable e sem review formal registrada no momento da consulta. Nenhuma foi marcada pronta ou integrada.
- #550 `97c3bb66604c4c874229106e502b380ad8157f23`: atualização do estado de vídeo salvo após troca de conta. Browser QA, Four Profiles E2E, Hub V1 e Sprint 33 verdes no HEAD.
- #551 `8651486d5e0b48c2acf9666223ffb7d658fdb0b4`: expiração auditável de Stories. Schema Snapshot Audit, Sprint 33, Hub V1 e Four Profiles E2E verdes no HEAD. A migration/RPC de expiração continua ausente no Supabase conectado; compatibilidade de código não substitui a reconciliação e implantação controlada do schema.
- #552 `8f18fec4404065da82bae940290c302f4a320bfb`: identificação de autores parceiros aprovados no feed. Browser QA, Four Profiles E2E, Hub V1 e Sprint 33 verdes no HEAD.
- #553 `7a5c45b56e8366b18a93a05311599089def87af3`: isolamento de histórico entre trocas de conta. Browser QA, Four Profiles E2E, Hub V1 e Sprint 33 verdes no HEAD.
- #554 `3367e9f86c302562045d5465a1985450fbafed0e`: isolamento do estado de favoritos RUBI Store por sessão. Browser QA, Four Profiles E2E, Hub V1, Sprint 33 e integridade de notificações verdes no HEAD.
- #555 `92463239b568f50b25d3ac6e2a3697aebcb09658`: visualizador/navegação de Stories, controles, retorno ao produto e histórico. Browser QA, Four Profiles E2E, Hub V1 e Sprint 33 verdes no HEAD.
- #556 `be0c370057a6983aba0c93f7aa504e1902e62c55`: vínculo de vídeos submetidos por parceiros a produtos HUB concedidos. Schema Snapshot Audit, Sprint 33 e Hub V1 verdes; Four Profiles E2E ainda estava em execução no último snapshot. Upload/playback real depende do bucket privado `videos` e homologação em ambiente com mídia autorizada.

**Interpretação:** os gates verdes comprovam apenas os cenários automatizados executados no SHA indicado. Não comprovam upload real no Supabase conectado, implantação das migrations ausentes, validação visual/acessibilidade manual, nem revisão da Michele. A MAIN permanece inalterada. Não avançar para Copy 03.


### Correção metodológica e avanço da reconciliação de migrations — 28/12/2026

A comparação anterior de **34 identificadores coincidentes** comparou incorretamente o prefixo de 14 dígitos dos nomes locais com o campo `version` do ledger remoto. O campo remoto `version` é o timestamp de aplicação e não deve ser equiparado diretamente ao prefixo do arquivo local. Portanto, os números 34/273/185 não são uma medida válida de correspondência por nome e ficam substituídos por esta comparação corrigida.

**Método corrigido:** comparar o nome lógico da migration, removendo o prefixo local de 14 dígitos e a extensão `.sql`, com o campo remoto `name`, sem tratar correspondência nominal como prova de igualdade de conteúdo ou de execução.

| Medida | Resultado |
|---|---:|
| Arquivos SQL em `main` | 307 |
| Registros no ledger remoto | 219 |
| Nomes lógicos coincidentes | 106 |
| Registros remotos sem nome lógico correspondente em `main` | 113 |
| Arquivos locais sem nome lógico correspondente no ledger | 201 |
| Nomes lógicos duplicados no conjunto local | 2 |
| Nomes lógicos duplicados no ledger remoto | 0 |

**O que esta comparação prova — e o que não prova:**
- Coincidência de nome é apenas uma chave inicial de reconciliação; não prova que o SQL local seja byte a byte igual ao que foi aplicado, nem que a migration tenha sido aplicada sem drift.
- Nome remoto sem arquivo em `main` pode indicar arquivo removido/renomeado, histórico legado ou outra divergência; não deve ser classificado automaticamente como objeto ausente.
- Arquivo local sem registro remoto pode estar pendente, já ter sido aplicado com outro nome/versão, ou ter sido implantado por outro caminho; não deve ser aplicado automaticamente.
- Próximo passo seguro: construir mapa por migration com nome lógico, hash do conteúdo local, versão/nome remoto, dependências, objetos efetivos, grants/RLS e evidência de execução. Revisar renomes e migrations legadas antes de qualquer plano de implantação.

**Limite de segurança mantido:** esta etapa foi somente leitura. Não houve `db push`, reset, DDL, DML, alteração de bucket, grants ou policies no Supabase conectado. Nenhuma PR foi integrada e a Copy 02/09 permanece aberta.


### Colisões de nomes lógicos encontradas no inventário local

A comparação nominal também revelou **duas colisões** no diretório de migrations da MAIN:

1. `sprint28_collection_stats` aparece em `20260910001000_sprint28_collection_stats.sql` e `20260910003000_sprint28_collection_stats.sql`. Os conteúdos consultados definem a mesma função `get_collection_candidate_stats(uuid)` e o mesmo grant; há duplicação lógica, embora as duas versões consultadas sejam funcionalmente equivalentes.
2. `rubi_partner_customer_acquisition` aparece em `20261126140000_rubi_partner_customer_acquisition.sql` e `20261214223000_rubi_partner_customer_acquisition.sql`. As duas criam a mesma tabela/função, mas **divergem nos privilégios**: a primeira concede `ALL` na tabela a `service_role`; a segunda revoga todos os privilégios inclusive de `service_role` e concede apenas `SELECT`. Isso exige revisão de sequência e privilégio efetivo antes de qualquer release. O nome lógico não aparece no ledger remoto consultado, e a tabela/função também não foram encontradas no schema conectado nesta verificação.

**Decisão da meta:** não apagar, renomear ou reaplicar migrations nesta etapa. O primeiro nome precisa ser consolidado sem execução duplicada; o segundo precisa de decisão explícita sobre o contrato mínimo de privilégios e a migration canônica. A ordem e o histórico de aplicação devem ser comprovados antes de preparar qualquer alteração.

A constatação foi feita lendo os quatro arquivos SQL e consultando o catálogo remoto somente leitura. Nenhuma migration foi executada.


### Mapa de migrations específicas dos Pilares 04–06 — snapshot read-only

Cruzei os nomes lógicos das migrations relevantes com o ledger e consultei os objetos efetivos no schema conectado. Esta matriz separa “nome presente no ledger” de “objeto efetivamente presente”: nenhum dos dois, isoladamente, prova que o código da MAIN e o schema estejam equivalentes.

| Área | Migration/objeto local | Ledger por nome lógico | Schema conectado |
|---|---|---|---|
| Creator Studio | `20261126130000_rubi_partner_creator_submissions.sql` | Sem correspondência | tabela e RPC de revisão ausentes |
| Vídeo multi-catálogo | `20261217193000_rubi_video_multicatalog_foundation.sql` | Sem correspondência | `source_kind` e `hub_product_id` ausentes em `video_products` |
| Escrita auditada vídeo multi-catálogo | `20261217194500_rubi_video_multicatalog_audited_write.sql` | Sem correspondência | RPC correspondente ausente |
| Favoritos HUB | `20261221131500_rubi_hub_favorites_support.sql` | Sem correspondência | `favorites.hub_product_id` ausente |
| Vídeos salvos | `20261221140000_rubi_consumer_saved_videos.sql` | Sem correspondência | `rubi_saved_videos` ausente |
| Histórico HUB | `20261221130000_rubi_hub_product_history_support.sql` | Sem correspondência | `hidden_from_recently_viewed.hub_product_id` ausente |
| Social Proof opt-out | `20261202180000_rubi_social_proof_optout_read_boundary.sql` | Sem correspondência | `rubi_get_social_proof_events` ausente |
| Alertas de preço | `20261223194500_rubi_price_alert_product_update_trigger.sql` | Sem correspondência | função `handle_price_drop_notification()` presente, mas trigger `on_product_price_drop` não encontrado; `price_alerts.triggered_at` presente |
| Aquisição first-touch | arquivos duplicados de novembro/dezembro | Sem correspondência | tabela e função ausentes |
| Expiração Stories | migration exclusiva da PR #551 | Não consta na MAIN/ledger | `rubi_product_stories.expires_at` ausente |

**Observações de dependência:**
- O caminho de Creator Studio depende de tabela de submissão, RPC Owner-only, tabela `videos`, grants server-only e Storage privado. O bucket `videos` também está ausente no projeto conectado; a existência de policies de objetos não cria o bucket.
- Vídeo multi-catálogo depende primeiro das colunas/restrições/índices de `video_products`; a RPC de escrita auditada depende da fundação e do sanitizer de auditoria compatível. Não aplicar a segunda isoladamente.
- Favoritos e Histórico HUB dependem de FK/constraints/índices adicionais sem confundir UUID de `hub_products` com `products`.
- Alertas de preço: a função já existe, mas a migration local que move o disparo para UPDATE de `products.current_price` não está no ledger por nome lógico e o trigger esperado não foi localizado. Isso precisa de replay em banco descartável e revisão de concorrência/idempotência antes de implantação.
- Social Proof: a função de leitura com opt-out não foi localizada no schema conectado. A PR #547 validada em ambiente local não substitui essa disponibilidade.

**Meta técnica concluída nesta rodada:** foi criado um mapa nominal/efetivo dos recursos críticos dos três pilares e suas dependências, sem tentar executar migrations. A próxima etapa é auditar, em ambiente descartável, o conjunto de migrations da Copy 2 em ordem e comparar o schema resultante com o snapshot conectado; somente depois se pode propor uma sequência mínima, revisada e autorizada de release.

Nenhuma escrita foi realizada no Supabase conectado. Nenhuma PR foi integrada; o baseline MAIN não foi alterado.


### Meta seguinte — expiração corrigida e contrato de replay cruzado (28/12/2026)

#### #551 — correção do teste de expiração após falha real do CI
O primeiro E2E novo executou os gates de schema, Sprint 33 e Hub V1 com sucesso, mas o Four Profiles E2E falhou no passo existente de ciclo de vida do Story. A causa foi identificada nos logs: a nova prova de revisão obsoleta incrementava a revisão do fixture antes do smoke anterior, que exige que o Story elegível comece na revisão 1. Era interferência na ordem dos testes, não uma falha comprovada da RPC de expiração.

Correção aplicada na branch da #551:
- O fixture voltou a criar o Story aprovado sem executar previamente a RPC de expiração.
- A prova de revisão/auditoria foi movida para o fim de `scripts/rubi-local-story-lifecycle-smoke.sql`, depois das asserções originais de aprovação, revogação, edição e rollback.
- O smoke adicional exige estado draft/revision 4 como pós-condição do ciclo anterior; grava uma expiração válida, confirma incremento único, tenta uma segunda gravação com revisão obsoleta e exige erro de concorrência, preservação de `expires_at/revision` e exatamente um novo evento de auditoria.
- O E2E Playwright também verifica os dois caminhos públicos (`/hub-product/:id` e `/hub-shop`) antes e depois do prazo, em viewport mobile e desktop.

**Limite da evidência:** o CI que revelou a falha executou o merge ref anterior `0d44298e17f2134f0afe635f7ed0ea37ad718abb`, com head `fe44cfc879b64223c1fb5946a384cee7d27417ee`. As correções foram commitadas posteriormente no head `3e99168aa1feb628609b8f6544ddefce4169e74e`. Não há execução CI confirmada para esse último head nesta atualização; portanto, a correção está implementada, mas **ainda não está homologada**. Não reaproveitar o resultado vermelho anterior como se fosse o resultado da correção.

#### Matriz do percurso integrado Copy 2 — contrato de aceitação

| Ordem | Etapa | Origem/identidade | Resultado obrigatório | Evidência exigida |
|---:|---|---|---|---|
| 1 | Parceiro envia vídeo pelo Creator Studio | Parceiro autenticado e aprovado | Submissão privada, sem publicação automática | RPC server-side, grant e isolamento por perfil |
| 2 | Owner revisa submissão | Owner/Shadow Master autorizado | Aprovar ou rejeitar com motivo e trilha de auditoria | E2E de autorização, revisão concorrente e audit atomicity |
| 3 | Owner associa vídeo ao catálogo | Produto Marketplace ou HUB explicitamente concedido | Tipo de catálogo correto, sem cruzar IDs | RPC multi-catálogo, grant vigente, rejeição de duplicidade/inativo |
| 4 | Owner publica vídeo aprovado | Autor parceiro aprovado | Feed mostra autoria pública mínima e correta; nunca e-mail | E2E de autoria aprovada e não aprovada |
| 5 | Story é aprovado e exibido | Mesmo produto HUB e direitos confirmados | Story aparece no produto e na Storefront enquanto elegível | E2E de visualização em ambos os endpoints |
| 6 | Story expira | Owner define prazo com revisão esperada | Some dos dois endpoints após prazo; stale revision não altera nem audita | Smoke SQL de concorrência + E2E com relógio/fixture controlável |
| 7 | Consumidor salva vídeo e favorita produto | Conta A | Persistência apenas da conta A | E2E de gravação, remoção e troca para conta B |
| 8 | Consumidor abre produto e navega pelo Story | Conta A e mesmo HUB product ID | Histórico registra a superfície/evento real sem confundir impressão com visualização | E2E de navegação e consulta isolada do histórico |
| 9 | Consumidor segue CTA | Produto com checkout oficial autorizado | Vai somente ao pré-checkout/URL permitido; sem simular confirmação de compra | E2E de URL allowlist e bloqueio de destino não autorizado |
| 10 | Troca de identidade | Conta A → Conta B | Favoritos, histórico e vídeos salvos não vazam entre sessões | E2E cross-account com cache/query invalidation |

#### Dependências de composição que bloqueiam a homologação cruzada
- #552 depende da submissão e aprovação da #556 para demonstrar autoria ligada ao vídeo realmente publicado.
- #556 depende das fundações de Creator Studio e vídeo multi-catálogo; a associação deve validar produto HUB ativo e grant do Owner no momento da escrita.
- #555 e #551 precisam ser exercitadas sobre o mesmo Story/produto; testar cada uma em fixtures independentes não prova o ciclo completo.
- #550, #553 e #554 precisam compartilhar o mesmo consumidor/produto de teste para provar persistência e isolamento após troca de conta.
- #548 (pré-checkout seguro) e #549 (continuidade de identidade/partner_ref) precisam integrar o destino final sem permitir atribuição ou checkout por contexto inválido.
- O replay deve aplicar a sequência completa de migrations das branches filhas em PostgreSQL/Supabase descartável, com inventário SHA-256, sem alterar o banco conectado. A reconciliação de nomes/ledger não substitui o replay nem autoriza aplicar migrations em produção.

#### Critério de aprovação da meta
A meta só pode ser marcada aprovada quando: (a) o HEAD corrigido de #551 tiver todos os gates verdes; (b) existir replay integrado das migrations e código de #546–#556 em um único checkout/merge ref; (c) o percurso acima passar em mobile e desktop, com zero falhas, skips ou flakiness; (d) acessibilidade visual/manual e estados vazios/erro forem revisados; (e) Michele registrar aprovação formal; e (f) cada PR aprovada for integrada à MAIN e validada novamente na MAIN. Até lá, #545 permanece Draft e Copy 02/09 aberta.

Nenhuma alteração foi aplicada ao Supabase conectado. Nenhuma PR foi aprovada, marcada pronta ou integrada nesta meta.


#### Atualização — timeout real do E2E de expiração e nova execução (28/12/2026)
A execução do head `3e99168aa1feb628609b8f6544ddefce4169e74e` confirmou que o replay de migrations em PostgreSQL 17.6 e os smokes SQL, incluindo ciclo de vida Story e revisão/auditoria, passaram. O Four Profiles E2E falhou porque a prova de expiração espera 125 segundos por viewport, mas herdava o timeout padrão do teste Playwright; o log terminou em `page.waitForTimeout: Test ended`. Não foi uma falha de regra de expiração nem do SQL.

Correção implementada em #551: `test.setTimeout(420_000)` no teste de ciclo de expiração, suficiente para os dois viewports e a janela temporal real. Novo head: `981b2a2f7e5e0c265b4ccbb36986edabe7cddd64`. A nova execução iniciou com quatro workflows: Four Profiles E2E (run `52368333679`), Production Schema Snapshot Audit (`52368333821`), Hub V1 integration QA (`52368333600`) e Sprint 33 QA (`52368333657`). No último snapshot, E2E estava `in_progress` e os outros três `queued`; portanto, ainda sem resultado final. Não promover a PR enquanto não houver conclusão verde no mesmo head.

O replay anterior já demonstra que o pipeline consegue inicializar o ambiente descartável, aplicar migrations e executar smokes de banco. Ainda falta o replay integrado específico das branches #546–#556 em um único merge ref, mais o E2E cross-feature de ponta a ponta e a revisão visual/acessibilidade. A aprovação formal da Michele e os merges para MAIN permanecem gates humanos/operacionais separados.


#### Meta seguinte — gates da #551 verdes e mapa de colisões da composição integrada (28/12/2026)

**CI da #551 concluído no mesmo HEAD** `981b2a2f7e5e0c265b4ccbb36986edabe7cddd64`:
- Four Profiles E2E — run `52368333679`: success.
- Production Schema Snapshot Audit — run `52368333821`: success.
- Hub V1 integration QA — run `52368333600`: success.
- Sprint 33 QA — run `52368333657`: success.
- E2E autenticado reportou 23 registros; jornadas consumidor, lojista, parceiro e Master em mobile/desktop; zero falhas inesperadas, skips ou flaky. O teste de expiração real passou em 4,6 min. O SQL smoke de expiração passou: revisão atual aceita, incremento/auditoria únicos, revisão stale rejeitada sem mutação/auditoria adicional.
- Rehearsal de migration do workflow validou PostgreSQL 17.6, 301 versões locais até `20261228170000`, 144 tabelas, 233 funções, 37 triggers e zero policies irrestritas de escrita para PUBLIC/anon. Também passou o teste positivo/idempotente de aquisição first-touch, janela 90 dias, rejeições e concorrência.

**Inspeção de composição das 11 PRs filhas (#546–#556):** todas abertas em Draft e cada uma reporta mergeable contra a MAIN isoladamente. Os diffs cobrem 47 caminhos distintos, porém há 9 caminhos alterados por mais de uma PR, então a mergeability individual não prova composição sem conflitos nem replay conjunto:
- `.github/workflows/rubi-local-authenticated-e2e.yml` — #546 + #549.
- `scripts/rubi-local-authenticated.e2e.spec.mjs` — #546 + #549.
- `src/routes/product/$slug.tsx` — #546 + #554.
- `src/routes/videos.tsx` — #550 + #552.
- `scripts/rubi-local-story-offer.e2e.spec.mjs` — #551 + #555.
- `src/lib/rubi-story-offer-journey.test.mjs` — #551 + #555.
- `src/components/product/ContinueBrowsing.tsx` — #553 + #555.
- `src/lib/rubi-consumer-history-event-contract.test.mjs` — #553 + #554.
- `src/routes/history.tsx` — #553 + #555.

**Decisão:** ainda não foi criado nem validado um merge ref integrado. As nove sobreposições exigem composição explícita dos hunks, resolução de eventuais conflitos e execução do pipeline sobre o resultado conjunto; os workflows verdes por branch e o rehearsal geral de migration não substituem essa prova. Próxima meta: compor um candidato integrado isolado no GitHub, preservar todas as alterações das 11 PRs, rodar build/testes/replay PostgreSQL 17.6 e E2E cross-feature nele. Sem alterar MAIN e sem escrever no Supabase conectado. Após evidência, executar QA visual/acessibilidade mobile/desktop, então Michele review formal; só depois integrar e validar MAIN.

Nenhuma PR filha foi aprovada formalmente ou integrada. #545 continua Draft. Copy 02/09 continua aberta.


#### QA visual — capturas aguardavam somente DOMContentLoaded (28/12/2026)
A inspeção direta do artefato Browser QA da #555 (run `52347705327`, 25 testes, zero falhas/skips/flaky) revelou que as capturas de loja foram feitas antes de as consultas terminarem: imagens mostravam skeletons de catálogo e o estado `Preparando histórias da loja...`. O teste anterior validava headings/CTA após `domcontentloaded`, sem esperar a hidratação dos dados. Portanto, o resultado funcional do teste não é evidência visual completa.

Correção implementada em #555, commit `74bdc6b991e0b8a89c8928ebdc914766dd9fa8a2`, em `scripts/rubi-browser.e2e.spec.mjs`: aguardar os estados de loading de catálogo, Stories e oportunidades desaparecerem antes da captura; falhar se o catálogo ou Stories retornarem estado de erro. Novo CI iniciado: Browser QA `52372534379`, Hub V1 `52372534344`, Four Profiles E2E `52372534339`, Sprint 33 QA `52372534360`. Todos estavam em execução no último snapshot. Revisar novas capturas e confirmar ausência de skeletons antes de aprovar visualmente.

A auditoria das 11 PRs filhas encontrou gates individuais concluídos com sucesso em seus respectivos HEADs atuais e todas estão mergeable contra MAIN individualmente. As 11 continuam Draft e as 11 sem reviews formais. A composição conjunta continua bloqueada pelas 10 sobreposições de arquivos já listadas; a aprovação por branch não substitui replay de integração.


#### Evidência visual inspecionada e critério corrigido (28/12/2026)
O artefato Browser QA `18081753789` do run `52372534379` foi baixado e as capturas mobile/desktop abertas para inspeção. A frase `A vitrine está sendo preparada` é o empty state intencional do catálogo quando não há produtos elegíveis; não é skeleton nem loading. O estado informa que os produtos só aparecerão após cadastro e aprovação de fornecedor/checkout e evita preços/estoques fictícios. Stories podem estar ausentes sem erro. A interpretação anterior de skeleton residual foi retirada.

O critério de Browser QA foi reforçado em #555 no novo HEAD `029387a22e58694d14a53b5306638ce584eb51f1`: aguarda fim de loading; exige cards reais OU o empty state honesto; rejeita estado de erro; captura em mobile e desktop. Novos workflows iniciados: Sprint 33 `52373075060`, Browser QA `52373074990`, Hub V1 `52373075082`, Four Profiles `52373075026`; no snapshot inicial estavam queued/pending. O run Browser QA anterior `52372534379` passou e gerou artefato com 8 checks (Store e vídeos em mobile/desktop, consumidor anônimo, bloqueio Master, atacado e parceiros). Isso não cobre sessão autenticada real nem Kairos.

Acessibilidade do Story Viewer tem evidências de contrato estático na PR #555: Dialog com título/descrição, controles nomeados, progressbar com valores, fallback vazio/erro, player sem loop e controles de playback; porém não há ainda evidência de auditoria manual por teclado/leitor de tela em navegador. Registrar como pendência até execução real.


#### Revalidação consolidada dos gates e reviews — 28/12/2026, 16:56 BRT

Consulta direta ao GitHub dos HEADs das PRs #546–#556 confirmou os seguintes resultados registrados para cada SHA consultado:
- #546: Sprint 33, Hub V1 e Four Profiles E2E concluídos com sucesso.
- #547: Schema Snapshot, Hub V1, Sprint 33 e Four Profiles E2E concluídos com sucesso.
- #548: Schema Snapshot, Sprint 33, Hub V1 e Four Profiles E2E concluídos com sucesso.
- #549: Sprint 33, Hub V1 e Four Profiles E2E concluídos com sucesso.
- #550: Browser QA, Four Profiles E2E, Hub V1 e Sprint 33 concluídos com sucesso.
- #551: Schema Snapshot, Sprint 33, Hub V1 e Four Profiles E2E concluídos com sucesso no HEAD `981b2a2f7e5e0c265b4ccbb36986edabe7cddd64`.
- #552: Four Profiles E2E, Sprint 33, Browser QA e Hub V1 concluídos com sucesso.
- #553: Sprint 33, Four Profiles E2E, Hub V1 e Browser QA concluídos com sucesso.
- #554: Notification Integrity, Sprint 33, Browser QA, Hub V1 e Four Profiles E2E concluídos com sucesso.
- #555: no HEAD `029387a22e58694d14a53b5306638ce584eb51f1`, Sprint 33 (run `52373075060`), Browser QA (`52373074990`) e Hub V1 (`52373075082`) concluídos com sucesso; Four Profiles E2E (`52373075026`) permanece em execução. Job `authenticated-local` ainda estava instalando dependências; replay local, smokes e E2E autenticado não haviam começado no último snapshot.
- #556: Four Profiles E2E, Schema Snapshot, Sprint 33 e Hub V1 concluídos com sucesso.

**Limite importante:** os gates acima são resultados por branch/HEAD e não provam que as 11 PRs funcionam juntas no mesmo merge ref. A composição integrada e o replay cross-feature continuam pendentes.

**Reviews formais:** consulta a #545 e a todas as filhas #546–#556 retornou zero reviews registradas em cada PR. Todas continuam Draft e nenhuma está mergeada. Logo, nenhuma está formalmente aprovada pela Michele; nenhum reviewer foi solicitado nesta rodada porque não há identidade/login GitHub confirmado para ela.

**Estado de saída:** meta 1 está parcialmente concluída (10/11 filhas com gates históricos consultados verdes; #555 aguarda Four Profiles E2E no HEAD atual). Meta 2 (QA manual/automatizado de acessibilidade no navegador), meta 3 (merge ref integrado), meta 4 (replay integrado + jornada cross-feature) e meta 5 (pacote e revisão formal de Michele) permanecem abertas. A PR mãe permanece Draft. Nenhum merge, alteração na MAIN ou escrita no Supabase conectado foi realizado.


#### Fechamento do Four Profiles E2E da #555 — 28/12/2026

O run `52373075026` no HEAD `029387a22e58694d14a53b5306638ce584eb51f1` concluiu com sucesso. O job `authenticated-local` encerrou todas as etapas com sucesso, incluindo bootstrap de Supabase local descartável, aplicação das migrations, smokes PostgreSQL, inicialização do app, E2E autenticado e descarte do ambiente.

Artefato sanitizado `rubi-local-e2e-sanitized-evidence` (artifact ID `18083426062`) foi baixado e inspecionado: **22 testes esperados, 0 inesperados, 0 skipped e 0 flaky**. Inclui criação/publicação/edição/despublicação de produto pelo Master, signup/confirmação de e-mail/onboarding de consumidor, quatro perfis autenticados (consumidor, lojista, parceiro e Master) em mobile e desktop, bloqueio do painel Master para não-Owner, isolamento de interesses recentes, filtros por origem de catálogo e jornada Story aprovado → produto → limite HTTPS do checkout autorizado em mobile e desktop.

Com isso, no HEAD da #555, os quatro grupos de workflow consultados estão concluídos com sucesso: Sprint 33 QA, Browser QA, Hub V1 Integration QA e Four Profiles E2E. O estado vazio honesto da vitrine continua aceito como conteúdo válido quando não há produtos elegíveis; não foi tratado como erro.

**Limite mantido:** o E2E prova as jornadas desse HEAD e do banco descartável. Não substitui o replay da composição das 11 PRs no mesmo merge ref, nem a auditoria manual de acessibilidade por teclado/leitor de tela, nem a aprovação formal da Michele. A PR #555 segue Draft, sem review formal e sem merge.


#### Revalidação e acessibilidade do Story Viewer — 28/12/2026

A reconsulta dos HEADs das 11 PRs filhas encontrou gates concluídos com sucesso em #546–#556, mas a #555 foi alterada depois desse snapshot e seus quatro workflows estão sendo reexecutados. Novo HEAD #555: 846ed9d35e94a71f471cf98b867ed8a4fe5b6c5a; Four Profiles E2E e Hub V1 estão pending, Browser QA e Sprint 33 estão in progress. Não reutilizar os sucessos do HEAD anterior como aprovação da nova alteração.

Na #555, o player compartilhado foi reforçado: controles Play/Pause e áudio receberam nomes acessíveis dinâmicos; o slider recebeu rótulo; o botão principal de reprodução virou button nativo com foco visível; controles desktop aparecem também ao receber foco por teclado; pulso animado contínuo removido; autoplay respeita prefers-reduced-motion. Foi acrescentado contrato automatizado para esses requisitos.

A lista atualizada das 11 PRs contém 47 caminhos distintos e 10 sobreposições. A décima sobreposição é src/components/video/VideoPlayer.tsx (#550 e #555): #550 remove o pulso animado; #555 adiciona acessibilidade. A árvore integrada deve preservar ambos. Os nove caminhos compartilhados anteriores permanecem.

Pendências de acessibilidade: leitor de tela manual, axe/browser, contraste real, captions/transcrição e navegação manual Tab/Shift+Tab/Escape. Radix Dialog fornece gerenciamento de foco e semântica base, mas não substitui QA real. Critérios de referência: W3C WAI Media Players (https://www.w3.org/WAI/media/av/player/) e Media Accessibility User Requirements (https://www.w3.org/TR/media-accessibility-reqs/).

As 12 PRs continuam Draft e sem reviews formais; nenhuma foi integrada. A composição integrada, replay cross-feature, QA manual e revisão da Michele permanecem pendentes.


#### Matriz de resolução das 10 sobreposições — análise estática

Foi feita leitura dos patches das PRs que compartilham arquivos. A análise define o que a árvore candidata deve preservar, mas não é ainda uma resolução executada nem prova de build integrado:

1. `.github/workflows/rubi-local-authenticated-e2e.yml` (#546/#549): combinar os filtros Playwright para incluir tanto o ciclo de alertas de preço quanto a confirmação de e-mail com partner_ref e retorno ao mesmo produto; preservar comentários de contexto das duas PRs.
2. `scripts/rubi-local-authenticated.e2e.spec.mjs` (#546/#549): manter o teste completo de ciclo CRUD de alerta e a jornada partner_ref → confirmação → onboarding → retorno ao produto; preservar correção do scrub de e-mail. Revisar variáveis de fixture e cleanup no mesmo contexto.
3. `src/routes/product/$slug.tsx` (#546/#554): manter a seleção de vídeo compatível com o contrato de `duration_seconds` e também o estado/funções de favorito vinculados ao usuário que iniciou a operação; não descartar a correção de qualquer lado.
4. `src/components/video/VideoPlayer.tsx` (#550/#555): remover animação de pulso de #550 e preservar botões acessíveis, rótulos, slider nomeado, foco visível e `group-focus-within` de #555.
5. `src/routes/videos.tsx` (#550/#552): preservar proteção contra refresh público que apaga vídeos já carregados e incorporar rótulos de plataforma/autoria de submissões aprovadas; garantir que estados de erro e autoria não exponham dados privados.
6. `scripts/rubi-local-story-offer.e2e.spec.mjs` (#551/#555): preservar o ciclo real de expiração (future, visível, expirado, oculto, stale revision) e o cenário com segundo Story/aprovação/visualizador; verificar que o timeout de 420s e o cleanup não sejam perdidos.
7. `src/lib/rubi-story-offer-journey.test.mjs` (#551/#555): combinar asserts de expiração e filtro público com os contratos do visualizador, navegação, CTA e eventos de histórico; corrigir eventuais imports/fixtures incompatíveis.
8. `src/components/product/ContinueBrowsing.tsx` (#553/#555): preservar os guardas de sessão/conta de #553 e incluir `RUBI_STORY_VIEWED` e `RUBI_STORE_PRODUCT_VIEW` no filtro de eventos; garantir que nenhum resultado atrasado sobreviva à troca de conta.
9. `src/lib/rubi-consumer-history-event-contract.test.mjs` (#553/#554): manter testes de isolamento de histórico e sessão de #553, somando contratos de favoritos vinculados à sessão e mutações por `expectedUserId` de #554.
10. `src/routes/history.tsx` (#553/#555): manter todas as verificações de sessão e fail-closed de #553, acrescentando `RUBI_STORY_VIEWED` à consulta e resolução do Story para produto HUB; validar a identidade novamente antes de retornar dados.

A análise confirma que os patches são semanticamente complementares em vários pontos, mas não autoriza copiar arquivos completos de uma PR sobre a outra. A composição deverá ser feita sobre uma branch candidata, com revisão de cada arquivo final e replay de todos os workflows. Os patches de PR não são substitutos de execução integrada.



#### Rechecagem da rodada — CI #555 e situação de revisão — 28/12/2026

A consulta foi repetida diretamente no GitHub para todas as PRs #545–#556. As 12 PRs permanecem abertas, Draft, mergeable individualmente contra MAIN e sem merge. A MAIN observada continua no SHA `09e4c6f5a2d10db81f1c5145ba282834fd02cb87`. A leitura de reviews formais retornou zero reviews em cada uma das 12 PRs; portanto, não existe aprovação formal registrada da Michele nem de outro reviewer.

No HEAD atual da #555 (`846ed9d35e94a71f471cf98b867ed8a4fe5b6c5a`), Sprint 33 QA (`52375838964`) e Browser QA (`52375838992`) concluíram com sucesso. Four Profiles E2E (`52375838997`) e Hub V1 Integration QA (`52375838946`) continuam em estado `pending`; a consulta dos jobs retornou listas vazias, sem job iniciado. Os sucessos do HEAD anterior `029387a...` não foram reutilizados para validar o novo commit de acessibilidade.

**Decisão de gate:** #555 ainda não está tecnicamente pronta para ser promovida a revisão formal: faltam dois workflows no HEAD exato. Mesmo após concluírem, isso não resolverá a composição conjunta das 11 PRs, as dez sobreposições de arquivos, o replay cross-feature nem a validação manual de acessibilidade (teclado, leitor de tela, contraste, captions/transcrição e Escape). Nenhuma PR foi retirada de Draft, nenhum reviewer foi solicitado e nenhum merge foi executado.

**Próxima meta:** obter conclusão dos dois workflows pendentes da #555; em paralelo, avançar a composição candidata isolada das 11 branches com resolução explícita dos dez caminhos compartilhados. A branch MAIN e o Supabase conectado permanecem intocados.


#### PR #555 — Four Profiles concluído e composição candidata parcial criada — 28/12/2026

No HEAD `846ed9d35e94a71f471cf98b867ed8a4fe5b6c5a`, os quatro workflows agora concluíram com sucesso: Sprint 33 QA (`52375838964`), Browser QA (`52375838992`), Hub V1 Integration QA (`52375838946`) e Four Profiles E2E (`52375838997`). O artefato sanitizado `18085221067` foi baixado e inspecionado: **22 esperados, 0 inesperados, 0 skipped, 0 flaky**. O job autenticado local também aplicou migrations, executou smokes PostgreSQL, E2E mobile/desktop e descartou o Supabase local. Isso fecha o gate CI da #555 nesse SHA; não substitui leitor de tela/teclado manual nem composição conjunta.

Foi criada a branch isolada `integration/copy-2-11-prs-candidate-20261228`, iniciada exatamente na MAIN `09e4c6f5a2d10db81f1c5145ba282834fd02cb87`. A primeira camada da árvore candidata incorpora **37 caminhos não sobrepostos**, selecionados diretamente das árvores das PRs filhas. O compare GitHub confirma 1 commit à frente, 0 atrás e 37 arquivos alterados. Commit candidato: `b84e651ac79e63da052a1f65c26ff7f297766d01`.

Os **10 caminhos sobrepostos foram deliberadamente retidos**, sem sobrescrita automática: workflow e spec E2E autenticado (#546/#549), detalhe do produto (#546/#554), VideoPlayer (#550/#555), rota de vídeos (#550/#552), E2E e contrato de Story (#551/#555), ContinueBrowsing (#553/#555), contrato de eventos do histórico (#553/#554) e rota History (#553/#555). Eles precisam de merge semântico explícito antes de a árvore poder ser considerada candidata integrada completa.

**Limite do estado:** esta branch é um staging parcial de 37/47 caminhos, não uma integração completa das 11 PRs e não recebeu CI integrado. Não abrir PR de homologação, não solicitar review de Michele e não fazer merge com esta árvore parcial. MAIN e Supabase conectado permanecem intactos.

**Próxima meta:** resolver os 10 arquivos compartilhados em cima da branch candidata, com preservação dos contratos de ambas as PRs em cada arquivo; em seguida, comparar novamente os 47 caminhos e executar os workflows de integração e jornada cross-feature sobre um único HEAD.


#### Composição semântica dos 10 caminhos compartilhados e PR de integração #557 — 28/12/2026

A branch candidata foi avançada de 37/47 para **47/47 caminhos** em relação à MAIN. Os dez arquivos compartilhados foram compostos explicitamente, preservando os contratos de ambas as PRs:

1. Workflow E2E autenticado: filtro mantém cenários de alerta de preço (#546) e confirmação de e-mail/first-touch partner_ref (#549).
2. Spec E2E autenticado: cenário completo de CRUD de alerta (#546) foi anexado à jornada partner_ref (#549), mantendo correção do scrub de e-mail.
3. Detalhe do produto: preserva seleção de vídeo por `duration_seconds` (#546) e sincronização de favoritos ligada à sessão/conta (#554).
4. VideoPlayer: controles nativos acessíveis, rótulos dinâmicos e foco visível (#555), sem animação de pulso (#550).
5. Feed de vídeos: preserva isolamento e refresh resiliente de vídeos salvos (#550), somando autoria aprovada e rótulos de plataforma (#552), sem pulso de estreia.
6. E2E de Story: jornada do visualizador com navegação entre dois Stories (#555) e ciclo real de expiração/timeout/cleanup (#551).
7. Contratos Story: testes de expiração e filtros públicos (#551) somados a viewer, navegação, CTA e playback acessível (#555).
8. ContinueBrowsing: guardas de sessão/conta e proteção contra respostas atrasadas (#553), incluindo eventos de produto RUBI Store e Story (#555).
9. Contratos de histórico/favoritos: isolamento de histórico (#553) e mutações de favorito vinculadas a expectedUserId (#554), mantendo verificações de Story.
10. Rota History: isolamento e fail-closed de #553 com eventos `RUBI_STORY_VIEWED` e resolução de produto HUB.

Os commits foram criados sequencialmente na branch candidata com parent chain explícita; a comparação com MAIN confirma **47 arquivos**, 11 commits, 1.686 adições e 218 remoções, sem atraso em relação à MAIN. A PR de integração técnica #557 foi aberta como Draft para disparar os gates em um único HEAD: https://github.com/Lucaseagles/blank-canvas-project/pull/557. O GitHub confirmou `mergeable=true` após recalcular a PR.

**Estado do CI integrado:** ainda não há workflows reportados para o HEAD da #557 no momento deste registro. Portanto, a composição semântica está montada, mas ainda não foi validada por build/replay integrado. A #555 individual está verde no HEAD `846ed9d...` com quatro workflows e evidência 22/22, 0 unexpected/skipped/flaky.

**Limites mantidos:** #557 é somente uma PR de integração para CI, está Draft e explicitamente marcada NÃO APROVAR/NÃO MERGEAR. Não encaminhar ainda à Michele. Acessibilidade manual e jornada cross-feature ainda precisam de evidência. Nenhuma PR filha foi mergeada; MAIN e Supabase conectado permanecem intactos.

**Próxima meta:** acompanhar o CI da #557 no HEAD exato; corrigir incompatibilidades reais que aparecerem; depois executar/confirmar jornada cross-feature Creator Studio → aprovação → vídeo multi-catálogo → Story → histórico/favoritos → checkout permitido e QA manual de acessibilidade. Só então montar pacote de revisão formal da Michele.


#### CI integrado inicial da PR #557 — 28/12/2026

No HEAD candidato `0204e771738586dc413c2cf7e114afec2d06d994`, GitHub iniciou seis workflows de PR. No último snapshot: Production Schema Snapshot Audit (`52378361839`) e RUBI notification integrity (`52378361751`) concluíram com sucesso; Four Profiles E2E (`52378361795`), Sprint 33 QA (`52378361616`), Hub V1 Integration QA (`52378361821`) e Browser QA (`52378361617`) permanecem em execução. Jobs ativos não reportaram falhas até esse snapshot. Não inferir aprovação integrada até os quatro restantes concluírem.

A PR #557 continua Draft e mergeable, criada somente para integração técnica. A revisão manual de acessibilidade e a jornada cross-feature completa ainda não foram executadas nesse merge ref. Não solicitar revisão Michele nem mergear.


#### CI integrado da PR #557 concluído — evidência same-HEAD — 28/12/2026

No HEAD integrado `0204e771738586dc413c2cf7e114afec2d06d994`, os seis workflows da PR #557 concluíram com sucesso: Production Schema Snapshot Audit (run `52378361839`), RUBI notification integrity (`52378361751`), Browser QA — Public + Guest Guards (`52378361617`), Hub V1 integration QA (`52378361821`), Sprint 33 QA (`52378361616`) e Four Profiles E2E (`52378361795`). O job autenticado local encerrou com sucesso, incluindo migrations/smokes em Supabase descartável, E2E mobile/desktop, publicação dos artefatos sanitizados e descarte do banco local.

O artefato `rubi-local-e2e-sanitized-evidence` (ID `18085691157`) foi baixado e inspecionado: **25 esperados, 0 inesperados, 0 skipped e 0 flaky**. Casos comprovados incluem CRUD de produto Master visível no Store, confirmação de e-mail com `partner_ref` e retorno ao produto após onboarding, ciclo de alertas de preço (criar, duplicidade, editar, pausar, retomar e excluir), quatro perfis em mobile/desktop, bloqueio de não-Owner, filtros de origem de catálogo, privacidade de interesses recentes e Story aprovado → produto → limite HTTPS autorizado, incluindo expiração real e ocultação de revisão obsoleta.

**Decisão:** CI automatizado integrado da árvore candidata está verde no mesmo SHA. Isso não equivale à aprovação final da Copy 2/9. Permanecem abertos: QA manual de acessibilidade (teclado, leitor de tela, contraste e captions/transcrição), revisão funcional/visual completa e confirmação das lacunas de contrato já registradas (incluindo conversa comprador-vendedor e limites de pré-checkout parceiro/Kairos). As 11 PRs filhas seguem Draft, sem reviews formais e sem merge; #557 segue Draft. Nenhuma alteração foi feita na MAIN nem no Supabase conectado. Não solicitar aprovação final nem mergear até fechar as pendências e obter review formal de Michele.


#### Reauditoria read-only do contrato comprador–vendedor — 28/12/2026

Consulta somente leitura ao catálogo `information_schema.columns` do Supabase conectado confirmou que `products` não possui `seller_id`/identidade de vendedor; `hub_products` referencia `supplier_id`, e `hub_suppliers` contém nome/modo de fulfillment, mas não há tabela de conversa/mensagens comprador–vendedor no catálogo consultado. A tabela existente `support_conversations` pertence ao suporte genérico e armazena mensagens JSONB por `user_id`; ela não identifica produto, vendedor, tipo de perfil, pedido ou transferência entre vendedores/parceiros. A rota de produto Marketplace informa o consumidor para conferir vendedor/entrega no destino externo, mas não oferece conversa interna com o vendedor.

**Decisão:** a conversa comprador–vendedor não pode ser considerada entregue pelo balão de suporte existente. É uma lacuna funcional real que exige contrato próprio (identidade do vendedor/supplier, conversa vinculada ao produto e ao comprador, mensagens, políticas RLS, trilha de auditoria, moderação/transferência e UI “Falar com vendedor”), sem reutilizar indevidamente `support_conversations` nem inventar vendedor de marketplace externo. A implementação precisa ser planejada como trabalho adicional antes de declarar 100% se esse requisito permanecer no aceite da Copy 2. Consulta foi somente leitura; nenhuma escrita no Supabase conectado.


#### Reauditoria pós-integração #557 — rastreabilidade das PRs filhas — 28/12/2026

A consulta atual ao GitHub confirmou que #557, #559, #562 e #565 estão merged. As PRs #545–#556 permanecem abertas e em Draft. A listagem de reviews formais retornou zero submissões em cada uma das PRs #545–#556; não há aprovação formal registrada nesta consulta.

Foi feita comparação dos patches de #546–#556 com os patches da PR de integração #557:
- **Correspondência integral dos patches de todos os arquivos:** #547 (5/5), #548 (3/3) e #556 (6/6).
- **Arquivos presentes na consolidação, mas com patch diferente em um ou mais arquivos:** #546 (3/3 arquivos compartilhados; 0 patches idênticos), #549 (3/3; 1 idêntico), #550 (6/6; 4 idênticos), #551 (8/8; 6 idênticos), #552 (3/3; 2 idênticos), #553 (3/3; 2 idênticos), #554 (8/8; 6 idênticos) e #555 (9/9; 6 idênticos).

Interpretação: a comparação prova correspondência exata dos patches indicados e presença de todos os caminhos de arquivo na consolidação; para os arquivos com patches diferentes, a igualdade não foi demonstrada e é necessária inspeção de conteúdo/semântica antes de classificar a filha como integralmente incorporada. Não fazer merge ou fechar PR com base apenas em sobreposição de caminhos.

**Estratégia de validação vigente, substituindo instruções históricas incompatíveis:** por decisão do usuário, não iniciar Supabase Local, Supabase Branching ou banco remoto de teste. Não aplicar migrations nem executar DDL/DML no Supabase conectado/produção. Usar análise estática, testes sem banco e contratos automatizados que não dependam de banco; auditorias do schema conectado somente read-only. Qualquer requisito que dependa de execução real de PostgreSQL/RLS deve permanecer explicitamente não comprovado até haver método/ambiente autorizado pelo usuário. Resultados históricos de Supabase Local permanecem apenas como registros históricos e não devem ser repetidos ou apresentados como validação atual.

**Próxima ação:** concluir a inspeção semântica dos arquivos divergentes dos oito PRs listados, classificar cada filha como incorporada, parcialmente incorporada ou ainda necessária; depois atualizar o pacote de revisão. Nenhuma PR filha deve ser promovida para revisão formal ou merge sem essa classificação e sem aprovação humana registrada.


#### Resultado da inspeção semântica dos oito casos com patches divergentes — 28/12/2026

A inspeção foi feita comparando patches das PRs filhas com a composição #557 e verificando a presença dos contratos/trechos relevantes na árvore atual de `main`. Resultado:

| PR filha | Conclusão de conteúdo na main | Evidência/limite |
|---|---|---|
| #546 — alertas de preço | **Incorporada em conteúdo** | O teste de ciclo de alertas e o campo `duration_seconds` estão presentes na árvore atual. O workflow legado que executava Four Profiles com Supabase Local foi arquivado pela consolidação; não repetir esse E2E sob a política vigente. |
| #549 — cross-login | **Incorporada em conteúdo** | Contratos e cenário de `partner_ref`/first-touch estão presentes na árvore atual. A jornada completa de navegador não deve ser declarada revalidada sem um método sem banco autorizado. |
| #550 — vídeos salvos | **Incorporada em conteúdo** | Patches de SavedVideosSection e contratos de sessão/playback coincidem; VideoPlayer e rota de vídeos foram compostos com alterações das PRs #555 e #552. |
| #551 — expiração de Stories | **Incorporada em conteúdo** | Migration e funções de expiração coincidem; E2E/contrato Story foi composto com viewer e navegação da #555. Execução de banco local histórica não será repetida. |
| #552 — autoria de criadores | **Incorporada em conteúdo** | Contratos e funções de autoria coincidem; rota de vídeos foi composta com isolamento/refresh da #550. |
| #553 — histórico | **Incorporada em conteúdo** | ContinueBrowsing e rota History mantêm os contratos; teste de eventos foi composto com favoritos da #554 e Story da #555. |
| #554 — favoritos | **Incorporada em conteúdo** | Componentes, hooks e rota de favoritos coincidem; produto e teste de eventos foram compostos com #546 e #553. |
| #555 — viewer de Stories | **Incorporada em conteúdo** | Componentes de Stories e player acessível coincidem; E2E/contratos foram compostos com expiração da #551 e histórico da #553. |

**Síntese de rastreabilidade:** as onze PRs filhas #546–#556 têm seus caminhos de arquivos representados na consolidação #557. Os patches de #547, #548 e #556 são integralmente idênticos; os outros oito foram compostos em arquivos compartilhados e os contratos funcionais descritos acima foram localizados na árvore atual da main. Assim, a auditoria de conteúdo não identificou, nesta rodada, uma PR filha com arquivo exclusivo ausente da consolidação.

**Distinção obrigatória:** “incorporada em conteúdo” não significa “revisada individualmente pela Michele”, nem significa que os testes dependentes de Supabase foram reexecutados. A estratégia vigente proíbe Supabase Local/Branching e qualquer escrita no banco conectado. Os resultados históricos de E2E local não são evidência nova e não serão repetidos. Permanecem sem comprovação atual as partes que exigem execução real de PostgreSQL/RLS e jornadas autenticadas que dependam de banco.

**Decisão operacional:** nenhuma das PRs filhas #546–#556 precisa de merge adicional nesta rodada com base no conteúdo já incorporado pela #557. Mantê-las abertas até a decisão humana sobre encerramento/revisão; não fazer merges redundantes. #545 continua sendo a PR de documentação/orquestração e deve receber revisão formal própria. A auditoria de conteúdo desta meta está concluída; a validação sem banco e o pacote de revisão formal são metas separadas.


---

## Aditivo de governança e validação — 29/12/2026

Este aditivo é a referência operacional vigente e **substitui qualquer instrução anterior incompatível** registrada no histórico deste documento.

### Política obrigatória de ambiente (vigente)
- Não iniciar Supabase Local, Supabase Branching ou qualquer banco remoto de teste.
- Não executar migrations, DDL, DML, grants, policies, alterações de Storage ou qualquer escrita no Supabase conectado/produção.
- Não executar nem exigir workflows cujo caminho de execução inicialize Supabase Local ou aplique migrations em banco. Resultados históricos desses workflows são somente histórico; não constituem validação nova.
- Priorizar análise estática, TypeScript, ESLint, build, testes unitários/contratuais sem banco, inspeção de código e auditorias read-only do schema conectado.
- Toda propriedade que dependa de execução real de PostgreSQL, RLS, grants, Storage ou jornada autenticada com persistência permanece **não comprovada** enquanto não existir método sem banco autorizado ou autorização expressa para outro ambiente.
- É proibido enfraquecer cenários, reduzir asserções/timeouts, ocultar falhas ou usar `continue-on-error` para obter sinal verde.

### Situação verificada da Sprint Mãe #545
- PR: https://github.com/Lucaseagles/blank-canvas-project/pull/545
- Branch: `sprint/copy-2-mother-04-05-06-20261228`
- HEAD consultado: `692d934fcbbf20626277bbcd9ee4aad63babd762`.
- Diff atual contra `main`: somente `docs/roadmaps/copy-2-sprint-mother-04-05-06.md` (787 linhas adicionadas no snapshot consultado).
- Comparação de refs reportou `diverged` (48 commits à frente e 67 atrás), mas a API da PR reportou `mergeable=true`. Não houve sincronização/rebase nesta rodada; não inferir que a divergência histórica foi reconciliada.
- A PR permanece aberta e Draft. A consulta de reviews retornou zero submissões. Não existe aprovação formal da Michele registrada.
- No HEAD consultado, o workflow **Sprint 33 QA** (run `52418697263`) concluiu com sucesso: job `qa`, incluindo geração/verificação de rotas, regressões contratuais listadas no workflow, TypeScript, ESLint e production build. Esse resultado valida o pipeline executado nesse SHA, mas não valida runtime PostgreSQL/RLS, Storage, E2E autenticado nem QA visual/manual.
- O workflow não é evidência de que todos os gates da Copy 2 estejam verdes. Nenhum outro gate deve ser presumido.

### Classificação honesta do estado
- Rastreabilidade do conteúdo das onze PRs filhas #546–#556 na consolidação #557: concluída na inspeção documental/semântica descrita acima; não equivale a review formal nem a reexecução de testes.
- CI sem banco disponível no HEAD atual da #545: Sprint 33 QA verde.
- Validação runtime de PostgreSQL/RLS/grants/Storage e fluxos autenticados persistidos: não comprovada sob a política atual.
- QA visual e acessibilidade manual mobile/desktop: pendente.
- Review formal da Michele e decisão humana sobre PRs filhas: pendentes.
- Aprovação global e conclusão 100% da Copy 2/9: **não aprovadas**.

### Próxima sequência obrigatória
1. Corrigir a sincronização da branch/documentação sem descartar conteúdo nem fazer force-push; se a ferramenta disponível não permitir sincronização segura, registrar o bloqueio em vez de simular sucesso.
2. Executar apenas workflows/testes comprovadamente sem Supabase Local/Branching e sem escrita no banco, no HEAD exato após cada alteração.
3. Preparar matriz por pilar/requisito com evidência, tipo de teste, SHA, limite de prova e pendência.
4. Encaminhar para revisão formal somente quando a PR estiver sincronizada, diff revisado e gates aplicáveis verdes; não presumir que conta bot represente a Michele humana.
5. Não fazer merge, fechar PR filha ou declarar a Copy 2 concluída sem aprovação formal e evidências exigidas.


---

## Meta seguinte — CI same-HEAD e matriz de integração das filhas (29/12/2026)

### CI da Sprint Mãe #545 — resultado final
- PR: https://github.com/Lucaseagles/blank-canvas-project/pull/545
- SHA validado: `d8416f4b2c1c9f7e78920359dffb2d267ca26e32`.
- Workflow: **Sprint 33 QA**, run [#52419281342](https://github.com/Lucaseagles/blank-canvas-project/actions/runs/52419281342).
- Conclusão: **success**.
- Etapas finais concluídas com sucesso: TypeScript, ESLint e Production build. As regressões de contrato e auditoria executadas antes dessas etapas também concluíram com sucesso.
- Escopo da prova: pipeline sem banco definido em `.github/workflows/sprint-33-qa.yml`; não executa runtime PostgreSQL/RLS, Storage, nem Four Profiles E2E autenticado. Não estender a conclusão além do que o workflow executou.

### Matriz atual das PRs filhas #546–#556
A inspeção semântica anterior confirmou que os caminhos e contratos das onze filhas estão representados na consolidação #557, sem arquivo exclusivo pendente identificado. A situação de governança consultada nesta meta é:

| PR filha | Estado GitHub consultado | Review formal | Situação de conteúdo na consolidação | Decisão desta meta |
|---|---|---|---|---|
| #546 — alertas de preço | aberta, Draft | nenhuma | incorporado/composto na #557 | não fazer merge redundante; aguardar decisão humana |
| #547 — Social Proof opt-out | aberta, Draft | nenhuma | patch integralmente idêntico na #557 | não fazer merge redundante; aguardar decisão humana |
| #548 — ACL pré-checkout | aberta, Draft | nenhuma | patch integralmente idêntico na #557 | não fazer merge redundante; aguardar decisão humana |
| #549 — contrato cross-login | aberta, Draft | nenhuma | incorporado/composto na #557 | contrato estático não substitui E2E autenticado |
| #550 — sessão de vídeos salvos | aberta, Draft | nenhuma | incorporado/composto na #557 | não fazer merge redundante; runtime de sessão permanece limitado |
| #551 — ciclo de expiração Story | aberta, Draft | nenhuma | incorporado/composto na #557 | não fazer merge redundante; runtime de expiração/RLS permanece limitado |
| #552 — autoria/atribuição creator | aberta, Draft | nenhuma | incorporado/composto na #557 | não fazer merge redundante; aguardar decisão humana |
| #553 — isolamento do histórico | aberta, Draft | nenhuma | incorporado/composto na #557 | contrato não substitui persistência/troca de conta em runtime |
| #554 — isolamento de favoritos | aberta, Draft | nenhuma | incorporado/composto na #557 | contrato não substitui persistência/troca de conta em runtime |
| #555 — viewer/navegação Story | aberta, Draft | nenhuma | incorporado/composto na #557 | QA visual/manual e runtime permanecem distintos |
| #556 — associação vídeo→HUB | aberta, Draft | nenhuma | patch integralmente idêntico na #557 | não fazer merge redundante; aguardar decisão humana |

**Nota de leitura:** as PRs filhas permanecem abertas/Draft e nenhuma recebeu review formal na consulta desta meta. Seus estados de mergeabilidade variam; isso não muda a conclusão de que os conteúdos foram incorporados na #557. Não fechar, mergear ou marcar como aprovadas sem decisão humana. A conta bot que participou de integrações anteriores não é presumida como a Michele humana.

### Estado global atualizado — Pilares 04, 05 e 06
| Dimensão | Resultado | Evidência/limite |
|---|---|---|
| Sincronização da Sprint Mãe #545 | **Concluída** | 0 commits atrás da main; diff restrito ao documento |
| CI Sprint 33 QA da #545 | **Verde** | run #52419281342, SHA `d8416f4b` |
| Rastreabilidade das onze filhas na #557 | **Concluída na inspeção documental/semântica** | não equivale a review individual |
| Reviews formais Michele nas filhas e #545 | **Pendente** | nenhuma review encontrada nesta consulta |
| Runtime PostgreSQL/RLS/grants/Storage | **Não comprovado nesta estratégia** | sem banco de teste; produção somente read-only |
| Four Profiles E2E autenticado atual | **Pendente** | não substituir por teste estático |
| QA visual e acessibilidade manual mobile/desktop | **Pendente** | requer homologação visual real |
| Integração/fechamento formal das filhas | **Pendente de decisão humana** | evitar merges redundantes e fechamento automático |
| Aprovação 100% da Copy 2/9 | **Não aprovada** | gates e reviews acima ainda pendentes |

### Próxima meta obrigatória
1. Fazer revisão visual/manual mobile e desktop com evidência capturada e critérios de acessibilidade; não inventar capturas ou declarar inspeção sem acesso à interface.
2. Obter review formal da Michele nas PRs pertinentes, respeitando sua decisão e os comentários solicitados.
3. Resolver as pendências de runtime somente por estratégia explicitamente autorizada e compatível com a proibição de Supabase Local/Branching e escrita em produção.
4. Revalidar checks no HEAD final depois de qualquer mudança; não reaproveitar status de SHA anterior.
5. Só então propor fechamento das filhas já incorporadas, integração final da documentação e conclusão da Copy 2/9.

**Resultado desta meta:** CI sem banco da Sprint Mãe aprovado no SHA informado e matriz de governança atualizada. A Copy 2/9 continua em andamento; não declarar 100% nem iniciar a Copy 3/9.
