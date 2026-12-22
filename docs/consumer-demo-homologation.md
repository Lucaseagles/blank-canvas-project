# RUBI Eagles — Homologação realista do consumidor final

**Status:** plano executável de homologação, iniciado em branch isolada. Este documento não representa publicação de catálogo, alteração de banco, venda, campanha ou integração em produção.

## Objetivo

Validar a experiência completa do consumidor final com conteúdo demonstrativo de alta fidelidade. Os exemplos devem representar a realidade editorial e comercial esperada do RUBI Eagles, mas nenhum dado inventado pode ser apresentado como fato real.

## Isolamento obrigatório

- Fixtures exclusivamente locais/de desenvolvimento ou em ambiente de homologação privado, acessível apenas ao Shadow Master autorizado.
- Não inserir dados demonstrativos em `products`, `hub_products`, `videos`, `video_products`, cupons reais, pedidos, vendas, comissões, aquisições ou tabelas financeiras.
- Não publicar conteúdo fictício em consultas públicas de produtos, vídeos, campanhas, notificações ou coleções.
- Não habilitar checkout, links afiliados, pagamento, frete, estoque, cupons ou promessas de entrega nos fixtures.
- Não criar colunas/tabelas de demonstração antes de provar que são necessárias e revisar schema, RLS, grants e políticas.
- Marcar cada fixture com metadado explícito de demonstração na camada de teste; a UI de homologação deve exibir “DEMONSTRAÇÃO” de forma inequívoca.
- Não simular depoimentos, avaliações, vendas, popularidade, escassez, estoque ou descontos reais.
- Interações devem ser locais e reversíveis; nenhuma ação de teste pode produzir evento comercial ou XP comercial persistente.

## Catálogo editorial inicial (conceitos fictícios)

Os preços abaixo são apenas exemplos ilustrativos de layout. Não são cotação, oferta, desconto ou preço de mercado.

### RUBI Store — apresentação premium

| ID | Produto conceitual | Preço de demonstração | Conteúdo e narrativa |
|---|---|---:|---|
| store-blend-aura | Blend Aura — liquidificador compacto | R$ 189,90 | Preparos rápidos, jarra, capacidade e limpeza; especificações marcadas como ilustrativas até validação |
| store-organiza-glass | Organiza Glass — conjunto de potes | R$ 79,90 | Organização de despensa, tamanhos e vedação; sem alegar conservação específica não comprovada |
| store-thermo-move | Thermo Move — garrafa térmica | R$ 59,90 | Rotina, transporte e praticidade; capacidade e retenção térmica aguardam validação |

Cada página deve ter galeria coerente, descrição completa, benefícios verificáveis ou explicitamente ilustrativos, ficha técnica identificada como demonstrativa, contexto de uso, perguntas frequentes de teste e CTA desabilitado com explicação de ambiente de demonstração. Não exibir preço riscado ou percentual de economia sem preço anterior verificável.

### Achadinhos — descoberta rápida

| ID | Produto conceitual | Preço de demonstração | Ângulo editorial |
|---|---|---:|---|
| find-corta-facil | Corta Fácil — cortador manual | R$ 34,90 | Pequena tarefa da cozinha, demonstração de uso e limpeza |
| find-fresh-bag | Fresh Bag — bolsas reutilizáveis | R$ 24,90 | Organização de alimentos e reutilização; materiais aguardam validação |
| find-organiza-box | Organiza Box — organizadores de gaveta | R$ 29,90 | Antes/depois cenográfico e aproveitamento de espaço, sem alegação de cliente real |

A comunicação é curta e espontânea, mas ainda informa limitações, materiais, dimensões e condições quando conhecidas. Cupom e preço promocional permanecem indisponíveis no modo fictício.

## Matriz de cobertura das abas

Cada área terá ao menos um cenário completo; a meta é três variações coerentes por área, sem criar conteúdo repetitivo apenas para preencher espaço.

| Área | Cenários mínimos | Interação verificável |
|---|---|---|
| Início | destaque editorial; oportunidade demonstrativa; coleção temática | abrir destino, busca e coleção |
| Feed | publicação orgânica; recomendação de produto; patrocinado simulado e rotulado | abrir conteúdo, salvar e seguir destino de teste |
| Vídeos | demonstração; descoberta/educação; conteúdo comercial rotulado | reproduzir mídia de teste, pausar, salvar e abrir produto |
| RUBI Store | produto premium; coleção; comparação de alternativas | galeria, detalhes e comparação |
| Achadinhos | utilidade; organização; item de rotina | filtros, detalhes e salvar |
| Busca | nome de produto; categoria; necessidade | sugestões, filtros, ordenação e estado sem resultados |
| Categorias | alimentação; casa; beleza/cuidados | navegar para resultados coerentes |
| Favoritos | produto; vídeo; coleção | adicionar/remover e persistência somente no sandbox |
| Histórico | produto; vídeo; continuar descoberta | abrir item, remover e limpar sandbox |
| Campanhas | sazonal; editorial; seleção temática | ver regras e destino sem falsa urgência |
| Benefícios/cupons | benefício ilustrativo; economia explicada; desbloqueio de demonstração | mostrar inelegibilidade para uso real; copiar código desabilitado |
| Perfil | dados; interesses escolhidos; atividade de teste | editar preferências locais e revisar privacidade |
| Compras | declaração de compra simulada; acompanhamento demonstrativo; histórico ilustrativo | estados “não é pedido” e “não é venda confirmada” |
| Notificações | recomendação; atualização; benefício demonstrativo | marcar como lida apenas no sandbox |
| Preferências | categorias; temas; controles | alterar e reverter preferências locais |
| Gamificação | conquista; progresso; desafio | pontos de demonstração sem XP comercial |
| Indicações | convite; link de teste; histórico | copiar URL fictícia não funcional e explicar indisponibilidade |

## Conteúdo e mídia

- Uma imagem de produto não substitui vídeo. Os cenários de vídeo precisam de arquivo de vídeo de teste hospedado em fixture local ou mídia autorizada.
- Cada vídeo terá título, descrição, roteiro, capa, duração real da mídia, associação de produto e indicação de natureza editorial/comercial.
- Publicidade de teste recebe rótulo “Publicidade demonstrativa” ou “Patrocinado — demonstração”.
- Conteúdo alimentar prioriza ideias de refeições, combinações, praticidade e organização. Não atribuir benefícios clínicos, emagrecimento ou resultados nutricionais sem base.
- Imagens devem ser específicas ao produto/conteúdo, com direção de arte consistente, sem usar imagens genéricas incompatíveis com o item.

## Jornadas integradas de aceitação

1. Início → Feed → produto → Favoritos → Histórico.
2. Vídeos → demonstração → produto relacionado → Store.
3. Busca por necessidade → categoria → comparação de alternativas → Achadinhos.
4. Conteúdo alimentar → ideia de refeição → itens relacionados → lista/coleção.
5. Conteúdo patrocinado → rótulo visível → destino demonstrativo; sem clique comercial real.
6. Perfil → preferências explícitas → recomendações explicáveis; nenhum interesse inferido sem base autorizada.
7. Compra demonstrativa → acompanhamento claramente não financeiro; nenhuma venda confirmada, receita ou comissão.

## Estados obrigatórios por tela

- carregando/skeleton;
- conteúdo com um e três exemplos;
- vazio com orientação útil;
- erro recuperável com ação de tentar novamente;
- conteúdo indisponível ou mídia quebrada;
- visitante sem login e consumidor autenticado;
- tela pequena/mobile e desktop;
- teclado, foco visível, leitor de tela e contraste;
- toque repetido, operação lenta e navegação de retorno.

## Critérios de aprovação

- A origem de cada dado é identificável: fixture de homologação ou dado real autorizado.
- A experiência demonstra coerência entre abas e não apenas cartões isolados.
- Catálogos `products` e `hub_products` permanecem distintos.
- Conteúdo de vídeo só aparece como reproduzível quando há mídia válida.
- Não há alegação comercial não comprovada.
- Nenhum dado ou evento de demonstração chega aos relatórios reais.
- Todas as ações de teste são reversíveis e não alteram produção.
- Acessibilidade, responsividade, carregamento, erro e vazio passam por testes.
- A troca futura de fixture por dado real não exige reconstruir a interface nem relaxar controles de autorização.

## Próxima sequência técnica

1. Mapear rotas, componentes, tipos e consultas efetivamente usados em cada aba na branch base.
2. Identificar o mecanismo de testes/fixtures já existente e escolher isolamento compatível; não inventar uma flag de produção.
3. Construir fixtures tipadas e componentes de homologação sem conexão ao banco comercial.
4. Implementar a navegação/jornadas e mídia de teste.
5. Executar testes unitários, contratos, build, lint e E2E; registrar o SHA exato.
6. Revisar o diff e abrir PR separada para revisão. Não fazer merge nem deploy sem autorização explícita.

**Limite:** este contrato não autoriza alteração de produção, migration, seed público, publicação, pagamento ou reconciliação financeira.
