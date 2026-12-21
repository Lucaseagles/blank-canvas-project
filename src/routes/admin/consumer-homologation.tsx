import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Heart, Search, ShieldCheck, Sparkles, Store, ShoppingBasket, LockKeyhole, ImageOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { consumerDemoCoverage, consumerDemoProducts, type ConsumerDemoArea } from "@/lib/consumer-demo.fixtures";

export const Route = createFileRoute("/admin/consumer-homologation")({
  ssr: false,
  head: () => ({ meta: [{ title: "Homologação do Consumidor — RUBI Eagles" }] }),
  component: ConsumerHomologationPage,
});

const money = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function ConsumerHomologationPage() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState(false);
  const [area, setArea] = useState<ConsumerDemoArea>("store");
  const [query, setQuery] = useState("");
  const [searchAll, setSearchAll] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(() => new Set());
  const [preferredCategories, setPreferredCategories] = useState<Set<string>>(() => new Set(["Cozinha e alimentação"]));
  const [demoChallengeDone, setDemoChallengeDone] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !session) throw new Error("Sessão ausente.");
        const { data: hasRole, error } = await supabase.rpc("has_role", { _user_id: session.user.id, _role: "owner" });
        if (error || !hasRole) throw new Error("Acesso não autorizado.");
        if (active) setAuthorized(true);
      } catch {
        if (active) { setAuthorized(false); setAuthError(true); }
      }
    })();
    return () => { active = false; };
  }, []);

  const selectedProduct = consumerDemoProducts.find((product) => product.id === selectedProductId) ?? null;
  const favoriteProducts = consumerDemoProducts.filter((product) => favorites.has(product.id));
  const recentProducts = recentlyViewed.map((id) => consumerDemoProducts.find((product) => product.id === id)).filter((product): product is (typeof consumerDemoProducts)[number] => Boolean(product));

  const openProduct = (id: string) => {
    setSelectedProductId(id);
    setRecentlyViewed((current) => [id, ...current.filter((item) => item !== id)].slice(0, 5));
  };

  const categories = useMemo(() => Array.from(new Set(consumerDemoProducts.map((product) => product.category))).sort((a, b) => a.localeCompare(b, "pt-BR")), []);
  const products = useMemo(() => consumerDemoProducts.filter((product) =>
    (searchAll || product.area === area) &&
    (selectedCategories.size === 0 || selectedCategories.has(product.category)) &&
    [product.name, product.category, product.tagline, product.description, product.editorialAngle].join(" ").toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR").trim())
  ), [area, query, searchAll, selectedCategories]);

  if (authorized !== true) {
    return <main className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-5"><Card className="w-full"><CardHeader className="items-center text-center"><LockKeyhole className="h-9 w-9 text-muted-foreground"/><CardTitle>Área de homologação restrita</CardTitle><CardDescription>{authError ? "Acesso permitido somente ao Owner/Shadow Master autenticado." : "Verificando autorização..."}</CardDescription></CardHeader></Card></main>;
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-[#d9b2c5]/40 bg-gradient-to-br from-[#fff5f8] via-[#fffaf5] to-[#f0e5ef] p-7 text-[#51213f] shadow-[0_24px_70px_-45px_rgba(83,25,63,.4)] sm:p-10">
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-[#dba9c2]/30 blur-3xl"/>
        <div className="relative max-w-3xl space-y-4">
          <Badge className="border-[#a64d78]/20 bg-white/75 text-[#7d3158]">SHADOW MASTER · AMBIENTE PRIVADO</Badge>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Experiência do consumidor</h1>
          <p className="text-sm leading-6 text-[#765268] sm:text-base">Prévia de catálogo e cobertura editorial para validar apresentação, navegação e consistência antes de conectar fornecedores e dados comerciais reais.</p>
          <div className="flex flex-wrap gap-2"><Badge variant="outline" className="border-[#a64d78]/30 bg-white/60 text-[#7d3158]">DEMONSTRAÇÃO</Badge><Badge variant="outline" className="border-[#a64d78]/30 bg-white/60 text-[#7d3158]">Sem checkout</Badge><Badge variant="outline" className="border-[#a64d78]/30 bg-white/60 text-[#7d3158]">Sem gravação comercial</Badge></div>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-5"><Store className="h-6 w-6 text-primary"/><div><p className="text-2xl font-black">3</p><p className="text-xs text-muted-foreground">Conceitos RUBI Store</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><ShoppingBasket className="h-6 w-6 text-primary"/><div><p className="text-2xl font-black">3</p><p className="text-xs text-muted-foreground">Conceitos Achadinhos</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><ShieldCheck className="h-6 w-6 text-primary"/><div><p className="text-2xl font-black">17</p><p className="text-xs text-muted-foreground">Áreas mapeadas</p></div></CardContent></Card>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Catálogo de homologação</p><h2 className="mt-1 text-2xl font-black tracking-tight">Apresentação dos produtos</h2></div>
          <div className="flex flex-wrap gap-2">
            <Button variant={area === "store" ? "default" : "outline"} onClick={() => setArea("store")}><Store className="mr-2 h-4 w-4"/>RUBI Store</Button>
            <Button variant={area === "achadinhos" ? "default" : "outline"} onClick={() => setArea("achadinhos")}><ShoppingBasket className="mr-2 h-4 w-4"/>Achadinhos</Button>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative w-full max-w-xl"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar produto, categoria ou necessidade..." className="pl-10"/></div>
            <Button type="button" variant={searchAll ? "default" : "outline"} onClick={() => setSearchAll((value) => !value)}>{searchAll ? "Buscando em todos os catálogos" : "Buscar em Store + Achadinhos"}</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-muted-foreground">Filtrar categorias:</span>{categories.map((category) => <Button key={category} type="button" size="sm" variant={selectedCategories.has(category) ? "default" : "outline"} onClick={() => setSelectedCategories((current) => { const next = new Set(current); if (next.has(category)) next.delete(category); else next.add(category); return next; })}>{category}</Button>)}{selectedCategories.size > 0 && <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedCategories(new Set())}>Limpar filtros</Button>}</div>
          {searchAll && <p className="text-xs text-muted-foreground">Busca ampliada: os resultados continuam identificados por RUBI Store ou Achadinhos; os catálogos não são fundidos.</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="group overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-br from-[#fff2f6] via-[#f7edf3] to-[#eee5ef] text-[#8b5271]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,.9),transparent_48%)]"/>
                <div className="relative flex flex-col items-center gap-2"><ImageOff className="h-8 w-8 opacity-60"/><span className="text-[10px] font-bold uppercase tracking-[.18em]">Imagem aprovada pendente</span></div>
                <Badge className="absolute left-3 top-3 bg-white/90 text-[#7d3158]">DEMONSTRAÇÃO</Badge>
                <Button size="icon" variant="secondary" className="absolute right-3 top-3 h-9 w-9 rounded-full bg-white/90" aria-label={favorites.has(product.id) ? "Remover dos favoritos de teste" : "Salvar nos favoritos de teste"} onClick={() => setFavorites((current) => { const next = new Set(current); if (next.has(product.id)) next.delete(product.id); else next.add(product.id); return next; })}><Heart className={favorites.has(product.id) ? "h-4 w-4 fill-current text-rose-600" : "h-4 w-4"}/></Button>
              </div>
              <CardHeader className="space-y-2 pb-3"><div className="flex items-center justify-between gap-2"><Badge variant="outline">{product.category}</Badge><span className="text-xs font-bold text-muted-foreground">PREÇO ILUSTRATIVO</span></div><CardTitle className="text-xl">{product.name}</CardTitle><CardDescription>{product.tagline}</CardDescription></CardHeader>
              <CardContent className="space-y-4"><p className="text-sm leading-6 text-muted-foreground">{product.description}</p><div className="rounded-xl bg-muted/50 p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-primary">Direção editorial</p><p className="mt-1 text-sm">{product.editorialAngle}</p></div><div className="flex items-center justify-between border-t pt-4"><span className="text-xl font-black">{money(product.priceCents)}</span><div className="flex items-center gap-2"><Badge variant="outline">{product.area === "store" ? "Store" : "Achadinho"}</Badge><Button variant="outline" onClick={() => openProduct(product.id)}>Ver detalhes</Button></div></div></CardContent>
            </Card>
          ))}
        </div>
        {products.length === 0 && <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Nenhum conceito corresponde à busca. Experimente outro termo.</CardContent></Card>}
        <p className="text-xs text-muted-foreground">Os nomes, descrições e valores são fictícios e servem somente para avaliação visual. Imagens, especificações e condições comerciais ainda precisam de validação. Favoritos funcionam apenas durante esta sessão e não são enviados ao banco.</p>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-rose-500"/>Favoritos desta sessão</CardTitle><CardDescription>Itens salvos apenas nesta prévia privada; nada é enviado ao banco.</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {favoriteProducts.length ? favoriteProducts.map((product) => <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl border p-3"><div className="min-w-0"><p className="font-semibold">{product.name}</p><p className="text-xs text-muted-foreground">{product.area === "store" ? "RUBI Store" : "Achadinhos"} · {money(product.priceCents)} ilustrativos</p></div><Button size="sm" variant="outline" onClick={() => openProduct(product.id)}>Abrir</Button></div>) : <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">Ainda não há favoritos. Use o coração nos produtos para adicioná-los.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Vistos recentemente</CardTitle><CardDescription>Histórico local da sessão atual, sem analytics ou eventos persistentes.</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {recentProducts.length ? recentProducts.map((product) => <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl border p-3"><div className="min-w-0"><p className="font-semibold">{product.name}</p><p className="text-xs text-muted-foreground">{product.category}</p></div><Button size="sm" variant="outline" onClick={() => openProduct(product.id)}>Continuar</Button></div>) : <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">Abra os detalhes de um produto para começar seu histórico de demonstração.</p>}
          </CardContent>
        </Card>
      </section>

      <Dialog open={Boolean(selectedProduct)} onOpenChange={(open) => { if (!open) setSelectedProductId(null); }}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          {selectedProduct && <>
            <DialogHeader>
              <div className="mb-2 flex flex-wrap gap-2"><Badge>DEMONSTRAÇÃO</Badge><Badge variant="outline">{selectedProduct.area === "store" ? "RUBI Store" : "Achadinhos"}</Badge></div>
              <DialogTitle className="text-2xl">{selectedProduct.name}</DialogTitle>
              <DialogDescription>{selectedProduct.tagline} · {selectedProduct.category}</DialogDescription>
            </DialogHeader>
            <div className="flex aspect-[16/7] items-center justify-center rounded-2xl bg-gradient-to-br from-[#fff2f6] via-[#f7edf3] to-[#eee5ef] text-center text-sm text-[#8b5271]"><div><ImageOff className="mx-auto mb-2 h-8 w-8"/><p className="font-semibold">Imagem de produto aguardando aprovação</p></div></div>
            <p className="text-sm leading-6 text-muted-foreground">{selectedProduct.description}</p>
            <div className="rounded-xl bg-muted/50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-primary">Contexto de conteúdo</p><p className="mt-1 text-sm leading-6">{selectedProduct.editorialAngle}</p></div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"><div><p className="text-xs text-muted-foreground">Valor exclusivamente ilustrativo</p><p className="text-2xl font-black">{money(selectedProduct.priceCents)}</p></div><Button variant={favorites.has(selectedProduct.id) ? "secondary" : "default"} onClick={() => setFavorites((current) => { const next = new Set(current); if (next.has(selectedProduct.id)) next.delete(selectedProduct.id); else next.add(selectedProduct.id); return next; })}><Heart className="mr-2 h-4 w-4"/> {favorites.has(selectedProduct.id) ? "Remover favorito" : "Salvar favorito"}</Button></div>
            <p className="text-xs text-muted-foreground">Não existe oferta ativa, estoque, fornecedor aprovado ou checkout conectado a este conceito. Nenhuma compra pode ser realizada nesta prévia.</p>
          </>}
        </DialogContent>
      </Dialog>

      <section className="space-y-4">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Experiência editorial</p><h2 className="mt-1 text-2xl font-black tracking-tight">Conteúdo alimentar e descoberta</h2><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Exemplos de pauta para conectar inspiração, organização da rotina e produtos relacionados — sem promessas nutricionais, clínicas ou resultados garantidos.</p></div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="overflow-hidden"><div className="aspect-[16/9] bg-gradient-to-br from-[#f8e5d9] to-[#f4d8e5] p-5"><Badge className="bg-white/80 text-[#7d3158]">EDITORIAL · DEMONSTRAÇÃO</Badge><div className="mt-5 text-3xl">🥣</div><p className="mt-2 text-lg font-black text-[#51213f]">Café da manhã sem complicação</p></div><CardContent className="space-y-2 p-4"><p className="text-sm text-muted-foreground">Ideias de combinações simples com frutas, aveia e iogurte, adaptáveis às preferências de cada pessoa.</p><p className="text-xs font-semibold text-primary">Produtos relacionados: Blend Aura · Organiza Glass</p><Badge variant="outline">Roteiro editorial, não orientação clínica</Badge></CardContent></Card>
          <Card className="overflow-hidden"><div className="aspect-[16/9] bg-gradient-to-br from-[#e5eddf] to-[#f3e8d5] p-5"><Badge className="bg-white/80 text-[#526c43]">EDITORIAL · DEMONSTRAÇÃO</Badge><div className="mt-5 text-3xl">🥗</div><p className="mt-2 text-lg font-black text-[#344b35]">Monte uma refeição colorida</p></div><CardContent className="space-y-2 p-4"><p className="text-sm text-muted-foreground">Uma pauta visual sobre variedade de ingredientes, montagem do prato e praticidade no preparo.</p><p className="text-xs font-semibold text-primary">Produtos relacionados: Blend Aura · Corta Fácil</p><Badge variant="outline">Sem promessa de emagrecimento</Badge></CardContent></Card>
          <Card className="overflow-hidden"><div className="aspect-[16/9] bg-gradient-to-br from-[#e2e8f1] to-[#e9dff0] p-5"><Badge className="bg-white/80 text-[#654a78]">PUBLICIDADE SIMULADA</Badge><div className="mt-5 text-3xl">🫙</div><p className="mt-2 text-lg font-black text-[#483454]">Despensa organizada por rotina</p></div><CardContent className="space-y-2 p-4"><p className="text-sm text-muted-foreground">Exemplo de conteúdo comercial claramente rotulado, mostrando organização por tipo de ingrediente.</p><p className="text-xs font-semibold text-primary">Produto conceitual: Organiza Glass</p><Badge variant="outline">Patrocinado — demonstração</Badge></CardContent></Card>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Personalização e relacionamento</p><h2 className="mt-1 text-2xl font-black tracking-tight">Sua experiência RUBI</h2><p className="mt-2 text-sm text-muted-foreground">Controles e exemplos de relacionamento para homologação. As escolhas abaixo existem somente na memória desta tela.</p></div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Preferências de descoberta</CardTitle><CardDescription>Escolha temas para orientar a demonstração. Isso não altera seu perfil real.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="flex flex-wrap gap-2">{categories.map((category) => <Button key={category} type="button" size="sm" variant={preferredCategories.has(category) ? "default" : "outline"} onClick={() => setPreferredCategories((current) => { const next = new Set(current); if (next.has(category)) next.delete(category); else next.add(category); return next; })}>{preferredCategories.has(category) ? "✓ " : ""}{category}</Button>)}</div><div className="rounded-xl bg-muted/50 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Resumo da prévia</p><p className="mt-1 text-sm">{preferredCategories.size ? Array.from(preferredCategories).join(" · ") : "Nenhuma preferência selecionada."}</p></div></CardContent></Card>
          <Card><CardHeader><CardTitle>Campanhas e benefícios</CardTitle><CardDescription>Modelos de comunicação, sem cupons ou descontos reais.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="rounded-xl border bg-gradient-to-br from-[#fff5f8] to-[#f2eaf2] p-4 text-[#51213f]"><Badge className="bg-white/80 text-[#7d3158]">CAMPANHA DEMONSTRATIVA</Badge><p className="mt-2 text-lg font-black">Rotina leve, casa organizada</p><p className="mt-1 text-sm">Coleção editorial com ideias para cozinha e organização do dia a dia.</p><p className="mt-3 text-xs font-semibold">Sem desconto, prazo ou estoque anunciados.</p></div><div className="flex items-center justify-between rounded-xl border p-3"><div><p className="font-semibold">Benefício de boas-vindas</p><p className="text-xs text-muted-foreground">Exemplo de benefício a validar</p></div><Badge variant="outline">Indisponível na demo</Badge></div><Button type="button" variant="outline" disabled className="w-full">Resgatar benefício — desativado</Button></CardContent></Card>
          <Card><CardHeader><CardTitle>Desafio de descoberta</CardTitle><CardDescription>Progresso local e temporário; não gera XP ou pontos reais.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="flex items-center justify-between"><span className="text-sm">Conhecer dois produtos</span><span className="text-sm font-bold tabular-nums">{Math.min(recentlyViewed.length, 2)}/2</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.min(recentlyViewed.length, 2) * 50}%` }}/></div><p className="text-xs text-muted-foreground">{recentlyViewed.length >= 2 ? "Meta de demonstração alcançada." : "Abra os detalhes dos produtos para avançar na prévia."}</p><Button type="button" variant={demoChallengeDone ? "secondary" : "outline"} disabled={recentlyViewed.length < 2} onClick={() => setDemoChallengeDone(true)}>{demoChallengeDone ? "Desafio demonstrativo concluído" : "Concluir desafio de teste"}</Button></CardContent></Card>
          <Card><CardHeader><CardTitle>Compras e indicações</CardTitle><CardDescription>Estados vazios intencionais: a homologação não cria pedidos nem links de convite.</CardDescription></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-muted/50 p-4"><p className="font-semibold">Minhas compras</p><p className="mt-1 text-sm text-muted-foreground">Nenhuma compra demonstrativa registrada. Não há pagamento ou pedido fictício.</p></div><div className="rounded-xl bg-muted/50 p-4"><p className="font-semibold">Indicações</p><p className="mt-1 text-sm text-muted-foreground">Prévia de convite ainda sem link, código ou atribuição comercial.</p></div></CardContent></Card>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Mapa de cobertura</p><h2 className="mt-1 text-2xl font-black tracking-tight">As 17 áreas da jornada</h2><p className="mt-2 text-sm text-muted-foreground">Cada linha registra três cenários de conteúdo a validar; não significa que a aba esteja implementada ou aprovada.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {consumerDemoCoverage.map((item) => <Card key={item.area}><CardContent className="p-4"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary"/><h3 className="font-bold">{item.area}</h3></div><ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{item.examples.map((example) => <li key={example}>• {example}</li>)}</ul></CardContent></Card>)}
        </div>
      </section>
    </main>
  );
}
