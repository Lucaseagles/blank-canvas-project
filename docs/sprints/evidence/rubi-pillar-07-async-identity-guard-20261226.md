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
