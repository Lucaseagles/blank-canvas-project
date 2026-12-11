# RUBI — validação por baseline, catálogo e contratos

## Decisão operacional

O replay histórico integral deixa de ser gate obrigatório de release. O workflow `.github/workflows/rubi-production-history-replay.yml` permanece disponível apenas por execução manual, como ferramenta forense. Uma falha nele não invalida automaticamente os gates funcionais independentes.

## Gates de validação do candidato

1. **Hub V1 Integration QA** — build, TypeScript, ESLint, contratos de aplicação e regressões.
2. **Sprint 33 QA** — regressões de negócio e contratos transversais.
3. **RUBI Local Authenticated E2E — Four Profiles** — Supabase descartável, migrations atuais, smokes PostgreSQL e jornadas autenticadas dos quatro perfis.
4. **Production Schema Snapshot Audit** — catálogo de produção obtido com conexão dedicada read-only/TLS; registra tabelas, colunas, constraints, índices, policies, funções (sem corpos), triggers e enums.
5. **Migration release inventory** — inventário determinístico e SHA-256; não presume que toda migration com timestamp posterior esteja automaticamente pronta para produção.

## Interpretação dos resultados

- **Functional gates green** comprovam os comportamentos cobertos no HEAD testado e no banco descartável.
- **Production catalog audit green** comprova que o snapshot read-only foi coletado e classificado. Não significa que produção é idêntica ao banco local.
- **Missing prerequisite** é um bloqueio explícito para a migration que depende do objeto; não deve ser resolvido criando tabelas artificiais durante o teste.
- **Historical replay** é evidência forense complementar. Não deve ser confundido com teste de contrato, E2E ou prova de equivalência atual.

## Regra de integração

Promover somente o código cuja finalidade e gates aplicáveis estejam aprovados no mesmo HEAD. Não promover migrations que dependam de objetos ausentes em produção. Não executar DDL/DML remoto como parte da auditoria. Divergências de produção devem permanecer registradas como `approved`, `partial`, `blocked` ou `out_of_scope`, com evidência.

## Estado conhecido a investigar

A auditoria anterior identificou ausência em produção de `public.share_templates` e `public.share_card_config`, pré-requisitos da migration `20261127260000_rubi_share_studio_atomic_audit.sql`. Até que a origem e a implantação desses objetos sejam reconciliadas, essa migration permanece bloqueada para produção. Os testes locais do Share Studio não alteram esse fato.
