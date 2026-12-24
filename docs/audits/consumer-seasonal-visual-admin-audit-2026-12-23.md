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


## 8. Auditoria ampliada — experiência completa do consumidor final

Esta ampliação percorre a estrutura global e as rotas centrais do consumidor. O objetivo é que o futuro pacote visual tenha alcance transversal, sem confundir mudança de aparência com mudança de lógica, catálogo ou permissão.

### 8.1 Casca global e navegação

| Elemento | Evidência no código | Lacuna visual sazonal |
|---|---|---|
| Casca global | `src/routes/__root.tsx` monta Navbar, Footer, BottomNav, popups e suporte flutuante; o documento raiz define `html.dark` e `theme-color` | Não há evidência de um único contrato de campanha aplicado à casca inteira; a classe global e o meta theme-color precisam ser tratados com fallback e preview. |
| Navbar | `src/components/layout/Navbar.tsx` consome identidade pública e reúne busca, loja, favoritos, notificações e menu | Não há prova de tokens sazonais centralizados para logo/nome, fundo, bordas, estados ativos e menu mobile. |
| Bottom navigation | `src/components/layout/BottomNav.tsx` define cinco destinos fixos: Início, Feed, Vídeos, Favoritos e Perfil | Ícones, rótulos, superfícies, destaque e safe-area precisam permanecer legíveis e consistentes em cada preset. |
| Footer | Montado na casca global | Deve entrar na prévia de página longa; não foi comprovado editor sazonal próprio. |
| Suporte e popups | Montados na casca global | Campanha não pode encobrir o suporte, consentimentos, avisos, controles de fechar ou ações críticas. |

### 8.2 Rotas e superfícies públicas

| Área / rota | Composição identificada | O que a central visual deve permitir |
|---|---|---|
| Home `/` | Hero, identidade da marca, feed personalizado, categorias, banners, ofertas, seções Store, movimentos aprovados e merchandising sazonal | Preview completo e edição coordenada do hero, ordem/visibilidade de módulos permitidos, fundos, tipografia, banners e destaques. |
| Feed `/feed` | Hero de experiência, entrada da Store, navegação para vídeos, guia de conversão, prateleira demo, movimentos e cards de produto | Preset de feed, cabeçalho, módulos editoriais e cards; preservar personalização, origem e dados de cada produto. |
| Vídeos `/videos` | Feed vertical, player, marcos sociais, produtos vinculados, salvar/compartilhar e prateleira de demonstração | Skin de player, fundo, controles, overlays, etiquetas e cartões relacionados; nunca alterar vídeo, vínculo, métricas ou direitos por efeito visual. |
| Categorias `/categories` | Busca, filtros, categorias e cartões | Variação visual de tiles, ícones/imagens, estados de filtro e cabeçalho; taxonomia, IDs, contagens e filtros permanecem intactos. |
| Ofertas do dia `/deals` | Cabeçalho, filtros visuais e grade de produtos | Tema de campanha e destaques editoriais sem mudar preço, desconto, disponibilidade ou ordenação comercial. |
| Ofertas `/offers` | Vitrine de ofertas e produtos em destaque | Identidade visual e estados responsivos sem alterar regras comerciais. |
| Em alta `/trending` | Métricas de interesse e ProductCard | Estilo do cabeçalho, badges e cards sem manipular ranking ou sinais de engajamento. |
| Busca `/search` | Busca, sugestões e resultados | Estados vazio/carregando/erro, filtros, chips e resultados responsivos. |
| Favoritos `/favorites` | Cabeçalho próprio, vídeos salvos e produtos favoritos | Aplicar tema sem quebrar estado autenticado, listas, ações ou mensagens vazias. |
| Histórico `/history` | Produtos e vídeos vistos, estados e ações de histórico | Tema de lista, linha temporal, estados vazios e controles; não alterar privacidade nem apagar registros. |
| Alertas `/alerts` | Alertas de preço, notificações e abas | Estilizar abas, estados lido/não lido, cartões e avisos sem modificar alertas ou preferências. |
| Perfil `/profile` | Dados, preferências, gamificação, atividade, loja/perfil e configurações | Identidade sazonal sem alterar preferências pessoais, autenticação, dados ou consentimentos. |
| RUBI Store `/hub-shop` | Catálogo próprio, categorias de interesse, busca/ordenação, Stories, prateleiras e seções | Tema da loja, hero, navegação interna, filtros, cartões e módulos editoriais. Preservar a separação entre `hub_products` e `products`. |
| Produto RUBI Store `/hub-product/$productId` | Detalhe, vídeos, favoritos, pré-checkout, movimentos, sugestões, Stories e prova de atividade | Preview do detalhe e seus estados; identidade visual não pode alterar checkout externo, preço, estoque, atribuição ou prova de compra. |
| RUBI Stories | `RubiStorefrontStories` exibe vídeos aprovados, capa, título, produto e preço | Tema do trilho e dos cards, moldura e elementos editoriais; status de aprovação, direitos e vídeo permanecem canônicos. |

**Nota de cobertura:** os arquivos acima foram localizados na branch da Sprint. Esta auditoria é uma revisão estática de composição e contratos visíveis; não substitui E2E de cada rota, validação visual executada em navegador nem inspeção de todos os estados de cada componente.

### 8.3 Inconsistências visuais concretas que justificam a central

- A home contém um hero com cores e gradientes definidos diretamente no componente.
- Favoritos possui um cabeçalho com outra paleta fixa.
- O merchandising sazonal resolve paleta pelo texto do slug da coleção.
- A casca global declara tema escuro e uma cor de barra do navegador fixa.
- Categorias já têm campos de imagem/cor/ícone e editor administrativo próprio, mas isso não prova ligação com uma campanha transversal.
- Navbar e BottomNav possuem estruturas e estados próprios; não são controlados pelos editores de banner ou coleção.
- A RUBI Store possui Stories e seções próprias, com aparência distinta da área de descoberta geral.

Essas evidências indicam fragmentação visual. A central deve compor tokens e variantes compartilhados, não reescrever cada rota nem impor um tema que prejudique a leitura.

## 9. Especificação da primeira campanha: Natal RUBI 2026 — rascunho editável

**Estado correto nesta PR: especificação de campanha, não ativada e não publicada.** O objetivo é preparar um primeiro pacote que sirva de teste real para a futura central, sem afirmar que a vitrine pública já mudou.

### 9.1 Direção criativa sugerida

- Nome: **Natal RUBI — Presentes que aproximam**.
- Personalidade: neutra para todos os públicos, premium, festiva e contemporânea; preservar a identidade azul e preta do Hub Eagles e evitar excesso de elementos infantis ou poluição visual.
- Paleta aprovada como direção visual do consumidor: azul-marinho e preto como base do Hub Eagles, azul luminoso/azul-claro para destaque e interação, prata/azul-gelo para superfícies e textos, com pequenos detalhes dourados natalinos. Não usar rosa, ameixa, vinho ou verde como cores dominantes.
- Tipografia: manter famílias já aprovadas no produto; usar hierarquia editorial, sem introduzir fontes remotas arbitrárias.
- Elementos: brilho discreto, estrelas/ornamentos geométricos, fitas e molduras leves; movimento apenas sutil e sempre respeitando `prefers-reduced-motion`.
- Fotografia: presentes e produtos reais com direitos confirmados; não inventar disponibilidade, desconto ou selo de oferta.

### 9.2 Superfícies a incluir no pacote de Natal

1. Casca global: Navbar, Footer, BottomNav, fundo, superfícies e cor de navegador.
2. Home: hero natalino, banners e ordem dos módulos permitidos.
3. Feed: cabeçalho, trilhos editoriais e cards.
4. Vídeos: cabeçalho, molduras, controles e cartões de produto associado.
5. Categorias: tiles, ícones/imagens e filtros.
6. Ofertas e Em alta: cabeçalhos e destaques editoriais sem alterar sinais comerciais.
7. Busca, Favoritos, Histórico e Alertas: campos, abas, estados vazios e listas.
8. Perfil: cabeçalho, módulos visuais e gamificação, sem alterar dados pessoais.
9. RUBI Store: hero, coleções existentes, Stories aprovados, categorias e cards.
10. Produto RUBI Store: identidade do detalhe e pré-checkout, preservando integralmente o fluxo externo e seus avisos.

### 9.3 Campos editáveis que o Owner deverá receber na central futura

- Editor de identidade do consumidor: cor principal (azul de interação), azul secundário, fundo/base, superfície de painéis, texto, borda e acento sazonal; permitir escolher por seletor e/ou código HEX validado, com nomes amigáveis e amostras visuais.
- Prévia imediata da paleta em banner, apresentação do perfil, RUBI Store, painel de confiança, cards, botões, pop-ups e rodapé; mostrar contraste e alertar combinações ilegíveis.
- Escopo explícito `consumer` para que alterações não atinjam comerciantes, lojistas, parceiros ou Shadow Master.
- Salvar como rascunho, comparar com identidade padrão, publicar somente após confirmação Owner e registrar auditoria/rollback; sem CSS arbitrário nem gravação direta pelo navegador.
- Nome interno e título público da campanha.
- Rascunho / em revisão / agendada / ativa / encerrada / arquivada.
- Data/hora de início e fim, fuso explicitamente exibido.
- Prioridade e regra de conflito com outras campanhas.
- Superfícies incluídas/excluídas.
- Preset visual base e tokens permitidos por superfície.
- Referências aos banners, coleções, categorias e Stories já existentes.
- Ativos desktop/mobile, texto alternativo, foco/crop e links.
- Prévia desktop/tablet/mobile por rota e visão de jornada.
- Checklist de contraste, acessibilidade, mídia, links, conteúdo e fallback.
- Motivo da publicação, autor, revisão, histórico antes/depois e ação de rollback.

### 9.4 Limites obrigatórios da campanha

A campanha de Natal não pode criar ou alterar produtos, preço, desconto, disponibilidade, catálogo, status editorial, direitos de vídeo, identidade do usuário, consentimentos, regras de recomendação, ranking, atribuição, pré-checkout, checkout ou confirmação de pagamento. Ela controla apresentação e referências a conteúdo já existente.

### 9.5 Critérios de aceite específicos do Natal

- A campanha nasce como rascunho privado e não muda a experiência pública.
- Cada superfície incluída tem preview real em três larguras e estados de carregamento/erro/vazio.
- Ativos ausentes ou configuração inválida fazem fallback para o tema base.
- O calendário e a prioridade são determinísticos, inclusive em sobreposição.
- Publicação e rollback são operações auditadas e versionadas.
- O tema pode ser editado sem duplicar banners, coleções, categorias, Stories ou produtos.
- Testes provam que os dados e ações comerciais permanecem idênticos antes/depois da troca de skin.
- A campanha só é considerada aplicada quando houver prova de ativação no ambiente alvo e inspeção visual; esta PR não fornece essa prova.

## 10. Matriz ampliada de implementação e evidência

| Fatia | Entrega | Evidência exigida antes de aprovar |
|---|---|---|
| A — Inventário e navegação | Central única com links para editores existentes e mapa de superfícies | Revisão Owner, rotas sem duplicação, autorização server-side. |
| B — Preview | Preview real e isolado por rota/dispositivo | Testes de dados de rascunho, viewport, navegação e estados; sem publicar rascunho. |
| C — Tokens/presets | Contrato visual tipado, presets versionados e fallback | Testes de schema, contraste, escopo por superfície e ausência de CSS arbitrário. |
| D — Natal rascunho | Pacote Natal 2026 editável, privado e completo | Snapshot/preview de todas as rotas incluídas; prova de não exposição pública. |
| E — Agendamento | Ativação/expiração, prioridade e conflitos | Testes de UTC, limites de data, concorrência e sobreposição. |
| F — Auditoria/rollback | Histórico imutável e restauração como nova versão | Testes de autorização, before/after, conflito de revisão e rollback repetido. |
| G — Qualidade integrada | E2E consumer desktop/mobile/tablet, acessibilidade e regressão | Todos os gates no mesmo SHA integrado da Sprint; revisão funcional e visual. |

## 11. Pontos ainda não autorizados ou não comprovados

- Não foi demonstrado no código atual um armazenamento versionado de campanha global com presets, agenda e rollback; a implementação completa pode exigir novo contrato persistente e avaliação de migração.
- A Sprint atual proíbe migração/DDL e alterações de produção. Portanto, não se deve improvisar persistência em tabelas de configuração sem contrato aprovado nem usar localStorage como fonte de verdade de campanha pública.
- Não foi comprovado um modo de preview que substitua a campanha pública apenas na sessão administrativa. Isso precisa ser implementado e testado antes de qualquer publicação.
- Não foi realizada inspeção E2E em navegador nem verificação visual real de todos os dispositivos.
- Nenhuma campanha de Natal foi ativada nesta auditoria.

## 12. Arquivos adicionais revisados

- `src/routes/__root.tsx`
- `src/routes/index.tsx`
- `src/routes/feed.tsx`
- `src/routes/videos.tsx`
- `src/routes/categories.tsx`
- `src/routes/deals.tsx`
- `src/routes/trending.tsx`
- `src/routes/favorites.tsx`
- `src/routes/history.tsx`
- `src/routes/alerts.tsx`
- `src/routes/profile.tsx`
- `src/routes/hub-shop.tsx`
- `src/routes/hub-product.$productId.tsx`
- `src/components/layout/Navbar.tsx`
- `src/components/layout/BottomNav.tsx`
- `src/components/product/CategoryStrip.tsx`
- `src/categories/CategoriesPage.tsx`
- `src/routes/admin/categories.tsx`
- `src/components/admin/AdminSidebar.tsx`
- `src/components/store/RubiStorefrontStories.tsx`
- `src/components/store/RubiStorefrontSections.tsx`

**Conclusão ampliada:** o escopo sazonal correto é a experiência inteira do consumidor final, incluindo a casca de navegação e todas as rotas listadas, e não apenas a home ou a RUBI Store. A primeira campanha deve ser Natal RUBI 2026, preparada como rascunho editável e isolado. A ativação pública depende da implementação da camada persistente autorizada, preview seguro, publicação auditada e validação integrada; nenhum desses estados deve ser presumido.


## 11. Conferência de rotas para a central sazonal — 23/12/2026
A verificação adicional do roteamento TanStack confirmou que `/deals` existe como Ofertas do Dia e `/offers` é uma segunda superfície distinta de ofertas; ambas devem ser inventariadas separadamente. `/trending` também é uma rota própria. O histórico possui rota própria `/history`. Alertas (`/alerts`) e Perfil (`/profile`) são superfícies separadas. O suporte é montado por `SupportFloatingBubble` em `src/routes/__root.tsx`, sem rota independente. A central administrativa da PR #497 foi ampliada para mapear 18 superfícies, incluindo esse componente global; rotas com parâmetros são exibidas como padrões e não como links quebrados. A conferência é estática e ainda requer E2E visual/responsivo.


## 13. Verificação da possibilidade de editar a identidade de marca pelo painel — 23/12/2026

Foi feita leitura estática dos contratos administrativos existentes:

- `src/lib/brand-identity.functions.ts` expõe leitura pública e atualização Owner-auditada apenas do campo `display_name` da tabela `brand_identity`; não há campos de cor nesse contrato.
- `src/lib/admin-settings.functions.ts` usa um registro explícito de tabelas/campos permitidos. O registro atual não contém uma configuração canônica de tema/cores globais; o editor genérico não deve ser usado como atalho para gravar JSON arbitrário.
- O editor de categorias possui cores no escopo de tiles/categorias, não da identidade global do consumidor.
- A central `/admin/seasonal-visual` é atualmente um hub de navegação e amostra estática; o próprio componente informa que não salva nem publica um tema global.

**Conclusão:** não existe evidência suficiente de que o Owner já consiga trocar a cor principal do aplicativo inteiro pelo painel. A implementação correta exige um contrato persistente tipado e versionado, leitura pública segura, escrita exclusiva Owner no servidor, auditoria atômica, escopo `consumer`, preview isolado, validação de contraste, fallback e rollback. Não foi criada tabela, migration, RPC ou escrita em produção nesta etapa. A paleta azul-marinho/preto/azul-claro/prata/dourado permanece aplicada como direção de código nesta branch, não como tema dinâmico editável no painel.

### Critérios mínimos para a futura entrega do editor de identidade

1. Tokens nomeados e limitados: `primary`, `secondary`, `background`, `surface`, `foreground`, `mutedForeground`, `border`, `focus` e `seasonalAccent`.
2. Validação HEX/HSL no servidor, sem CSS, HTML ou classes arbitrárias.
3. Escopo e versão explícitos, começando por `consumer`; não afetar merchant, partner ou admin.
4. Preview por viewport com contraste WCAG, foco, hover, disabled, loading e reduced-motion.
5. Rascunho, comparação com tema padrão, publicação Owner-auditada e rollback como nova versão.
6. Testes de autorização, concorrência, fallback, leitura pública e isolamento entre perfis.
