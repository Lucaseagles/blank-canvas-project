import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {listRubiMovementVariantVersionsAdmin} from "@/lib/rubi-movement-versions.functions";

const labels:Record<string,string>={insert:"Criada",update:"Editada",delete:"Excluída",restore:"Restaurada"};
export function RubiMovementVariantVersionHistoryAdmin({movementId,variantId}:{movementId:string;variantId:string}){
 const list=useServerFn(listRubiMovementVariantVersionsAdmin);
 const query=useQuery({
  queryKey:["rubi-movement-variant-version-history",movementId,variantId],
  queryFn:()=>list({data:{movementId,variantId}}),
  enabled:!!movementId&&!!variantId,
  retry:false,
 });
 return <section className="space-y-2 rounded-xl border p-3" aria-label="Histórico de versões da variante">
  <div className="flex items-center justify-between gap-2"><h5 className="font-bold text-sm">Histórico da variante</h5><span className="text-xs text-muted-foreground">{query.data?.length??0} registros</span></div>
  <p className="text-xs text-muted-foreground">Snapshots integrais do criativo e da página, preservados mesmo após exclusão ou restauração do movimento.</p>
  {query.isLoading&&<p role="status" className="text-xs">Carregando histórico...</p>}
  {query.isError&&<p role="alert" className="text-xs text-destructive">Não foi possível consultar o histórico da variante.</p>}
  <ol className="space-y-2">{query.data?.map((version:any)=><li key={version.id} className="rounded-lg bg-muted/30 p-2">
   <p className="text-sm font-semibold">{labels[version.operation]??version.operation} · revisão {version.revision}</p>
   <p className="text-xs text-muted-foreground">{version.snapshot?.name??"Variante"} · {new Date(version.captured_at).toLocaleString("pt-BR")}</p>
   <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{version.snapshot?.creative_hook??""}</p>
   <p className="line-clamp-2 text-xs text-muted-foreground">{version.snapshot?.creative_script??""}</p>
  </li>)}</ol>
 </section>;
}
