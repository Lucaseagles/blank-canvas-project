import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { listAdminUsers, setUserBanned } from "@/lib/admin-users.functions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { User, Shield, Search, Ban, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { RubiMasterAccessAdmin } from "@/components/admin/RubiMasterAccessAdmin";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
export const Route = createFileRoute("/admin/users")({ component: AdminUsersPage });
type AdminUser = { user_id: string; email: string | null; email_confirmed_at: string | null; display_name: string | null; role: string; created_at: string | null; total_referrals: number; current_tier_id: string | null; is_banned: boolean };
function AdminUsersPage() {
 const queryClient=useQueryClient(); const [search,setSearch]=useState(""); const [banned,setBanned]=useState<"all"|"active"|"banned">("all"); const [page,setPage]=useState(0); const [pendingChange,setPendingChange]=useState<{userId:string;value:boolean;displayName:string}|null>(null); const [reason,setReason]=useState("");
 const {data,isLoading,isError}=useQuery({queryKey:["admin-users",search,banned,page],queryFn:async()=>{const result=await listAdminUsers({data:{limit:25,offset:page*25,search:search.trim()||null,banned:banned==="all"?null:banned==="banned"}});return {rows:result.rows as AdminUser[],count:result.count}}});
 const mutation=useMutation({mutationFn:async({userId,value,reason}:{userId:string;value:boolean;reason:string})=>{const ok=await setUserBanned({data:{userId,banned:value,reason}});if(!ok)throw new Error("Usuário não encontrado");return value},onSuccess:value=>{queryClient.invalidateQueries({queryKey:["admin-users"]});toast.success(value?"Usuário bloqueado.":"Usuário desbloqueado.")},onError:e=>toast.error(e.message)});
 const totalPages=Math.max(1,Math.ceil((data?.count??0)/25));
 return <div className="container mx-auto max-w-7xl space-y-8 px-4 py-10 lg:py-14"><header><Badge className="mb-3 gap-2"><Shield className="h-3 w-3"/> Owner Only</Badge><h1 className="text-4xl font-black uppercase italic tracking-tighter lg:text-6xl">Controle de usuários</h1><p className="mt-2 text-sm text-muted-foreground">Lista real de usuários, busca por nome/e-mail e bloqueio persistido no perfil.</p></header><RubiMasterAccessAdmin/><div className="flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}} placeholder="Buscar nome ou e-mail..." className="pl-10"/></div><select value={banned} onChange={e=>{setBanned(e.target.value as typeof banned);setPage(0)}} className="h-10 rounded-md border bg-background px-3 text-sm"><option value="all">Todos</option><option value="active">Ativos</option><option value="banned">Bloqueados</option></select></div><div className="overflow-hidden rounded-3xl border border-glass-border bg-glass-fallback"><Table><TableHeader><TableRow><TableHead>Usuário</TableHead><TableHead>Função</TableHead><TableHead>Confirmação de e-mail</TableHead><TableHead>Indicações</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Ação</TableHead></TableRow></TableHeader><TableBody>{isLoading?<TableRow><TableCell colSpan={6} className="py-12 text-center">Carregando usuários…</TableCell></TableRow>:isError?<TableRow><TableCell colSpan={5} className="py-12 text-center text-destructive">Falha ao carregar usuários.</TableCell></TableRow>:data?.rows.length?data.rows.map(user=><TableRow key={user.user_id}><TableCell><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><User className="h-4 w-4"/></div><div><p className="font-bold">{user.display_name||"Sem nome"}</p><p className="text-xs text-muted-foreground">{user.email||"E-mail indisponível"}</p></div></div></TableCell><TableCell><Badge variant="outline">{user.role}</Badge></TableCell><TableCell>{!user.email ? <Badge variant="outline">Sem e-mail</Badge> : user.email_confirmed_at ? <Badge className="gap-1"><CheckCircle2 className="h-3 w-3"/>Confirmado</Badge> : <Badge variant="outline">Não confirmado</Badge>}</TableCell><TableCell>{user.total_referrals??0}</TableCell><TableCell>{user.is_banned?<Badge variant="destructive">Bloqueado</Badge>:<Badge className="gap-1"><CheckCircle2 className="h-3 w-3"/>Ativo</Badge>}</TableCell><TableCell className="text-right"><Button size="sm" variant={user.is_banned?"outline":"destructive"} disabled={mutation.isPending||user.role==="owner"} onClick={()=>{setPendingChange({userId:user.user_id,value:!user.is_banned,displayName:user.display_name||"este consumidor"});setReason("");}}><Ban className="mr-2 h-4 w-4"/>{user.is_banned?"Desbloquear":"Bloquear"}</Button></TableCell></TableRow>):<TableRow><TableCell colSpan={5} className="py-12 text-center text-muted-foreground">Nenhum usuário encontrado.</TableCell></TableRow>}</TableBody></Table></div><div className="flex items-center justify-between text-sm text-muted-foreground"><span>{data?.count??0} usuário(s) · Página {page+1} de {totalPages}</span><div className="flex gap-2"><Button variant="outline" disabled={page===0} onClick={()=>setPage(page-1)}>Anterior</Button><Button variant="outline" disabled={page+1>=totalPages} onClick={()=>setPage(page+1)}>Próxima</Button></div></div></div>
 <Dialog open={!!pendingChange} onOpenChange={(open)=>{if(!open&&!mutation.isPending){setPendingChange(null);setReason("");}}}>
  <DialogContent>
   <DialogHeader>
    <DialogTitle>{pendingChange?.value ? "Bloquear consumidor" : "Desbloquear consumidor"}</DialogTitle>
    <DialogDescription>{pendingChange ? "A ação sobre " + pendingChange.displayName + " será registrada na auditoria. Informe a justificativa para continuar." : "Informe uma justificativa para a ação administrativa."}</DialogDescription>
   </DialogHeader>
   <label className="space-y-2 text-sm font-semibold">
    Justificativa obrigatória
    <Textarea value={reason} onChange={(event)=>setReason(event.target.value)} maxLength={1000} rows={4} placeholder="Descreva o motivo da alteração..." />
   </label>
   <DialogFooter>
    <Button type="button" variant="outline" disabled={mutation.isPending} onClick={()=>{setPendingChange(null);setReason("");}}>Cancelar</Button>
    <Button type="button" disabled={!pendingChange||!reason.trim()||mutation.isPending} onClick={()=>{if(!pendingChange||!reason.trim())return;mutation.mutate({...pendingChange,reason:reason.trim()},{onSuccess:()=>{setPendingChange(null);setReason("");}});}}>
     {mutation.isPending ? "Salvando..." : pendingChange?.value ? "Confirmar bloqueio" : "Confirmar desbloqueio"}
    </Button>
   </DialogFooter>
  </DialogContent>
 </Dialog>
 </div>;
}
