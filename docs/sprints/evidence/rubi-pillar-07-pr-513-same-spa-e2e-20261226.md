# Evidência de execução — PR #513 / Pilar 07
**Data:** 26/12/2026  
**HEAD:** `fa20590d4330d8ec916cc719703ecdffb3ff1277`  
**PR:** https://github.com/Lucaseagles/blank-canvas-project/pull/513

## Resultado same-head
- `Hub V1 integration QA`, run `51990455887`: success.
- `Sprint 33 QA`, run `51990455899`: success.
- `RUBI Local Authenticated E2E — Four Profiles`, run `51990455879`: success.
- O job E2E concluiu todos os 73 passos, incluindo execução autenticada mobile/desktop, publicação da evidência sanitizada e descarte do Supabase local descartável.
- Artefato sanitizado `rubi-local-e2e-sanitized-evidence`, artifact `17928568655`: 18 expected, 0 unexpected, 0 skipped, 0 flaky.

## Cobertura comprovada
- Consumidor, lojista, parceiro e Master autenticando em mobile e desktop.
- Novo consumidor confirma e-mail, conclui onboarding e retorna ao Feed no login seguinte.
- Master cria/publica/edita/remove produto; não-Owner não acessa painel Master.
- Story aprovado leva ao produto correspondente e respeita o limite de navegação HTTPS do checkout externo.
- Story com revisão obsoleta não aparece ao consumidor.
- O cenário de histórico A→B→A está dentro do spec `MASTER creates, publishes, edits and unpublishes a product visible in the consumer store`: conta A visualiza item; troca para B via singleton Supabase sem reload/document navigation; aguarda consulta `analytics_events` de B e confirma que item de A não aparece; volta para A, aguarda consulta de A e confirma que o item reaparece; remove e verifica persistência após reload. IDs reais comparados aos fixtures esperados.
- A inspeção do diff confirmou a troca no mesmo browser/SPA/QueryClient. A correção de parsing substituiu regex inválida por `new URL(url).pathname === "/"`, permitindo execução real do Playwright.

## Estado e limites
- Pilar 07 permanece **[~] parcial**, não fechado: falta review independente (reviews da #513 vazias), logout/unmount, resposta atrasada, erro/retry, favoritos e histórico ponta a ponta, acessibilidade/UX e revalidação após integração autorizada na main.
- PR #513 permanece Draft e não integrada. Não houve escrita em produção, migration ou escrita no Supabase de produção.
