# Auditoria — Central visual sazonal do consumidor RUBI Eagles

**Escopo:** painel Owner/Shadow Master e experiência pública de consumidor final, incluindo RUBI Store e RUBI Stories.  
**Branch-alvo:** `sprint/consumer-premium-evolution-20261223`.  
**Estado:** auditoria técnica e contrato de evolução; não altera banco, políticas, produção nem publica campanha.

## 1. Resultado executivo

O projeto já possui peças reais para merchandising sazonal, mas elas estão distribuídas em módulos diferentes. A oportunidade não é criar um segundo editor de banners, um segundo sistema de coleções ou um novo painel genérico de configuração. É conectar os controles existentes numa experiência administrativa coerente, com prévia por dispositivo e uma camada de identidade visual de campanha que ainda não foi comprovada como configurável.

**Conclusão:** há uma base parcial aproveitável; ainda não existe evidência suficiente de uma central única capaz de controlar, programar, pré-visualizar e reverter a aparência sazonal completa de todas as superfícies do consumidor.

## 2. Inventário comprovado no código da branch auditada

| Superfície/controle | Implementação encontrada | Limite observado |
|---|---|---|
| Banners da home | `/admin/banner-preview`, `BannerCarousel`, `banners`, `createBanner` e `updateAdminSetting` | Tem agenda, posição, segmentação e dispositivo; a prévia é específica do banner e não representa a página inteira. |
| Configurações administrativas | `/admin/settings`, `SETTINGS_REGISTRY`, `rubi_update_admin_setting_audited` | Editor genérico só aceita campos explicitamente permitidos. Não equivale a um editor de identidade visual global. |
| Seções da RUBI Store | `RubiStorefrontSectionsAdmin` e `rubi_save_storefront_section_audited` | Permite destaque/coleção, produtos, ordem e janela de publicação; não controla paleta, tipografia, fundos, componentes ou layout global. |
| Stories da loja | `RubiProductStoriesAdmin`, revisão, direitos e aprovação auditada | Admin controla conteúdo e aprovação do Story; não há prova de controle de skin/tema sazonal dos Stories públicos. |
| Merchandising sazonal | `SeasonalMerchandising` e `getPublicSeasonalCollections` | A paleta é derivada de palavras no slug (`natal`, `carnaval`, fallback); não é uma configuração visual editável por campanha no painel. |
| Categorias | `CategoryStrip` na jornada pública e rota administrativa de categorias | A auditoria desta etapa não comprovou um contrato de tema sazonal de categorias conectado ao painel. |
| Loja / catálogo | `/hub-shop`, Stories, seções editoriais e catálogo Hub | A composição pública é distribuída por componentes; não há uma prévia unificada de página inteira comprovada. |

## 3. Lacunas que impedem considerar a capacidade completa

1. **Identidade visual por campanha:** não foi comprovado um registro configurável de paleta, superfícies, tipografia, estilo de borda, tratamento de imagem, selo e elementos decorativos por período.
2. **Prévia unificada:** falta uma prévia da jornada completa, não apenas de um banner ou seção isolada, com dimensões desktop, tablet e mobile.
3. **Publicação coordenada:** banner, coleção, categoria, Story e tema não estão comprovadamente agrupados num único pacote sazonal com início/fim coerentes.
4. **Rollback de campanha:** existe trilha de auditoria em mutações específicas, mas não foi comprovado um mecanismo de restaurar uma versão visual completa da campanha como unidade.
5. **Conflitos e prioridade:** falta uma regra única e visível para campanhas sobrepostas, prioridade, fallback e comportamento quando um ativo expira ou falha.
6. **Validação de ativos:** falta uma verificação unificada de dimensões, proporção, peso, HTTPS, texto alternativo, contraste, recorte mobile e destino de links antes da publicação.
7. **Story e categorias:** falta provar que os controles sazonais alcançam essas superfícies sem afetar direitos, aprovação editorial, catálogo ou regras de disponibilidade.

## 4. Direção de arquitetura recomendada

### 4.1 Campanha visual como composição, não como nova fonte duplicada

Criar uma camada administrativa de **pacote visual sazonal** que referencia os recursos canônicos já existentes, em vez de copiar seus dados:

- IDs de banners existentes;
- IDs de coleções/seções da Store existentes;
- IDs de categorias existentes;
- IDs de Stories já aprovados;
- preset visual versionado e escopo de superfície;
- janela de publicação, prioridade e estado de revisão.

A campanha deve apontar para os registros existentes. Não duplicar produtos, banners, coleções, Stories, categorias, eventos ou configurações que já tenham fonte de verdade.

### 4.2 Presets visuais limitados e seguros

Permitir tokens visuais controlados, não CSS/HTML arbitrário:

- paleta: fundo, superfície, texto, destaque e borda;
- tipografia: famílias/tamanhos dentro do conjunto aprovado;
- formas: raio e elevação dentro de limites;
- banners: mídia desktop/mobile, posição de foco e contraste;
- componentes: variantes aprovadas para hero, cards, tiles de categoria, chips e Story;
- motion: presets discretos, sempre respeitando `prefers-reduced-motion`.

Manter identidade base RUBI e limites de contraste/acessibilidade. Uma campanha não pode esconder preço, disponibilidade, origem do marketplace, informações de checkout ou avisos legais.

### 4.3 Ciclo administrativo

1. Criar rascunho sazonal.
2. Selecionar superfícies e referenciar conteúdos existentes.
3. Escolher preset e personalizar apenas tokens permitidos.
4. Pré-visualizar home, categorias, produto, Store e Story em desktop/tablet/mobile.
5. Executar checklist automático de mídia, contraste, links, datas e conteúdo.
6. Enviar para revisão/confirmar publicação como Owner.
7. Agendar ativação e encerramento; não depender de alguém entrar no painel na data.
8. Registrar antes/depois, autor, versão, horário, motivo e referências alteradas.
9. Permitir rollback para a versão anterior com nova entrada de auditoria, sem apagar histórico.

### 4.4 Regras de segurança e integridade

- Owner/Shadow Master autorizado no servidor; nunca confiar em papel, autor, preço ou estado enviados pelo cliente.
- Escrita auditada atomicamente, com controle de revisão/concorrência.
- RLS e grants existentes preservados; nada de DML direto pelo navegador.
- Sem HTML/CSS/JS arbitrário, URLs inseguras ou mídia sem direitos confirmados.
- Publicação falha fechada: se preset, ativo ou janela forem inválidos, manter a experiência base segura.
- Datas em UTC no armazenamento e exibição no fuso local explicitamente indicado.
- Campanhas sobrepostas resolvidas por prioridade explícita e previsível.
- Separar métricas de impressão/clique de venda ou pagamento; não inferir conversão financeira.
- Sem migração ou alteração de produção nesta auditoria.

## 5. Matriz de aceite para a futura implementação

| Área | Critério para ficar verde |
|---|---|
| Painel sazonal | Um ponto de entrada com status, calendário, campanhas, versões e ações permitidas. |
| Conteúdo | Referencia banners, coleções, categorias e Stories canônicos; sem duplicação. |
| Tema | Preset versionado e tokens com validação; sem CSS arbitrário. |
| Preview | Página completa e responsiva, com dados de rascunho isolados da vitrine pública. |
| Agendamento | Início/fim automáticos, prioridade determinística e fallback seguro. |
| Auditoria | Antes/depois, autor autenticado, versão, motivo e rollback auditado. |
| Acessibilidade | Contraste, teclado, alt text, reduced motion e leitura em mobile verificados. |
| Ativos | Dimensões, peso, formato, HTTPS, foco/crop, carregamento e links validados. |
| Stories | Só conteúdo aprovado e com direitos; skin não altera status editorial. |
| Categorias | Aparência sazonal sem alterar taxonomia, IDs ou regras de catálogo. |
| Testes | Unitários, server-function/RPC, concorrência, agenda, sobreposição, rollback e E2E desktop/mobile. |
| Produção | Gate separado; nenhuma implantação automática decorrente desta PR. |

## 6. Plano de execução em fatias

- **Fatia A — painel e preview:** navegação unificada, calendário/status e prévia de composição; reutilizar os editores existentes.
- **Fatia B — preset visual:** tokens sazonais validados e aplicação nas superfícies consumidoras; fallback para tema base.
- **Fatia C — publicação coordenada:** agenda, prioridade, expiração e verificação de ativos.
- **Fatia D — histórico e rollback:** versões completas, comparação e restauração auditada.
- **Fatia E — qualidade:** testes integrados, acessibilidade, E2E por dispositivo e prova de que conteúdo/catálogo/checkout não foram alterados.

Cada fatia precisa de PR, testes e revisão próprios. Não declarar a central sazonal 100% pronta enquanto todos os critérios acima não estiverem demonstrados no mesmo estado integrado da Sprint.

## 7. Arquivos de referência auditados

- `src/routes/admin/banner-preview.tsx`
- `src/routes/admin/settings.tsx`
- `src/routes/admin/hub-catalog.tsx`
- `src/components/product/BannerCarousel.tsx`
- `src/components/store/SeasonalMerchandising.tsx`
- `src/lib/seasonal-merchandising.functions.ts`
- `src/components/store/RubiStorefrontSectionsAdmin.tsx`
- `src/lib/rubi-storefront-sections.functions.ts`
- `src/components/store/RubiProductStoriesAdmin.tsx`
- `src/components/store/RubiStorefrontStories.tsx`
- `src/components/store/RubiStorefrontSections.tsx`
- `src/lib/admin-settings.functions.ts`
- `supabase/migrations/20261113120000_rubi_banner_atomic_audit.sql`
- `supabase/migrations/20261113123000_rubi_admin_setting_atomic_audit.sql`
- `supabase/migrations/20261114020000_rubi_story_storefront_writes_atomic_audit.sql`

**Conclusão de auditoria:** a base de banners, conteúdo editorial e Stories tem controles auditados importantes; a lacuna principal é a orquestração visual sazonal transversal, incluindo tema/presets, preview completo, publicação coordenada e rollback. Esta documentação não afirma que essas capacidades já estejam implementadas.
