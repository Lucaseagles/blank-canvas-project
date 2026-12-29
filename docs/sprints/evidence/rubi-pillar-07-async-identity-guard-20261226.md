> **Reconciliação de continuidade — 29/12/2026**
>
> Esta documentação foi reconstruída sobre a `main` atual (`113c8d25ee42ee3ebc3fa0a960090ee37c26a048`). O conteúdo histórico abaixo é preservado para rastreabilidade, mas snapshots, estados de PR, SHAs e resultados de workflows registrados nas datas anteriores não representam o estado atual automaticamente.
>
> **Estado operacional atual:** foco exclusivo no consumidor final. As pendências independentes identificadas são #569 (Navbar/identidade/Comprar), #570 (Feed: erro versus catálogo vazio), #571 (Preview QA dos Pilares 01–03) e a presente trilha documental de fechamento. #569 e #570 têm quatro workflows verdes no mesmo SHA de cada PR, mas ainda aguardam revisão independente. #571 teve uma falha de contrato no relatório de evidências; a correção explicita que acessibilidade manual permanece NÃO homologada. O pilar 07 e os demais itens só recebem crédito quando houver evidência atual permitida, revisão e revalidação na main.
>
> **Política vigente:** não usar Supabase Local/Branching nem banco remoto de teste; não executar migrations, DDL/DML, grants, policies, deploys ou escritas no Supabase conectado/produção. Não contar workflows de SHAs antigos como evidência de um HEAD novo. Não declarar acessibilidade manual, checkout/pagamento Kairos, jornadas autenticadas ou Consumidor 100% sem provas correspondentes. Nenhuma PR deve ser integrada sem revisão formal e autorização específica.
>
> Esta atualização não declara a Copy 2/9 concluída, não aprova critérios e não autoriza merge.

---

# Pilar 07 — proteção contra respostas assíncronas após troca de conta

**PR:** https://github.com/Lucaseagles/blank-canvas-project/pull/513  
**HEAD:** `8dada265bbfab5475dfc8353977960a0b2be7443`

## Implementação
- `ContinueBrowsing.tsx` adiciona `isCurrentHistoryUser`, que confere a sessão atual via `supabase.auth.getSession()`.
- A leitura do histórico revalida a identidade após consultar itens ocultos, eventos, produtos Marketplace, produtos RUBI Store e vídeos; se a sessão mudou, interrompe o fluxo e descarta o resultado.
- A remoção de item continua gravando sob o `user_id` que iniciou a ação; depois do upsert, só invalida a query daquele usuário se ele ainda for a sessão atual.
- `rubi-consumer-history-event-contract.test.mjs` adiciona contrato para exigir essas guardas.

## Validação
- Checks disparados no mesmo SHA: Sprint 33 QA run `51991624892`, Hub V1 integration QA run `51991624994`, Four Profiles E2E run `51991625020`.
- No último polling, Sprint 33 QA e Hub V1 integration QA estavam `in_progress`; Four Profiles E2E estava `pending`. **Não aprovado ainda.**
- Pilar permanece [~]. O contrato estático não substitui teste determinístico de atraso real, logout/unmount, retry/falha e revisão independente.

## Segurança
- PR permanece Draft e não integrada. Nenhuma escrita em produção ou migration foi executada.


## Retificação de política — 28/12/2026

**Classificação:** este documento é um registro histórico de uma execução que usou Supabase Local descartável e/ou workflow que inicializa o ambiente local. Pela estratégia operacional vigente, essa execução não é aceita como evidência de homologação atual, não concede pontos ao pilar e não autoriza review/merge. Preservado para rastreabilidade; não repetir o fluxo.

A PR #513 consta posteriormente como integrada, mas a integração não transforma automaticamente esta evidência local em homologação válida segundo a política atual. Revalidar os critérios relevantes por método permitido, sem Supabase Local, sem migrations e sem escrita no Supabase conectado/produção. Propriedades de banco/RLS e jornada autenticada persistida permanecem não comprovadas até existir alternativa autorizada.
