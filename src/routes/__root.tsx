import { createRootRoute, Outlet, Scripts, HeadContent, useRouter, useRouterState } from "@tanstack/react-router";
import * as React from "react";

const SocialProofPopup = React.lazy(() => import("@/components/SocialProofPopup").then((module) => ({ default: module.SocialProofPopup })));
const PopupEngine = React.lazy(() => import("@/components/PopupEngine").then((module) => ({ default: module.PopupEngine })));
const PopupTimingController = React.lazy(() => import("@/components/PopupTimingController").then((module) => ({ default: module.PopupTimingController })));
const SupportFloatingBubble = React.lazy(() => import("@/components/support/SupportFloatingBubble").then((module) => ({ default: module.SupportFloatingBubble })));
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import { PremiumError } from "@/components/ui/PremiumError";
import { QueryClientProvider } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import "@/styles.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ofertas Inteligentes — Descoberta e Video Commerce" },
      {
        name: "description",
        content:
          "Motor de descoberta de ofertas com curadoria inteligente, vídeos e alertas de preço em vários marketplaces.",
      },
    ],
  }),
  component: RootComponent,
  errorComponent: ({ error, reset }) => (
    <PremiumError
      title="Algo deu errado"
      message="Ocorreu um problema inesperado ao abrir esta página. Tente novamente ou volte ao início."
      reset={reset}
    />
  ),
  notFoundComponent: () => (
    <PremiumError
      title="Página não encontrada"
      message="Não encontramos esta página. Confira o endereço ou volte para a página inicial."
      isNotFound
    />
  ),
});

function RootComponent() {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // The admin area owns its own sidebar and mobile menu. Rendering consumer chrome
  // here places the fixed consumer Navbar above the admin menu and steals its taps.
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const queryClient = (router.options.context as any).queryClient;
  const [deferredChromeReady, setDeferredChromeReady] = React.useState(false);

  React.useEffect(() => {
    const timeout = window.setTimeout(() => setDeferredChromeReady(true), 1200);
    return () => window.clearTimeout(timeout);
  }, []);

  React.useEffect(() => {
    // Warm the most-used consumer route chunks after the first paint. This is
    // especially important on touch devices, where intent/hover preloading
    // cannot reliably run before the first tap.
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;
    const preloadCoreRoutes = () => {
      void Promise.allSettled([
        import("./search.lazy"),
        import("./feed.lazy"),
        import("./offers.lazy"),
        import("./deals.lazy"),
      ]);
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(preloadCoreRoutes, { timeout: 900 });
    } else {
      timeoutHandle = window.setTimeout(preloadCoreRoutes, 350);
    }

    return () => {
      if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle);
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
    };
  }, []);

  React.useEffect(() => {
    // Expose a stable readiness signal for browser QA before testing SPA clicks.
    document.body.dataset["rubiShellHydrated"] = "true";
    return () => { delete document.body.dataset["rubiShellHydrated"]; };
  }, []);

  React.useEffect(() => {
    const selector = ".reveal-on-scroll";

    // Observe current content and later-mounted descendants. Lazy data sections
    // can enter the DOM after the route effect has already run.
    if (typeof IntersectionObserver === "undefined") {
      const revealAll = (root: ParentNode) => {
        if (root instanceof Element && root.matches(selector)) root.classList.add("is-visible");
        root.querySelectorAll(selector).forEach((element) => element.classList.add("is-visible"));
      };
      revealAll(document);
      const fallbackMutations = new MutationObserver((records) => {
        records.forEach((record) => record.addedNodes.forEach((node) => {
          if (node instanceof Element) revealAll(node);
        }));
      });
      fallbackMutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      return () => fallbackMutations.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (entry) => entry.isIntersecting && entry.target.classList.add("is-visible"),
        ),
      { threshold: 0.1 },
    );
    const observeWithin = (root: ParentNode) => {
      if (root instanceof Element && root.matches(selector) && !root.classList.contains("is-visible")) {
        observer.observe(root);
      }
      root.querySelectorAll(`${selector}:not(.is-visible)`).forEach((element) => observer.observe(element));
    };

    observeWithin(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === "attributes" && record.target instanceof Element) {
          const target = record.target;
          if (target.matches(selector) && !target.classList.contains("is-visible")) observer.observe(target);
          return;
        }
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) observeWithin(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  React.useEffect(() => {
    const key = "analytics_session_id";
    const existing = sessionStorage.getItem(key);
    const sessionId = existing ?? crypto.randomUUID();
    if (!existing) sessionStorage.setItem(key, sessionId);

    const anonymousId = localStorage.getItem("analytics_anonymous_id") ?? crypto.randomUUID();
    localStorage.setItem("analytics_anonymous_id", anonymousId);

    const sessionKey = `session_started:${sessionId}`;
    if (!sessionStorage.getItem(sessionKey)) {
      sessionStorage.setItem(sessionKey, "1");
      void Promise.resolve(
        (supabase as any).rpc("track_event", {
          p_event_type: "SESSION_START",
          p_metadata: { source: "app_shell" },
          p_anonymous_id: anonymousId,
          p_session_id: sessionId,
        }),
      ).catch(() => undefined);
    }

  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <html lang="pt-BR" className="dark">
        <head>
          <HeadContent />
          <link rel="manifest" href="/manifest.webmanifest" />
          <meta name="theme-color" content="#17112e" />
          <link rel="icon" type="image/svg+xml" href="/rubi-icon.svg" />
          <link rel="apple-touch-icon" href="/rubi-icon-192.png" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="antialiased selection:bg-primary selection:text-primary-foreground bg-background">
          {!isAdminRoute && <Navbar />}
          <main className={isAdminRoute ? "min-h-screen" : "min-h-[calc(100vh-200px)] pb-[72px] md:pb-0"}>
            <Outlet />
          </main>
          {!isAdminRoute && <Footer />}
          {!isAdminRoute && <BottomNav />}
          {!isAdminRoute && deferredChromeReady && (
            <React.Suspense fallback={null}>
              <PopupTimingController />
              <SocialProofPopup />
              <PopupEngine />
              <SupportFloatingBubble />
            </React.Suspense>
          )}
          <Toaster />
          <Scripts />
        </body>
      </html>
    </QueryClientProvider>
  );
}
