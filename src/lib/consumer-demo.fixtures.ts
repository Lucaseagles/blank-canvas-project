export type ConsumerDemoArea = "store" | "achadinhos";

export type ConsumerDemoProduct = {
  id: string;
  area: ConsumerDemoArea;
  name: string;
  category: string;
  priceCents: number;
  tagline: string;
  description: string;
  editorialAngle: string;
  imageUrl: string | null;
  imageStatus: "pending-approved-asset";
  commercialStatus: "fictional-demo";
  ctaEnabled: false;
};

export const consumerDemoProducts: readonly ConsumerDemoProduct[] = [
  {
    id: "store-blend-aura",
    area: "store",
    name: "Blend Aura",
    category: "Cozinha e alimentação",
    priceCents: 18990,
    tagline: "Praticidade para preparos do dia a dia",
    description: "Conceito de liquidificador compacto para ilustrar a apresentação premium da RUBI Store. Capacidade, potência, materiais e acessórios ainda precisam ser validados com fornecedor.",
    editorialAngle: "Ideias de vitaminas, molhos e preparos simples; conteúdo culinário sem promessas nutricionais ou terapêuticas.",
    imageUrl: null,
    imageStatus: "pending-approved-asset",
    commercialStatus: "fictional-demo",
    ctaEnabled: false,
  },
  {
    id: "store-organiza-glass",
    area: "store",
    name: "Organiza Glass",
    category: "Organização alimentar",
    priceCents: 7990,
    tagline: "Uma despensa visualmente organizada",
    description: "Conceito de conjunto de recipientes de vidro. Quantidade de peças, dimensões, tipo de tampa e resistência ainda dependem de ficha técnica aprovada.",
    editorialAngle: "Organização de ingredientes, planejamento de refeições e composição de uma despensa funcional.",
    imageUrl: null,
    imageStatus: "pending-approved-asset",
    commercialStatus: "fictional-demo",
    ctaEnabled: false,
  },
  {
    id: "store-thermo-move",
    area: "store",
    name: "Thermo Move",
    category: "Rotina e mobilidade",
    priceCents: 5990,
    tagline: "Hidratação que acompanha sua rotina",
    description: "Conceito de garrafa térmica portátil. Volume, composição, vedação e desempenho térmico não foram verificados e não são anunciados como especificações.",
    editorialAngle: "Rotina de trabalho, deslocamentos e organização dos itens essenciais do dia.",
    imageUrl: null,
    imageStatus: "pending-approved-asset",
    commercialStatus: "fictional-demo",
    ctaEnabled: false,
  },
  {
    id: "find-corta-facil",
    area: "achadinhos",
    name: "Corta Fácil",
    category: "Cozinha prática",
    priceCents: 3490,
    tagline: "Menos etapas na preparação",
    description: "Conceito de cortador manual para demonstrar uma ficha de produto objetiva. Lâminas, dimensões, materiais e instruções de segurança aguardam validação.",
    editorialAngle: "Demonstração de preparo e limpeza com orientações de uso seguras, sem alegar desempenho não testado.",
    imageUrl: null,
    imageStatus: "pending-approved-asset",
    commercialStatus: "fictional-demo",
    ctaEnabled: false,
  },
  {
    id: "find-fresh-bag",
    area: "achadinhos",
    name: "Fresh Bag",
    category: "Organização alimentar",
    priceCents: 2490,
    tagline: "Organização reutilizável para a cozinha",
    description: "Conceito de bolsas reutilizáveis. Material, capacidade, compatibilidade com refrigeração e recomendações de higienização dependem de confirmação do fabricante.",
    editorialAngle: "Separação e organização de ingredientes para facilitar a rotina da cozinha.",
    imageUrl: null,
    imageStatus: "pending-approved-asset",
    commercialStatus: "fictional-demo",
    ctaEnabled: false,
  },
  {
    id: "find-organiza-box",
    area: "achadinhos",
    name: "Organiza Box",
    category: "Casa e organização",
    priceCents: 2990,
    tagline: "Pequenos espaços, melhor aproveitados",
    description: "Conceito de organizadores modulares para gavetas. Medidas, quantidade, acabamento e composição ainda não foram confirmados.",
    editorialAngle: "Ideias de organização por categoria e aproveitamento de espaços domésticos.",
    imageUrl: null,
    imageStatus: "pending-approved-asset",
    commercialStatus: "fictional-demo",
    ctaEnabled: false,
  },
] as const;

export const consumerDemoCoverage = [
  { area: "Início", examples: ["Destaque editorial", "Oportunidade demonstrativa", "Coleção temática"] },
  { area: "Feed", examples: ["Conteúdo orgânico", "Produto recomendado", "Publicidade demonstrativa"] },
  { area: "Vídeos", examples: ["Demonstração", "Descoberta alimentar", "Apresentação comercial"] },
  { area: "RUBI Store", examples: ["Blend Aura", "Organiza Glass", "Thermo Move"] },
  { area: "Achadinhos", examples: ["Corta Fácil", "Fresh Bag", "Organiza Box"] },
  { area: "Busca", examples: ["Produto", "Categoria", "Necessidade"] },
  { area: "Categorias", examples: ["Alimentação", "Casa", "Beleza e cuidados"] },
  { area: "Favoritos", examples: ["Produto salvo", "Vídeo salvo", "Coleção"] },
  { area: "Histórico", examples: ["Produto visitado", "Vídeo assistido", "Continuar descoberta"] },
  { area: "Campanhas", examples: ["Sazonal", "Editorial", "Coleção temática"] },
  { area: "Benefícios e cupons", examples: ["Benefício demonstrativo", "Economia explicada", "Desbloqueio de teste"] },
  { area: "Perfil", examples: ["Dados", "Interesses escolhidos", "Atividade de teste"] },
  { area: "Compras", examples: ["Declaração simulada", "Acompanhamento ilustrativo", "Histórico de teste"] },
  { area: "Notificações", examples: ["Recomendação", "Atualização", "Benefício demonstrativo"] },
  { area: "Preferências", examples: ["Categorias", "Temas", "Controles"] },
  { area: "Gamificação", examples: ["Conquista", "Progresso", "Desafio"] },
  { area: "Indicações", examples: ["Convite", "Link de teste", "Histórico"] },
] as const;

export type ConsumerDemoSearchOptions = {
  area: ConsumerDemoArea;
  query?: string;
  categories?: readonly string[];
  allCatalogs?: boolean;
};

export function searchConsumerDemoProducts(options: ConsumerDemoSearchOptions): ConsumerDemoProduct[] {
  const normalizedQuery = (options.query ?? "").trim().toLocaleLowerCase("pt-BR");
  const selectedCategories = new Set(options.categories ?? []);
  return consumerDemoProducts.filter((product) =>
    (options.allCatalogs === true || product.area === options.area) &&
    (selectedCategories.size === 0 || selectedCategories.has(product.category)) &&
    [product.name, product.category, product.tagline, product.description, product.editorialAngle]
      .join(" ")
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedQuery)
  );
}

export type ConsumerDemoFeedItem = {
  id: string;
  format: "editorial" | "product-discovery" | "sponsored-demo";
  title: string;
  summary: string;
  topic: string;
  relatedProductIds: readonly string[];
  disclosure: string;
  mediaStatus: "real-media-pending";
};

export const consumerDemoFeed: readonly ConsumerDemoFeedItem[] = [
  {
    id: "feed-breakfast-routine",
    format: "editorial",
    title: "Um café da manhã possível para dias corridos",
    summary: "Uma pauta de inspiração com combinações simples, organização prévia e liberdade para adaptar ingredientes ao gosto e à rotina de cada pessoa.",
    topic: "Alimentação e rotina",
    relatedProductIds: ["store-blend-aura", "store-organiza-glass"],
    disclosure: "Conteúdo editorial demonstrativo; não é orientação nutricional individual.",
    mediaStatus: "real-media-pending",
  },
  {
    id: "feed-kitchen-tools",
    format: "product-discovery",
    title: "Pequenos utensílios que ajudam na preparação",
    summary: "Conteúdo de descoberta para mostrar como avaliar função, limpeza, material e segurança antes de escolher um utensílio de cozinha.",
    topic: "Cozinha prática",
    relatedProductIds: ["find-corta-facil", "find-fresh-bag"],
    disclosure: "Produtos conceituais; características técnicas ainda não verificadas.",
    mediaStatus: "real-media-pending",
  },
  {
    id: "feed-pantry-sponsored",
    format: "sponsored-demo",
    title: "Uma despensa organizada por categorias",
    summary: "Exemplo de formato comercial que apresenta uma solução de organização e explica o contexto de uso sem prometer resultado não comprovado.",
    topic: "Casa e organização",
    relatedProductIds: ["store-organiza-glass", "find-organiza-box"],
    disclosure: "PUBLICIDADE DEMONSTRATIVA — anunciante, campanha e oferta reais não definidos.",
    mediaStatus: "real-media-pending",
  },
] as const;
