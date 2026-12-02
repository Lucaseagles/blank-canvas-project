import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {listRubiMovementVersionsAdmin} from "@/lib/rubi-movement-versions.functions";

const labels:Record<string,string>={insert:"Criado",update:"Editado",archive:"Arquivado",restore:"Restaurado",delete:"Exclusão histórica"};
export function RubiMovementVersionHistoryAdmin({movementId}:{movementId:string}){
 const list=useServerFn(listRubiMovementVersionsAdmin);
 const query=useQuery({
  queryKey:["rubi-movement-version-history",movementId],
  queryFn:()=>list({data:{movementId}}),
  enabled:!!movementId,
  retry:false,
 });
 return <section className="space-y-2 rounded-xl border p-3" aria-label="Histórico de versões do movimento">
  <div className="flex items-center justify-between gap-2"><h4 className="font-bold">Histórico imutável</h4><span className="text-xs text-muted-foreground">{query.data?.length??0} registros</span></div>
  <p className="text-xs text-muted-foreground">Cada alteração preserva um snapshot integral. Restaurar cria uma nova revisão; versões anteriores não são sobrescritas.</p>
  {query.isLoading&&<p role="status" className="text-xs">Carregando histórico...</p>}
  {query.isError&&<p role="alert" className="text-xs text-destructive">Não foi possível consultar o histórico.</p>}
  {query.data?.length===0&&<p className="text-xs text-muted-foreground">Ainda não há versões registradas.</p>}
  <ol className="space-y-2">
   {query.data?.map((version:any)=><li key={version.id} className="flex items-start justify-between gap-3 rounded-lg bg-muted/30 p-2">
    <div className="min-w-0"><p className="text-sm font-semibold">{labels[version.operation]??version.operation} · revisão {version.revision}</p><p className="text-xs text-muted-foreground">{version.snapshot?.name??"Movimento"} · {new Date(version.captured_at).toLocaleString("pt-BR")}</p></div>
    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">{version.id.slice(0,8)}</span>
   </li>)}
  </ol>
 </section>;
}
