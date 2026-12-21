import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, BookOpen, Package, Sparkles } from "lucide-react";
import { consumerDemoFeed, consumerDemoProducts, type ConsumerDemoArea } from "@/lib/consumer-demo.fixtures";

type DemoShelfProps = { area: "feed" | "store" | "achadinhos" | "search" | "categories" };
const areaCopy = {
  feed: { eyebrow: "RUBI EDIT · CONTEÚDO DE EXEMPLO", title: "Inspirações para descobrir", description: "Exemplos editoriais conectam uma ideia, uma necessidade e produtos relacionados. São demonstrações, não publicações ou campanhas reais." },
  store: { eyebrow: "RUBI STORE · CONCEITOS DE PRODUTO", title: "Veja como cada coleção ganha contexto", description: "Conceitos visuais para validar a apresentação do catálogo. Não representam produtos cadastrados, estoque, preços ou ofertas disponíveis." },
  achadinhos: { eyebrow: "ACHADINHOS · DESCOBERTAS DEMONSTRATIVAS", title: "Descobertas que merecem contexto", description: "Exemplos de como apresentar utilidade, critérios de escolha e cuidados antes de comprar. Não são ofertas, preços ou produtos reais." },
  search: { eyebrow: "BUSCA · RESULTADOS DE DEMONSTRAÇÃO", title: "Veja como a busca organiza as descobertas", description: "Exemplos fictícios para testar termos, categorias e intenção de compra. Não representam produtos reais disponíveis." },
  categories: { eyebrow: "CATEGORIAS · NAVEGAÇÃO DE EXEMPLO", title: "Explore por necessidade e contexto", description: "Exemplos de organização editorial por categoria. A listagem real depende das categorias ativas e dos produtos publicados no catálogo." },
} as const;

export function ConsumerDemoShelf({ area }: DemoShelfProps) {
  const copy = areaCopy[area];
  const feedItems = area === "feed" ? consumerDemoFeed : [];
  const products = consumerDemoProducts.filter((product) => area === "search" ? true : product.area === (area === "achadinhos" ? "achadinhos" : "store"));\n  const categories = [\n    { id: "cat-food", name: "Alimentação e cozinha", description: "Utensílios, preparo, organização e ideias para a rotina.", examples: "Blend Aura · Corta Fácil · Fresh Bag" },\n    { id: "cat-home", name: "Casa e organização", description: "Soluções para organizar ambientes e aproveitar espaços.", examples: "Organiza Glass · Organiza Box" },\n    { id: "cat-routine", name: "Rotina e mobilidade", description: "Itens de apoio para trabalho, deslocamentos e hidratação.", examples: "Thermo Move" },\n  ];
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
      {area === "categories" ? (\n        <div className="grid gap-3 md:grid-cols-3">\n          {categories.map((category) => <article key={category.id} className="space-y-3 rounded-2xl border bg-background/90 p-5"><Badge variant="outline">Categoria demonstrativa</Badge><h3 className="text-lg font-extrabold">{category.name}</h3><p className="text-sm leading-6 text-muted-foreground">{category.description}</p><p className="border-t pt-3 text-xs font-semibold text-muted-foreground">Exemplos conceituais: {category.examples}</p></article>)}\n        </div>\n      ) : area === "feed" ? (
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
