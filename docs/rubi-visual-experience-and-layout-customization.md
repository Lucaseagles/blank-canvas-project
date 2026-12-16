# RUBI Eagles — Experiência visual premium e personalização de layouts

Status: direção arquitetural para implementação incremental.
Escopo: consumidor, RUBI Store, parceiros, lojistas/comerciantes e Shadow Master.
Regra: trilha transversal às sprints funcionais; não reinicia nem substitui a sequência de entrega.

## 1. Princípio de experiência
A RUBI deve parecer um ecossistema próprio de descoberta e comércio, não um painel administrativo reaproveitado para todos os públicos. Cada perfil recebe navegação, hierarquia, conteúdo, densidade e ferramentas adequadas à sua finalidade.

A qualidade visual deve ser consistente, mas não uniforme: consumidor, loja, parceiro, lojista e Shadow Master têm espaços e prioridades diferentes.

## 2. Personalização por público
### Consumidor
- Poder organizar a própria experiência dentro de opções seguras: mostrar/ocultar módulos opcionais, reorganizar blocos permitidos, escolher preferências de descoberta e ajustar densidade/visualização quando suportado.
- Poder personalizar a própria área de perfil/vitrine dentro dos limites definidos pela RUBI.
- Não pode alterar preço, disponibilidade, conteúdo oficial da loja, dados de terceiros, regras protegidas, checkout, atribuição ou componentes obrigatórios de segurança.
- Preferências são individuais; não mudam o layout de outros consumidores.

### Parceiro
- Poder personalizar a apresentação da própria vitrine, biografia, identidade permitida, ordem de coleções e criativos próprios aprovados.
- Só pode destacar produtos com grant/autorização vigente.
- Não pode editar condições comerciais, comissões acordadas, checkout oficial, prova de venda, relatórios de terceiros ou elementos globais da RUBI.

### Lojista/comerciante
- Poder configurar a apresentação do próprio espaço comercial, informações públicas autorizadas e organização de catálogos/coleções permitidas.
- Alterações comerciais e publicações obedecem a aprovação, vínculo de fornecedor e políticas vigentes.
- Não pode acessar nem alterar o espaço de outro lojista, nem os dados globais.

### Shadow Master / Owner
- Controle ampliado e exclusivo sobre identidade global, temas, tokens visuais, modelos, módulos, ordem e visibilidade por audiência, banners, coleções, mídia, campanhas, páginas oficiais e políticas de publicação.
- Pré-visualização por perfil e dispositivo, rascunho, publicação controlada, histórico de versões e rollback.
- Permissões administrativas devem continuar server-side e fail-closed. Não criar outro papel Master nem ampliar acesso por mera condição de interface.

## 3. Modelo de edição — liberdade com limites
O editor deve trabalhar com blocos/slots conhecidos e componentes registrados, não com HTML/JS arbitrário fornecido pelo usuário. Cada bloco tem identificador estável, tipo, audiência permitida, estado, propriedades editáveis com schema, origem dos dados, posição, breakpoint, regras de visibilidade e permissões para visualizar, editar, publicar e excluir.

A edição deve oferecer preview em tempo real, desfazer/refazer, salvamento de rascunho, confirmação de publicação e recuperação de versão. A experiência do usuário final deve ser simples; o Shadow Master recebe ferramentas mais profundas.

## 4. Administração de mídia
Objetivo: upload pelo celular/computador, múltiplos arquivos, prévia, seleção de capa, reordenação, recorte/ajuste, vídeos, alt text, direitos/licença, substituição e remoção controlada.

Antes de implementar, auditar buckets, policies, funções e referências já existentes no Supabase Storage. Reutilizar Storage e registros existentes quando adequados; não criar bucket, tabela ou catálogo paralelo por conveniência. Não publicar mídia sem autorização/direitos e validação de tipo/tamanho. Imagens de produto devem representar o item real e vir de fornecedor/fabricante ou fonte licenciada; artes de marca não substituem fotografia fiel do produto.

## 5. Direção visual
- Identidade RUBI própria, editorial, premium e reconhecível.
- Mobile-first, responsiva e acessível, com desktop igualmente bem resolvido.
- Hierarquia clara, tipografia consistente, respiro, contraste e componentes alinhados.
- Microinterações discretas acionadas por ação; evitar animação contínua, efeitos pesados e movimento que cause sobreposição.
- Estados completos: carregamento, vazio, erro, sucesso, indisponibilidade e conteúdo ainda não configurado.
- Performance: imagens responsivas, lazy loading onde apropriado, evitar dependências pesadas e layout shift.
- Não inventar preços, descontos, avaliações, estoque, entregas, prova social ou status comerciais.

## 6. Auditoria e implementação em fatias
1. Auditar a branch principal e PRs abertas antes de tocar em rotas compartilhadas.
2. Mapear rotas, componentes, tokens, módulos configuráveis, permissões, tabelas, funções e buckets/policies já existentes.
3. Classificar cada capacidade: integrada e comprovada; parcial; código sem integração; bloqueada por decisão; dependente de homologação real.
4. Criar uma camada comum de tokens e padrões, sem apagar identidade por perfil.
5. Evoluir consumidor e RUBI Store; depois parceiros e lojistas; por fim, console Shadow Master e editor global.
6. Implementar editor pessoal e editor administrativo com fronteiras de permissão distintas.
7. Validar build, TypeScript, lint, testes, acessibilidade automatizada e regressão visual no mesmo HEAD.
8. Deixar teste de upload real, produtos reais, direitos de mídia, contas externas e homologação hospedada para a fase final, sem fingir aprovação antecipada.

## 7. Restrições de arquitetura RUBI
- Preservar hub_products ≠ products.
- Aquisição de parceiro não é venda.
- First-touch permanece 90 dias.
- Não criar ledger, comissão, pedido, checkout, catálogo ou motor paralelo.
- Não inferir pagamento por clique, visita, UTM, redirect, retorno ou declaração.
- Não alterar migrations nem Supabase produção sem autorização explícita.
- Toda autorização é aplicada no servidor; ocultar botão não é controle de acesso.

## 8. Critério de conclusão visual
Build aprovado não significa experiência premium concluída. Cada rota relevante precisa de inspeção visual em mobile e desktop, estados de conteúdo real e vazio, foco/teclado, leitores de tela, contraste, estabilidade de layout, legibilidade, consistência e performance. Homologação humana e conteúdo comercial real permanecem na fase final.

## 9. Ajuste confirmado de acabamento visual
A direção visual deve ser minimalista e funcional. Evitar excesso de nomes de módulos, títulos promocionais, etiquetas, badges, textos explicativos, ilustrações decorativas, fundos chamativos, gradientes pesados, brilhos, efeitos de blur e animações contínuas.

- Priorizar conteúdo real (especialmente produtos) e ações essenciais; a interface não deve competir com o catálogo.
- Usar ícones pequenos e familiares apenas quando melhorarem a compreensão; manter rótulos curtos e poucos.
- Usar superfícies simples, alinhamento consistente, tipografia legível, espaços bem dimensionados e hierarquia curta.
- Microinterações discretas somente em resposta a clique, seleção ou mudança de estado; respeitar prefers-reduced-motion.
- Evitar elementos absolutos sobre textos e cards, alturas artificiais, efeitos que causem layout shift e animações que possam sobrepor nomes.
- Não adicionar ilustrações ou imagens genéricas como decoração de módulos. Quando faltar mídia real, preferir espaço limpo e fallback neutro.
- O padrão é parecer um produto de comércio maduro, rápido e organizado, não uma landing page promocional em cada tela.

Este ajuste vale para todas as rotas e perfis, inclusive consumidor, RUBI Store, parceiros, lojistas e Shadow Master. Não altera a ordem das sprints funcionais; entra como critério transversal em cada PR visual.

## 10. Abas existentes e espaços ilustrados
- Preservar as abas e rotas que já existem em cada perfil; a evolução visual não deve apagá-las, renomeá-las sem motivo nem criar abas duplicadas.
- Quando uma aba abrir uma área própria, ela pode receber uma imagem de capa ou ilustração contextual, ou uma imagem de apoio que ajude a identificar o conteúdo e dê acabamento premium.
- A imagem deve ter função: contextualizar a área, orientar a pessoa ou valorizar conteúdo real. Não inserir imagem genérica em toda aba apenas para preencher espaço.
- Se ainda não houver imagem aprovada, manter uma composição neutra e bem acabada, com espaço preparado para conectar o asset posteriormente.
- Manter dimensões, proporções, alinhamento e comportamento responsivo previsíveis; a imagem nunca deve sobrepor textos, empurrar títulos ou provocar layout shift.
- Aplicar o mesmo princípio nas áreas de parceiros e lojistas: abas existentes continuam disponíveis, com apresentação adequada ao perfil e sem copiar a mesma tela administrativa para todos.
- A administração deve permitir, quando implementada, associar ou substituir a imagem ilustrativa de cada espaço sem alterar o conteúdo funcional da aba nem exigir mudança de código para cada troca.