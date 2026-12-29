import { createFileRoute } from "@tanstack/react-router";
import { Home, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HomeModulesConfig } from "@/admin/modules/HomeModulesConfig";

export const Route = createFileRoute("/admin/home-modules")({ component: AdminHomeModulesPage });

function AdminHomeModulesPage() {
  return (
    <main className="min-h-full bg-gradient-to-b from-primary/[0.04] via-background to-background">
      <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-8">
        <header className="relative overflow-hidden rounded-[2rem] border bg-card/90 p-6 shadow-sm backdrop-blur md:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative">
            <div className="flex flex-wrap gap-2"><Badge className="gap-2"><Home className="h-3 w-3" /> Pilar 01 · Início</Badge><Badge variant="outline"><ShieldCheck className="mr-1 h-3 w-3" /> Owner Only</Badge><Badge variant="outline">Auditoria ativa</Badge></div>
            <h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">Módulos da Home</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Organize a presença e a ordem das seções da página inicial. A prévia estrutural acompanha as alterações locais antes de salvar a ordem.</p>
          </div>
        </header>
        <HomeModulesConfig />
      </div>
    </main>
  );
}
