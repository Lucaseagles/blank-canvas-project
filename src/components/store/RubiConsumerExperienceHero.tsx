import {Link} from "@tanstack/react-router";
import {ArrowRight,Compass,Heart,PlayCircle,Search,ShieldCheck,Sparkles,ShoppingBag} from "lucide-react";

type FeaturedProduct={id?:string;title?:string|null;image?:string|null;price?:number|null;category?:string|null};
const money=(value:number)=>value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

/** Editorial consumer entry point. It only uses product data already returned by the feed. */
export function RubiConsumerExperienceHero({name,featuredProduct}:{name?:string|null;featuredProduct?:FeaturedProduct|null}){
 const firstName=name?.trim().split(/\s+/)[0];
 const hasImage=typeof featuredProduct?.image==="string"&&/^https:\/\//i.test(featuredProduct.image);
 return <section aria-labelledby="rubi-consumer-welcome" className="relative isolate overflow-hidden rounded-[2rem] border border-primary/20 bg-[#100d1d] text-white shadow-[0_28px_90px_-42px_rgba(99,62,190,.55)] sm:rounded-[2.5rem]">
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
   <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-[90px]"/>
   <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-indigo-500/25 blur-[100px]"/>
   <div className="absolute inset-0 opacity-[.12]" style={{backgroundImage:"radial-gradient(rgba(255,255,255,.55) 1px,transparent 1px)",backgroundSize:"24px 24px"}}/>
  </div>
  <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:p-12">
   <div className="max-w-2xl space-y-6">
    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.08] px-3.5 py-2 text-[10px] font-black uppercase tracking-[.2em] text-violet-100 backdrop-blur-xl"><Sparkles className="h-4 w-4 text-fuchsia-200"/> RUBI EAGLES · DESCOBERTA</div>
    <div className="space-y-3">
     <p className="text-sm font-semibold text-violet-200">Olá{firstName?", "+firstName:""}! Que bom ter você aqui.</p>
     <h1 id="rubi-consumer-welcome" className="max-w-xl text-4xl font-black leading-[1.02] tracking-[-.055em] sm:text-5xl lg:text-[3.65rem]">Descubra coisas que <span className="bg-gradient-to-r from-fuchsia-200 via-violet-200 to-sky-200 bg-clip-text text-transparent">combinam com você.</span></h1>
     <p className="max-w-lg text-sm leading-6 text-white/65 sm:text-base">Explore novidades, encontre seus próximos favoritos e conheça histórias por trás de cada produto.</p>
    </div>
    <div className="flex flex-wrap gap-3">
     <Link to="/hub-shop" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-[#171126] shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#100d1d]">Explorar RUBI Store <ArrowRight className="h-4 w-4"/></Link>
     <Link to="/search" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[.08] px-5 py-3 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/[.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Search className="h-4 w-4"/> Buscar produtos</Link>
    </div>
    <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[11px] font-semibold text-white/55">
     <span className="inline-flex items-center gap-1.5"><Compass className="h-3.5 w-3.5 text-violet-200"/> Descobertas para explorar</span>
     <span className="inline-flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-fuchsia-200"/> Seus favoritos</span>
     <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-sky-200"/> Ofertas com condições claras</span>
    </div>
   </div>
   <div className="relative mx-auto w-full max-w-[25rem]">
    <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-fuchsia-400/20 via-violet-400/15 to-sky-400/20 blur-2xl"/>
    {featuredProduct&&hasImage?<Link to="/hub-shop" className="group relative block overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 shadow-2xl">
      <img src={featuredProduct.image!} alt={featuredProduct.title||"Produto em destaque na RUBI Store"} loading="eager" className="aspect-[4/4.5] w-full object-cover transition duration-700 group-hover:scale-[1.035]"/>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-5 pt-20">
       <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[9px] font-black uppercase tracking-[.18em] text-white/80 backdrop-blur">Uma descoberta para você</span>
       <h2 className="mt-2 line-clamp-2 text-xl font-black leading-tight">{featuredProduct.title||"Conheça a seleção RUBI"}</h2>
       {typeof featuredProduct.price==="number"&&featuredProduct.price>0&&<p className="mt-1 text-lg font-black text-white">{money(featuredProduct.price)}</p>}
      </div>
      <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-xl transition group-hover:bg-white group-hover:text-[#171126]"><ArrowRight className="h-5 w-5"/></span>
     </Link>:<div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-violet-400/20 via-fuchsia-400/10 to-sky-300/15 p-6 shadow-2xl">
      <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-[1.5rem] border border-white/10 bg-white/[.045] text-center backdrop-blur-xl">
       <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-white/20 bg-white/10 shadow-2xl"><ShoppingBag className="h-10 w-10 text-violet-100"/></div>
       <p className="text-xs font-black uppercase tracking-[.22em] text-violet-100">RUBI Store</p>
       <p className="mt-2 max-w-[15rem] text-2xl font-black leading-tight">Um mundo de descobertas espera por você.</p>
       <Link to="/hub-shop" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-white/80 hover:text-white">Conhecer a loja <ArrowRight className="h-4 w-4"/></Link>
      </div>
      <div className="absolute -bottom-3 -right-2 rounded-2xl border border-white/15 bg-[#211735]/90 px-4 py-3 shadow-xl backdrop-blur-xl"><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider"><PlayCircle className="h-4 w-4 text-fuchsia-200"/> Descoberta em vídeo</p><p className="mt-1 text-[10px] text-white/55">Histórias, ideias e demonstrações</p></div>
     </div>}
   </div>
  </div>
 </section>;
}
