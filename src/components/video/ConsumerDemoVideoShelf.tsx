import { Badge } from "@/components/ui/badge";
import { BookOpen, Clapperboard, Package, Sparkles } from "lucide-react";

const examples = [
  { id: "video-demo-food", topic: "Alimentação e rotina", title: "Uma ideia simples para começar o dia", description: "Roteiro demonstrativo: apresentar ingredientes, etapas e alternativas sem alegações nutricionais individuais.", format: "Roteiro editorial" },
  { id: "video-demo-product", topic: "Produto em contexto", title: "Como avaliar um utensílio antes de escolher", description: "Roteiro demonstrativo: mostrar material, limpeza, medidas, segurança e ficha técnica validada pelo fornecedor.", format: "Demonstração de produto" },
  { id: "video-demo-home", topic: "Casa e organização", title: "Organização prática de uma despensa", description: "Roteiro demonstrativo: apresentar categorias, armazenamento e contexto de uso sem inventar resultados ou oferta.", format: "Conteúdo de descoberta" },
] as const;

export function ConsumerDemoVideoShelf() {
  return (
    <section aria-label="Exemplos de vídeos demonstrativos" className="mx-auto w-full max-w-6xl space-y-4 rounded-3xl border border-dashed border-white/25 bg-white/[.06] p-4 text-left backdrop-blur-xl sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1"><Badge className="border-white/20 bg-white/10 text-white"><Sparkles className="mr-1 h-3 w-3"/> DEMONSTRAÇÃO · VÍDEOS NÃO PUBLICADOS</Badge><h3 className="text-xl font-black text-white">Conheça os formatos que farão parte do RUBI Vídeos</h3><p className="max-w-2xl text-sm leading-6 text-white/65">São roteiros e conceitos editoriais para homologar a experiência. Não são vídeos reproduzíveis nem publicações reais.</p></div>
        <Clapperboard className="h-8 w-8 text-white/50"/>
      </header>
      <div className="grid gap-3 md:grid-cols-3">
        {examples.map((item) => <article key={item.id} className="space-y-3 rounded-2xl border border-white/15 bg-black/20 p-4">
          <div className="flex aspect-video items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-primary/25 via-white/5 to-black/30"><Package className="h-10 w-10 text-white/45"/></div>
          <div className="flex flex-wrap items-center gap-2"><Badge variant="outline" className="border-white/20 text-white/75">{item.topic}</Badge><BookOpen className="h-3.5 w-3.5 text-white/50"/></div>
          <h4 className="font-extrabold leading-snug text-white">{item.title}</h4>
          <p className="text-xs leading-5 text-white/65">{item.description}</p>
          <p className="border-t border-white/10 pt-3 text-[10px] font-bold uppercase tracking-wider text-white/50">{item.format} · sem mídia ou oferta ativa</p>
        </article>)}
      </div>
    </section>
  );
}
