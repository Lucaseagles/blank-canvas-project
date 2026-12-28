import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {PlayCircle,ArrowRight,ChevronLeft,ChevronRight,X,Share2} from "lucide-react";
import {toast} from "sonner";
import {trackEvent} from "@/lib/analytics";
import {listRubiApprovedProductStories} from "@/lib/rubi-product-stories.functions";
import {VideoPlayback} from "@/components/video/VideoPlayback";
import {Button} from "@/components/ui/button";
import {Dialog,DialogContent,DialogDescription,DialogHeader,DialogTitle} from "@/components/ui/dialog";

type ProductStory={id:string;title:string;description:string;video_url:string;poster_url:string|null};

export function RubiProductStories({productId}:{productId:string}){
 const load=useServerFn(listRubiApprovedProductStories);
 const query=useQuery({queryKey:["rubi-product-stories-public",productId],retry:false,staleTime:30000,queryFn:()=>load({data:{productId}})});
 const [activeStoryIndex,setActiveStoryIndex]=useState<number|null>(null);
 const [seenStoryIds,setSeenStoryIds]=useState<Set<string>>(()=>new Set());
 const stories=(query.data??[]) as ProductStory[];
 const activeStory=activeStoryIndex===null?null:stories[activeStoryIndex]??null;

 const openStory=(index:number)=>{
  const story=stories[index];
  if(!story)return;
  setActiveStoryIndex(index);
  setSeenStoryIds(current=>new Set(current).add(story.id));
  void trackEvent("RUBI_STORY_VIEWED",{
   story_id:story.id,product_id:productId,hub_product_id:productId,
   catalog_type:"hub_product",source:"rubi_story",sales_status:"view_only"
  },{productId,source:"rubi_story"});
 };
 const closeStory=()=>setActiveStoryIndex(null);
 const shareStory=async()=>{
  if(!activeStory)return;
  const url=new URL(`/hub-product/${productId}#rubi-stories`,window.location.origin).toString();
  try{
   if(typeof navigator.share==="function"){
    await navigator.share({title:activeStory.title,text:activeStory.description,url});
   }else{
    await navigator.clipboard.writeText(url);
    toast.success("Link do produto e Stories copiado.");
   }
  }catch(error){
   if(error instanceof DOMException&&error.name==="AbortError")return;
   toast.error("Não foi possível compartilhar este Story agora.");
  }
 };
 const moveStory=(direction:-1|1)=>{
  if(activeStoryIndex===null)return;
  const next=activeStoryIndex+direction;
  if(next>=0&&next<stories.length)openStory(next);
 };

 if(query.isLoading)return <section aria-label="Histórias e vídeos deste produto" role="status" className="rounded-3xl border p-5 text-sm text-muted-foreground">Carregando histórias verificadas...</section>;
 if(query.isError)return <section aria-label="Histórias e vídeos deste produto" className="space-y-2 rounded-3xl border p-5"><p role="alert" className="text-sm">Não foi possível consultar os Stories deste produto.</p><button type="button" onClick={()=>void query.refetch()} className="rounded-lg border px-4 py-2 text-sm font-semibold">Tentar novamente</button></section>;
 if(!stories.length)return <section aria-label="Histórias e vídeos deste produto" className="space-y-2 rounded-3xl border border-dashed bg-card/60 p-5"><h2 className="font-black">Histórias deste produto</h2><p className="text-sm text-muted-foreground">Ainda não há histórias publicadas para este produto. Novos conteúdos aparecem aqui após aprovação.</p></section>;

 return <>
  <section id="rubi-stories" aria-label="Histórias e vídeos deste produto" className="space-y-5 rounded-[2rem] border bg-card p-5 sm:p-8">
   <header className="space-y-2"><p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.2em] text-primary"><PlayCircle className="h-4 w-4"/> RUBI STORIES · Marca Própria</p><h2 className="text-2xl font-black tracking-tight sm:text-3xl">Veja o produto em ação</h2><p className="text-sm text-muted-foreground">Abra uma história para assistir, avançar, voltar e consultar a oferta deste produto.</p></header>
   <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{stories.map((story,index)=><article key={story.id} className="overflow-hidden rounded-2xl border bg-background">
    <button type="button" onClick={()=>openStory(index)} aria-label={`Abrir Story: ${story.title}`} className="group relative block aspect-[9/12] w-full overflow-hidden bg-[#071426] text-left">
     {story.poster_url?<img src={story.poster_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"/>:<div className="grid h-full place-items-center bg-gradient-to-br from-[#071426] to-[#12345a]"><PlayCircle className="h-14 w-14 text-primary" aria-hidden="true"/></div>}
     <span className="absolute inset-0 grid place-items-center bg-black/15"><span className="grid h-14 w-14 place-items-center rounded-full border border-white/40 bg-black/45 text-white backdrop-blur"><PlayCircle className="h-7 w-7" aria-hidden="true"/></span></span>
     <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{seenStoryIds.has(story.id)?"Visto":"Story"}</span>
    </button>
    <div className="space-y-2 p-5"><h3 className="text-lg font-black">{story.title}</h3><p className="line-clamp-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">{story.description}</p></div>
   </article>)}</div>
  </section>

  <Dialog open={activeStoryIndex!==null} onOpenChange={open=>{if(!open)closeStory();}}>
   <DialogContent className="w-[94vw] max-w-lg overflow-hidden border-white/15 bg-[#050b16] p-0 text-white">
    {activeStory&&activeStoryIndex!==null&&<div className="flex max-h-[92dvh] flex-col">
     <div className="flex items-start justify-between gap-4 p-4">
      <DialogHeader className="min-w-0 space-y-1 text-left"><DialogTitle className="truncate text-base font-black text-white">{activeStory.title}</DialogTitle><DialogDescription className="text-xs text-white/60">RUBI Eagles · Story {activeStoryIndex+1} de {stories.length}</DialogDescription></DialogHeader>
      <div className="flex shrink-0 items-center gap-1"><Button type="button" variant="ghost" size="icon" aria-label="Compartilhar Story" onClick={()=>void shareStory()} className="text-white hover:bg-white/10"><Share2 className="h-5 w-5"/></Button><Button type="button" variant="ghost" size="icon" aria-label="Fechar Stories" onClick={closeStory} className="text-white hover:bg-white/10"><X className="h-5 w-5"/></Button></div>
     </div>
     <div className="px-4"><div role="progressbar" aria-label="Progresso dos Stories" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((activeStoryIndex+1)/stories.length)*100)} className="h-1 overflow-hidden rounded-full bg-white/15"><div className="h-full bg-primary" style={{width:`${((activeStoryIndex+1)/stories.length)*100}%`}}/></div></div>
     <div className="relative mx-auto flex min-h-0 w-full max-w-[380px] flex-1 items-center justify-center px-4 py-3">
      <VideoPlayback key={activeStory.id} src={activeStory.video_url} poster={activeStory.poster_url} title={activeStory.title} autoPlay loop={false} className="max-h-[62dvh] w-full overflow-hidden rounded-xl"/>
      {activeStoryIndex>0&&<Button type="button" variant="secondary" size="icon" aria-label="Story anterior" onClick={()=>moveStory(-1)} className="absolute left-5 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/65 text-white hover:bg-black/80"><ChevronLeft className="h-5 w-5"/></Button>}
      {activeStoryIndex<stories.length-1&&<Button type="button" variant="secondary" size="icon" aria-label="Próximo Story" onClick={()=>moveStory(1)} className="absolute right-5 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/65 text-white hover:bg-black/80"><ChevronRight className="h-5 w-5"/></Button>}
     </div>
     <div className="space-y-3 p-4 pt-1">
      <p className="max-h-20 overflow-y-auto whitespace-pre-line text-sm leading-6 text-white/75">{activeStory.description}</p>
      <a href="#rubi-purchase" onClick={()=>{void trackEvent("RUBI_STORY_OFFER_INTEREST",{story_id:activeStory.id,product_id:productId,hub_product_id:productId,catalog_type:"hub_product",source:"rubi_story",sales_status:"interest_only"},{productId,source:"rubi_story"});closeStory();}} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground">Consultar preço e compra oficial <ArrowRight className="h-4 w-4" aria-hidden="true"/></a>
      <p className="text-center text-[11px] text-white/50">A compra depende da disponibilidade e das condições apresentadas no checkout oficial.</p>
     </div>
    </div>}
   </DialogContent>
  </Dialog>
 </>;
}
