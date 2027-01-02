import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import "@/admin/admin-premium.css";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAdminRouteAccess } from "@/lib/admin-route-access.functions";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  ssr: false,
  component: AdminLayout,
});

function AdminLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [adminRole, setAdminRole] = useState<"owner" | "support_admin" | null>(null);
  const [authorizedPath, setAuthorizedPath] = useState<string | null>(null);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const getRouteAccess = useServerFn(getAdminRouteAccess);

  useEffect(() => {
    let cancelled = false;
    setIsAuthorized(null);

    async function checkAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          if (!cancelled) navigate({ to: "/auth", replace: true });
          return;
        }

        const access = await getRouteAccess({ data: { pathname } });
        if (cancelled) return;
        if (!access.allowed) {
          navigate({ to: "/admin/support", replace: true });
          return;
        }
        setAdminRole(access.role);
        setAuthorizedPath(pathname);
        setIsAuthorized(true);
      } catch (error) {
        console.error("Admin authorization check failed:", error);
        if (!cancelled) navigate({ to: "/", replace: true });
      }
    }

    void checkAuth();
    return () => {
      cancelled = true;
    };
  }, [navigate, pathname, getRouteAccess]);

  if (isAuthorized !== true || authorizedPath !== pathname) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="animate-pulse flex flex-col items-center gap-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary/20" />
          <div className="h-4 w-40 bg-muted rounded" />
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Verificando acesso seguro...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell flex min-h-screen bg-background">
      <AdminSidebar authorized={true} role={adminRole ?? "owner"} />

      <div className="lg:hidden fixed inset-x-0 top-0 z-[60] pointer-events-none">
        <div className="relative h-16">
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Abrir menu administrativo"
                aria-expanded={isMobileOpen}
                className="pointer-events-auto absolute left-4 top-[max(0.75rem,env(safe-area-inset-top))] z-[61] flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-primary/50 bg-background/95 text-foreground shadow-xl backdrop-blur-xl hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Menu className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                <span className="sr-only">Abrir menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="z-[70] h-dvh w-[min(20rem,88vw)] p-0 border-r border-glass-border bg-glass-fallback backdrop-blur-3xl"
            >
              <AdminSidebar mobile authorized={true} role={adminRole ?? "owner"} onNavigate={() => setIsMobileOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <main className="admin-main flex-1 min-w-0 overflow-x-hidden overflow-y-auto pt-16 lg:pt-0 pb-safe">
        <Outlet />
      </main>
    </div>
  );
}
