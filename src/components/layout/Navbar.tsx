import { useQuery } from "@tanstack/react-query";
import { getPublicBrandIdentity } from "@/lib/brand-identity.functions";
import { getPublicConsumerNavigation } from "@/lib/admin-consumer-navigation.functions";
import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, Menu, User, Bell, Heart, Heart as FavoritesIcon, Play, Grid3X3, Tag, History, Store, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { getNotifications, getFavorites } from "@/lib/engagement.functions";
import { createIdentityRequestGuard } from "@/lib/rubi-identity-request-guard";
import { useServerFn } from "@tanstack/react-start";
import { InstantSearch } from "@/components/search/InstantSearch";

type ConsumerNavigationItem = { item_key: string; label: string; href: string; icon_key: string; display_order: number; show_in_quick_actions: boolean };
const NAVIGATION_ICON_MAP = { "shopping-bag": ShoppingBag, store: Store, search: Search, grid: Grid3X3, heart: Heart, play: Play, bell: Bell, history: History, tag: Tag, user: User } as const;
const DEFAULT_NAVIGATION: ConsumerNavigationItem[] = [
  { item_key: "comprar", label: "Comprar", href: "/comprar", icon_key: "shopping-bag", display_order: 1, show_in_quick_actions: false },
  { item_key: "feed", label: "Feed", href: "/feed", icon_key: "shopping-bag", display_order: 2, show_in_quick_actions: true },
  { item_key: "achadinhos", label: "Achadinhos", href: "/products", icon_key: "shopping-bag", display_order: 3, show_in_quick_actions: false },
  { item_key: "rubi_store", label: "RUBI Store", href: "/hub-shop", icon_key: "store", display_order: 4, show_in_quick_actions: false },
  { item_key: "buscar", label: "Buscar", href: "/search", icon_key: "search", display_order: 5, show_in_quick_actions: false },
  { item_key: "categorias", label: "Categorias", href: "/categories", icon_key: "grid", display_order: 6, show_in_quick_actions: true },
  { item_key: "ofertas", label: "Ofertas", href: "/deals", icon_key: "shopping-bag", display_order: 7, show_in_quick_actions: false },
  { item_key: "interesse", label: "Seu interesse", href: "/trending", icon_key: "heart", display_order: 8, show_in_quick_actions: false },
  { item_key: "videos", label: "Vídeos", href: "/videos", icon_key: "play", display_order: 9, show_in_quick_actions: true },
  { item_key: "alertas", label: "Alertas", href: "/alerts", icon_key: "bell", display_order: 10, show_in_quick_actions: true },
  { item_key: "favoritos", label: "Favoritos", href: "/favorites", icon_key: "heart", display_order: 11, show_in_quick_actions: true },
  { item_key: "historico", label: "Histórico", href: "/history", icon_key: "history", display_order: 12, show_in_quick_actions: false },
  { item_key: "cupons", label: "Meus Cupons", href: "/my-coupons", icon_key: "tag", display_order: 13, show_in_quick_actions: true },
  { item_key: "perfil", label: "Meu perfil", href: "/profile", icon_key: "user", display_order: 14, show_in_quick_actions: false },
];

export function Navbar() {
  const navigate = useNavigate();
  const { data: brand } = useQuery({ queryKey: ["brand-identity"], queryFn: () => getPublicBrandIdentity(), staleTime: 60_000 });
  const getNavigation = useServerFn(getPublicConsumerNavigation);
  const navigationQuery = useQuery<ConsumerNavigationItem[]>({ queryKey: ["public-consumer-navigation"], queryFn: () => getNavigation(), retry: false, staleTime: 5 * 60_000 });
  const [isScrolled, setIsScrolled] = React.useState(false); const [isMenuOpen, setIsMenuOpen] = React.useState(false); const [userId, setUserId] = React.useState<string | null>(null); const [isOwner, setIsOwner] = React.useState(false);
  const getNotifsFn = useServerFn(getNotifications); const getFavsFn = useServerFn(getFavorites); const [notifications, setNotifications] = React.useState<any[]>([]); const [favorites, setFavorites] = React.useState<any[]>([]);
  const currentUserIdRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    const identityGuard = createIdentityRequestGuard();
    let active = true;
    let authEventSeen = false;
    const applySession = async (session: { user: { id: string } } | null) => {
      const nextUserId = session?.user?.id ?? null;
      const isCurrentRequest = identityGuard.begin();
      currentUserIdRef.current = nextUserId;
      setUserId(nextUserId);
      setIsOwner(false);
      if (!nextUserId) {
        setNotifications([]);
        setFavorites([]);
        return;
      }
      try {
        const { data: hasRole, error } = await supabase.rpc("has_role", { _user_id: nextUserId, _role: "owner" });
        if (!active || !isCurrentRequest() || currentUserIdRef.current !== nextUserId) return;
        setIsOwner(!error && Boolean(hasRole));
      } catch {
        if (active && isCurrentRequest() && currentUserIdRef.current === nextUserId) setIsOwner(false);
      }
    };
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authEventSeen) void applySession(error ? null : data.session as any);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      void applySession(session as any);
    });
    return () => {
      active = false;
      identityGuard.dispose();
      currentUserIdRef.current = null;
      window.removeEventListener("scroll", handleScroll);
      sub.subscription.unsubscribe();
    };
  }, []);
  React.useEffect(() => {
    let active = true;
    setNotifications([]);
    setFavorites([]);
    if (!userId) return () => { active = false; };
    const load = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active || error || currentUserIdRef.current !== userId || !data.session?.access_token) return;
      if (data.session.user.id !== userId) return;
      try {
        const [nextNotifications, nextFavorites] = await Promise.all([
          getNotifsFn(),
          getFavsFn({ data: { expectedUserId: userId } }),
        ]);
        if (!active || currentUserIdRef.current !== userId) return;
        setNotifications(nextNotifications);
        setFavorites(nextFavorites);
      } catch {
        if (active && currentUserIdRef.current === userId) {
          setNotifications([]);
          setFavorites([]);
        }
      }
    };
    void load();
    const interval = setInterval(() => { void load(); }, 30000);
    return () => { active = false; clearInterval(interval); };
  }, [userId, getNotifsFn, getFavsFn]);
  const unreadCount = notifications.filter((n) => !n.read).length; const favoritesCount = favorites.length;
  const navigationSource = navigationQuery.data ?? DEFAULT_NAVIGATION;
  const navigation = navigationSource.map((item) => ({
    ...item,
    label: item.item_key === "alertas" && unreadCount > 0 ? item.label + " (" + unreadCount + ")" : item.item_key === "favoritos" && favoritesCount > 0 ? item.label + " (" + favoritesCount + ")" : item.label,
    icon: NAVIGATION_ICON_MAP[item.icon_key as keyof typeof NAVIGATION_ICON_MAP] ?? ShoppingBag,
  }));
  const quickNavigation = navigation.filter((item) => item.show_in_quick_actions);
  const closeMenu = () => setIsMenuOpen(false); const signOut = async () => { closeMenu(); await supabase.auth.signOut(); void navigate({ to: "/auth" }); };
  return <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 py-4 pt-safe safe-top ${isScrolled ? "glass-surface shadow-2xl" : "bg-transparent"}`}><div className="max-w-7xl mx-auto flex items-center justify-between gap-4"><Link to="/comprar" className="flex items-center gap-3 group shrink-0"><div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/30 group-hover:rotate-[10deg] transition-all duration-500"><ShoppingBag size={26} className="group-hover:scale-110 transition-transform" /></div><span className="text-2xl font-black tracking-[-0.07em] italic uppercase hidden sm:block leading-none">{brand?.displayName ?? "Hub Eagles"}</span></Link><InstantSearch /><div className="flex items-center gap-2 sm:gap-3 shrink-0"><div className="hidden sm:flex items-center gap-1 pr-2 border-r border-glass-border">{quickNavigation.map((item) => { const Icon = item.icon; return <Button key={item.item_key} asChild variant="ghost" size="icon" className="w-10 h-10 rounded-xl hover:bg-primary/10 hover:text-primary relative" aria-label={item.label}><Link to={item.href as any}><Icon size={20} />{item.item_key === "alertas" && unreadCount > 0 && <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">{unreadCount}</span>}{item.item_key === "favoritos" && favoritesCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />}</Link></Button>; })}</div><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-12 gap-2 px-3 rounded-2xl border border-glass-border bg-glass hover:bg-primary hover:text-primary-foreground"><div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center"><User size={18} /></div><span className="font-black text-xs uppercase tracking-widest hidden lg:block">{userId ? "Minha conta" : "Visitante"}</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-72 rounded-2xl border-glass-border bg-glass backdrop-blur-3xl p-2 max-h-[80vh] overflow-y-auto"><DropdownMenuLabel className="px-4 py-3 font-black text-xs uppercase tracking-[0.2em] opacity-50">Navegação</DropdownMenuLabel><div className="p-1 space-y-1">{navigation.map((item) => <DropdownMenuItem key={item.item_key} asChild className="rounded-xl focus:bg-primary focus:text-primary-foreground cursor-pointer py-3 px-4"><Link to={item.href as any} className="flex items-center gap-3"><item.icon size={17} /><span className="font-black text-xs uppercase tracking-tighter">{item.label}</span></Link></DropdownMenuItem>)}</div>{isOwner && <><DropdownMenuSeparator className="bg-glass-border" /><DropdownMenuItem asChild className="rounded-xl focus:bg-primary/20 cursor-pointer py-3 px-4"><Link to="/admin/dashboard" className="flex items-center gap-3 text-primary"><ShoppingBag size={17} /><span className="font-black text-xs uppercase tracking-tighter">Centro de Comando</span></Link></DropdownMenuItem></>}<DropdownMenuSeparator className="bg-glass-border" /><DropdownMenuItem onClick={signOut} className="rounded-xl focus:bg-destructive focus:text-destructive-foreground cursor-pointer py-3 px-4 text-destructive"><span className="font-black text-xs uppercase tracking-tighter">Sair da conta</span></DropdownMenuItem></DropdownMenuContent></DropdownMenu><Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}><SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Abrir menu de navegação" aria-haspopup="dialog" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen(true)} className="w-12 h-12 rounded-2xl bg-glass border border-glass-border hover:bg-primary/10 hover:text-primary"><Menu size={24} /></Button></SheetTrigger><SheetContent side="right" className="w-[min(86vw,380px)] bg-background/95 backdrop-blur-3xl border-glass-border pt-safe overflow-y-auto"><SheetHeader><SheetTitle className="font-black uppercase italic tracking-tighter text-left">Navegação</SheetTitle></SheetHeader><div className="mt-6 grid gap-2">{navigation.map((item) => <Button key={item.item_key} asChild variant="ghost" className="justify-start h-12 rounded-2xl border border-glass-border bg-glass gap-3 font-black text-xs uppercase tracking-tighter" onClick={closeMenu}><Link to={item.href as any}><item.icon size={18} />{item.label}</Link></Button>)}{isOwner && <Button asChild variant="ghost" className="justify-start h-12 rounded-2xl border border-primary/30 bg-primary/10 text-primary gap-3 font-black text-xs uppercase tracking-tighter" onClick={closeMenu}><Link to="/admin/dashboard"><ShoppingBag size={18} />Centro de Comando</Link></Button>}<Button variant="ghost" className="justify-start h-12 rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive gap-3 font-black text-xs uppercase tracking-tighter" onClick={signOut}>Sair da conta</Button></div></SheetContent></Sheet></div></div></nav>;
}
