import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, BookOpen, Package, Sparkles, Bookmark, Clock3, Megaphone, Tag, UserRound, Bell, ShieldCheck, Gift } from "lucide-react";
import { consumerDemoFeed, consumerDemoProducts, type ConsumerDemoArea } from "@/lib/consumer-demo.fixtures";

type DemoShelfProps = { area: "feed" | "store" | "achadinhos" | "search" | "categories" | "campaigns" | "benefits" | "favorites" | "history" | "profile" | "notifications" | "preferences" | "gamification" | "referrals" | "purchases" };
const areaCopy = {
  feed: { eyebrow: "RUBI EDIT · CONTEÚDO DE EXEMPLO", title: "Inspirações para descobrir", description: "Exemplos editoriais conectam uma ideia, uma necessidade e produtos relacionados. São demonstrações, não publicações ou campanhas reais." },
  store: { eyebrow: "RUBI STORE · CONCEITOS DE PRODUTO", title: "Veja como cada coleção ganha contexto", description: "Conceitos visuais para validar a apresentação do catálogo. Não representam produtos cadastrados, estoque, preços ou ofertas disponíveis." },
  achadinhos: { eyebrow: "ACHADINHOS · DESCOBERTAS DEMONSTRATIVAS", title: "Descobertas que merecem contexto", description: "Exemplos de como apresentar utilidade, critérios de escolha e cuidados antes de comprar. Não são ofertas, preços ou produtos reais." },
  search: { eyebrow: "BUSCA · RESULTADOS DE DEMONSTRAÇÃO", title: "Veja como a busca organiza as descobertas", description: "Exemplos fictícios para testar termos, categorias e intenção de compra. Não representam produtos reais disponíveis." },
  categories: { eyebrow: "CATEGORIAS · NAVEGAÇÃO DE EXEMPLO", title: "Explore por necessidade e contexto", description: "Exemplos de organização editorial por categoria. A listagem real depende das categorias ativas e dos produtos publicados no catálogo." },
  campaigns: { eyebrow: "CAMPANHAS · CONCEITOS EDITORIAIS", title: "Temas para inspirar novas descobertas", description: "Conceitos de campanhas fictícias. Não representam descontos, patrocínios ou condições comerciais ativas." },
  benefits: { eyebrow: "BENEFÍCIOS · EXEMPLOS FICTÍCIOS", title: "Entenda como os benefícios podem aparecer", description: "Demonstrações sem códigos resgatáveis, promessas de economia ou parcerias reais." },
  favorites: { eyebrow: "FAVORITOS · PRÉVIA VISUAL", title: "Sua seleção em um só lugar", description: "Exemplos visuais não são itens salvos na sua conta e não alteram seus favoritos reais." },
  history: { eyebrow: "HISTÓRICO · PRÉVIA VISUAL", title: "Retome uma descoberta", description: "Exemplos de navegação fictícios. Não são visitas reais e não são gravados no histórico." },
  profile: { eyebrow: "PERFIL · EXEMPLO DE EXPERIÊNCIA", title: "Um espaço organizado para você", description: "Demonstração de seções do perfil. Não exibe nem modifica seus dados pessoais." },
  notifications: { eyebrow: "NOTIFICAÇÕES · EXEMPLOS", title: "Atualizações que podem ser úteis", description: "Mensagens ilustrativas, não notificações enviadas nem alertas de ofertas reais." },
  preferences: { eyebrow: "PREFERÊNCIAS · CONTROLES DE EXEMPLO", title: "Configure sua experiência", description: "Demonstração de opções. Nenhuma preferência da sua conta é alterada nesta prévia." },
  gamification: { eyebrow: "JORNADA RUBI · EXEMPLOS", title: "Conquistas e progresso ilustrativos", description: "Elementos de demonstração, sem pontos, recompensas ou progresso creditados à conta." },
  referrals: { eyebrow: "INDICAÇÕES · PRÉVIA", title: "Compartilhe a RUBI quando estiver pronto", description: "Exemplo de fluxo; nenhum convite ou indicação é criado nesta demonstração." },
  purchases: { eyebrow: "COMPRAS · EXEMPLO ILUSTRATIVO", title: "Acompanhe suas compras quando houver", description: "Estados ilustrativos. Não representam pedidos, pagamentos, entregas ou vendas reais." },
} as const;

export function ConsumerDemoShelf({ area }: DemoShelfProps) {
  const copy = areaCopy[area];
  const feedItems = area === "feed" ? consumerDemoFeed : [];
  const products = consumerDemoProducts.filter((product) => area === "search" ? true : product.area === (area === "achadinhos" ? "achadinhos" : "store"));
  const simpleExamples = {
    campaigns: [{ title: "Rotina leve", text: "Uma curadoria editorial para organizar pequenos momentos do dia." }, { title: "Casa em ordem", text: "Ideias para aproveitar espaços e organizar ambientes." }, { title: "Cozinha prática", text: "Conteúdos e utensílios para apoiar o preparo cotidiano." }],
    benefits: [{ title: "Benefício de boas-vindas", text: "Exemplo de apresentação de benefício, sem código ativo." }, { title: "Guia de economia consciente", text: "Comparação de características e condições antes de comprar." }, { title: "Vantagem da comunidade", text: "Exemplo de benefício futuro, sujeito a parceria e regras publicadas." }],
    favorites: [{ title: "Produto salvo", text: "Um item que você poderia guardar para comparar depois." }, { title: "Vídeo salvo", text: "Um conteúdo para assistir novamente." }, { title: "Coleção salva", text: "Uma seleção temática para revisitar." }],
    history: [{ title: "Produto visitado", text: "Exemplo de uma página de produto consultada." }, { title: "Vídeo assistido", text: "Exemplo de conteúdo retomado." }, { title: "Descoberta continuada", text: "Exemplo de caminho entre Feed, Store e conteúdo." }],
    profile: [{ title: "Seus dados", text: "Acesso aos dados e à segurança da conta." }, { title: "Seus interesses", text: "Categorias escolhidas para personalizar descobertas." }, { title: "Sua atividade", text: "Acesso a favoritos, histórico e preferências." }],
    notifications: [{ title: "Nova descoberta", text: "Exemplo de recomendação editorial." }, { title: "Conteúdo atualizado", text: "Exemplo de aviso quando uma publicação muda." }, { title: "Preferências respeitadas", text: "Exemplo de comunicação conforme seus controles." }],
    preferences: [{ title: "Categorias de interesse", text: "Escolha temas que deseja acompanhar." }, { title: "Privacidade", text: "Controle como sua atividade é utilizada." }, { title: "Comunicações", text: "Defina quais avisos deseja receber." }],
    gamification: [{ title: "Explorador", text: "Conceito de conquista por descobrir conteúdos." }, { title: "Organizador", text: "Conceito de jornada por salvar coleções." }, { title: "Participante", text: "Conceito de progresso em atividades disponíveis." }],
    referrals: [{ title: "Seu convite", text: "Exemplo de apresentação de link, sem link funcional." }, { title: "Convite recebido", text: "Exemplo de estado de convite." }, { title: "Ativação", text: "Exemplo de etapa, sem atribuição ou comissão." }],
    purchases: [{ title: "Aguardando confirmação", text: "Estado ilustrativo, não é pedido real." }, { title: "Em acompanhamento", text: "Exemplo de acompanhamento após confirmação externa." }, { title: "Concluído", text: "Estado ilustrativo, sem pagamento ou entrega registrada." }],
  };
  const categories = [
    { id: "cat-food", name: "Alimentação e cozinha", description: "Utensílios, preparo, organização e ideias para a rotina.", examples: "Blend Aura · Corta Fácil · Fresh Bag" },
    { id: "cat-home", name: "Casa e organização", description: "Soluções para organizar ambientes e aproveitar espaços.", examples: "Organiza Glass · Organiza Box" },
    { id: "cat-routine", name: "Rotina e mobilidade", description: "Itens de apoio para trabalho, deslocamentos e hidratação.", examples: "Thermo Move" },
  ];
  return (
    <section aria-label={area === "feed" ? "Exemplos demonstrativos do Feed" : area === "store" ? "Exemplos demonstrativos da RUBI Store" : area === "achadinhos" ? "Exemplos demonstrativos de Achadinhos" : area === "search" ? "Exemplos demonstrativos da Busca" : "Exemplos demonstrativos de Categorias"} className="space-y-5 rounded-[1.75rem] border border-dashed border-primary/35 bg-gradient-to-br from-primary/[.045] via-card to-card p-5 sm:p-7">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary"><Sparkles className="mr-1 h-3 w-3"/> DEMONSTRAÇÃO · SEM DADOS COMERCIAIS</Badge>
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-primary">{copy.eyebrow}</p>
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">{copy.title}</h2>
          <p className="text-sm leading-6 text-muted-foreground">{copy.description}</p>
        </div>
        <Link to="/hub-shop" className="inline-flex min-h-10 shrink-0 items-center gap-2 text-sm font-bold text-primary hover:underline">Abrir catálogo publicado <ArrowRight className="h-4 w-4"/></Link>
      </header>
      {area in simpleExamples ? (
        <div className="grid gap-3 md:grid-cols-3">
          {simpleExamples[area as keyof typeof simpleExamples].map((item, index) => <article key={item.title} className="space-y-3 rounded-2xl border bg-background/90 p-5"><div className="flex items-center justify-between"><Badge variant="outline">Exemplo {index + 1}</Badge><Sparkles className="h-4 w-4 text-primary"/></div><h3 className="text-lg font-extrabold">{item.title}</h3><p className="text-sm leading-6 text-muted-foreground">{item.text}</p><p className="border-t pt-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Demonstração · sem dados reais</p></article>)}
        </div>
      ) : area === "categories" ? (
        <div className="grid gap-3 md:grid-cols-3">
          {categories.map((category) => <article key={category.id} className="space-y-3 rounded-2xl border bg-background/90 p-5"><Badge variant="outline">Categoria demonstrativa</Badge><h3 className="text-lg font-extrabold">{category.name}</h3><p className="text-sm leading-6 text-muted-foreground">{category.description}</p><p className="border-t pt-3 text-xs font-semibold text-muted-foreground">Exemplos conceituais: {category.examples}</p></article>)}
        </div>
      ) : area === "feed" ? (
        <div className="grid gap-3 lg:grid-cols-3">
          {feedItems.map((item) => (
            <article key={item.id} className="flex flex-col gap-3 rounded-2xl border bg-background/90 p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2"><Badge variant="secondary">{item.topic}</Badge><BookOpen className="h-4 w-4 text-primary"/></div>
              <h3 className="text-lg font-extrabold leading-snug">{item.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{item.summary}</p>
              <p className="mt-auto border-t pt-3 text-[11px] font-medium text-muted-foreground">{item.disclosure}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-2xl border bg-background/90 shadow-sm">
              <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-primary/10 via-muted to-secondary/20"><Package className="h-12 w-12 text-primary/45"/></div>
              <div className="space-y-2 p-4">
                <div className="flex flex-wrap items-center gap-2"><Badge variant="outline">{product.category}</Badge><Badge variant="secondary">Conceito fictício</Badge></div>
                <h3 className="text-lg font-extrabold">{product.name}</h3>
                <p className="text-sm text-muted-foreground">{product.tagline}</p>
                <p className="text-xs leading-5 text-muted-foreground">{product.description}</p>
                <p className="border-t pt-3 text-[11px] font-semibold text-muted-foreground">Sem imagem aprovada, estoque, preço comercial ou checkout ativo.</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
