import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RubiAdminAuditHistory } from "@/components/admin/RubiAdminAuditHistory";
import { toast } from "sonner";
import { ShieldCheck, UserPlus, UserRoundX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { changeRubiAdminProfile, listRubiAdminProfiles } from "@/lib/rubi-admin-profiles.functions";

type LimitedRole = "commercial_admin" | "support_admin";
type Assignment = { userId: string; role: LimitedRole };

const roleLabel: Record<LimitedRole, string> = {
  commercial_admin: "Administrador Comercial",
  support_admin: "Administrador de Suporte",
};

export function RubiAdminProfilesAdmin() {
  const [targetId, setTargetId] = useState("");
  const [role, setRole] = useState<LimitedRole>("support_admin");
  const load = useServerFn(listRubiAdminProfiles);
  const change = useServerFn(changeRubiAdminProfile);
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ["rubi-limited-admin-profiles"], queryFn: () => load(), retry: false });
  const mutation = useMutation({
    mutationFn: (input: { userId: string; role: LimitedRole; grant: boolean }) => change({ data: input }),
    onSuccess: () => {
      toast.success("Perfil administrativo atualizado e auditado.");
      setTargetId("");
      void cache.invalidateQueries({ queryKey: ["rubi-limited-admin-profiles"] });
      void cache.invalidateQueries({ queryKey: ["rubi-admin-audit-history"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const manage = (userId: string, selectedRole: LimitedRole, grant: boolean) => {
    const action = grant ? "conceder" : "revogar";
    if (!window.confirm(`Confirmar ${action} o perfil ${roleLabel[selectedRole]} para esta conta?`)) return;
    mutation.mutate({ userId, role: selectedRole, grant });
  };

  return (
    <section className="space-y-4 rounded-3xl border border-glass-border bg-glass-fallback p-5 backdrop-blur-xl" aria-label="Perfis administrativos limitados">
      <header className="flex flex-wrap items-center gap-3">
        <div className="rounded-2xl bg-primary/10 p-3 text-primary"><ShieldCheck className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-black">Perfis administrativos</h2>
          <p className="text-sm text-muted-foreground">Papéis separados do Master. A concessão de Suporte está liberada com escopo restrito; o perfil Comercial permanece bloqueado até a homologação do módulo correspondente.</p>
        </div>
        <Badge variant="outline">Fundador controla</Badge>
      </header>
      {query.isLoading && <p role="status" className="text-sm text-muted-foreground">Consultando perfis...</p>}
      {query.isError && <p role="alert" className="text-sm text-destructive">Não foi possível consultar os perfis administrativos.</p>}
      {query.data && !query.data.isFoundingMaster && <p className="text-sm text-muted-foreground">Somente o Master fundador pode conceder ou revogar esses perfis.</p>}
      {query.data?.assignments.map((item: Assignment) => (
        <div key={`${item.userId}:${item.role}`} className="flex flex-wrap items-center gap-3 rounded-2xl border border-glass-border bg-background/60 p-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{roleLabel[item.role]}</p>
            <p className="text-xs text-muted-foreground">Conta administrativa vinculada</p>
          </div>
          {query.data?.isFoundingMaster && (
            <Button type="button" size="sm" variant="outline" disabled={mutation.isPending} onClick={() => manage(item.userId, item.role, false)}>
              <UserRoundX className="mr-2 h-4 w-4" /> Revogar
            </Button>
          )}
        </div>
      ))}
      {query.data?.isFoundingMaster && (
        <div className="grid gap-3 rounded-2xl border border-primary/15 bg-primary/[0.035] p-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="space-y-1 text-sm font-semibold">
            Perfil
            <Select value={role} onValueChange={(value) => setRole(value as LimitedRole)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="commercial_admin" disabled>Administrador Comercial (pendente)</SelectItem>
                <SelectItem value="support_admin">Administrador de Suporte</SelectItem>
              </SelectContent>
            </Select>
          </label>
          <label className="space-y-1 text-sm font-semibold">
            ID de conta já cadastrada
            <Input value={targetId} onChange={(event) => setTargetId(event.target.value.trim())} placeholder="UUID da conta já cadastrada" className="font-mono text-xs" />
          </label>
          <Button type="button" disabled={mutation.isPending || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetId)} onClick={() => manage(targetId, role, true)}>
            <UserPlus className="mr-2 h-4 w-4" /> Conceder acesso
          </Button>
        </div>
      )}
      <p className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-3 text-xs leading-5 text-muted-foreground">Concessão de Administrador de Suporte disponível apenas ao Master fundador, com acesso restrito à Central de Suporte e respostas auditadas. Administrador Comercial permanece bloqueado até a implementação e homologação de seus módulos. Nenhuma conta recebe acesso automaticamente; revogações continuam auditadas.</p>
      <RubiAdminAuditHistory entityTypes={["user_role"]} title="Histórico de perfis administrativos" description="Revogações e alterações de perfil registradas, com autor mascarado e resumo seguro antes/depois." />
    </section>
  );
}
