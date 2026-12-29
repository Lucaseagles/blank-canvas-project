import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface FilterState { categories: string[]; minPrice: number; maxPrice: number; minDiscount: number; minRating: number; marketplaces: string[]; freeShipping: boolean; bestOffer: boolean; }
export interface FilterOption { id: string; name: string; count: number; checked: boolean; }
const DEFAULT_MAX_PRICE = 1_000_000_000;
const defaults: FilterState = { categories: [], minPrice: 0, maxPrice: DEFAULT_MAX_PRICE, minDiscount: 0, minRating: 0, marketplaces: [], freeShipping: false, bestOffer: false };
const FILTER_CACHE_TTL_MS = 30_000;
const FILTER_QUERY_TIMEOUT_MS = 15_000;

function createFilterRequestGuard() {
  const controller = new AbortController();
  let rejectTimeout!: (reason: Error) => void;
  const timeoutPromise = new Promise<never>((_, reject) => {
    rejectTimeout = reject;
  });
  const timeout = setTimeout(() => {
    controller.abort();
    rejectTimeout(new Error("Filter request timed out"));
  }, FILTER_QUERY_TIMEOUT_MS);
  return {
    signal: controller.signal,
    timeoutPromise,
    abort: () => controller.abort(),
    dispose: () => clearTimeout(timeout),
  };
}
let filterOptionsCache: { categories: any[]; marketplaces: any[]; minPrice: number; maxPrice: number; savedAt: number } | null = null;
const filterResultsCache = new Map<string, { results: any[]; totalResults: number; savedAt: number }>();

function readUrl(): FilterState {
  if (typeof window === "undefined") return defaults;
  const p = new URLSearchParams(window.location.search);
  const num = (key: string, fallback: number) => { const raw = p.get(key); if (raw === null || raw.trim() === "") return fallback; const n = Number(raw); return Number.isFinite(n) && n >= 0 ? n : fallback; };
  return { categories: p.get("categories")?.split(",").filter(Boolean) ?? [], minPrice: num("min_price", 0), maxPrice: num("max_price", DEFAULT_MAX_PRICE), minDiscount: Math.min(100, num("min_discount", 0)), minRating: Math.min(5, num("min_rating", 0)), marketplaces: p.get("marketplaces")?.split(",").filter(Boolean) ?? [], freeShipping: p.get("free_shipping") === "true", bestOffer: p.get("best_offer") === "true" };
}

export function useFilters(pageType: "search" | "products" | "category" | "deals", categoryId?: string) {
  // Start from the same defaults on the server and client; apply URL filters
  // only after hydration so query parameters cannot mismatch the first render.
  const [filters, setFiltersState] = useState<FilterState>(defaults);
  const [urlReady, setUrlReady] = useState(false);
  const [availableFilters, setAvailableFilters] = useState({ categories: [] as FilterOption[], marketplaces: [] as FilterOption[], minPrice: 0, maxPrice: DEFAULT_MAX_PRICE });
  const [results, setResults] = useState<any[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(pageType !== "search");
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  const updateURL = useCallback((next: FilterState) => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const set = (key: string, value: string | null) => value ? p.set(key, value) : p.delete(key);
    set("categories", pageType === "category" ? null : next.categories.length ? next.categories.join(",") : null);
    set("min_price", next.minPrice > 0 ? String(next.minPrice) : null);
    set("max_price", next.maxPrice < DEFAULT_MAX_PRICE ? String(next.maxPrice) : null);
    set("min_discount", next.minDiscount > 0 ? String(next.minDiscount) : null);
    set("min_rating", next.minRating > 0 ? String(next.minRating) : null);
    set("marketplaces", next.marketplaces.length ? next.marketplaces.join(",") : null);
    set("free_shipping", next.freeShipping ? "true" : null);
    set("best_offer", next.bestOffer ? "true" : null);
    window.history.replaceState({}, "", `${window.location.pathname}${p.toString() ? `?${p}` : ""}`);
  }, [pageType]);

  const loadOptions = useCallback(async () => {
    const cached = filterOptionsCache;
    if (cached && Date.now() - cached.savedAt < FILTER_CACHE_TTL_MS) {
      setAvailableFilters({
        categories: cached.categories.map((c) => ({ id: c.id, name: c.name, count: 0, checked: false })),
        marketplaces: cached.marketplaces.map((m) => ({ id: m.id, name: m.name, count: 0, checked: false })),
        minPrice: cached.minPrice,
        maxPrice: cached.maxPrice,
      });
      setOptionsError(null);
      setOptionsLoading(false);
      return;
    }
    setOptionsLoading(true);
    const request = createFilterRequestGuard();
    try {
      const [cats, mps, minPriceQuery, maxPriceQuery] = await Promise.race([Promise.all([
        supabase.from("categories").select("id,name").eq("is_active", true).order("name").abortSignal(request.signal),
        supabase.from("marketplaces").select("id,name").order("name").abortSignal(request.signal),
        supabase.from("products").select("current_price").eq("status", "active").order("current_price", { ascending: true }).limit(1).abortSignal(request.signal),
        supabase.from("products").select("current_price").eq("status", "active").order("current_price", { ascending: false }).limit(1).abortSignal(request.signal),
      ]), request.timeoutPromise]);
      if (cats.error) throw cats.error;
      if (mps.error) throw mps.error;
      if (minPriceQuery.error) throw minPriceQuery.error;
      if (maxPriceQuery.error) throw maxPriceQuery.error;
      const min = Number(minPriceQuery.data?.[0]?.current_price ?? 0);
      const max = Number(maxPriceQuery.data?.[0]?.current_price ?? DEFAULT_MAX_PRICE);
      filterOptionsCache = {
        categories: cats.data ?? [],
        marketplaces: mps.data ?? [],
        minPrice: Number.isFinite(min) ? Math.floor(min) : 0,
        maxPrice: Number.isFinite(max) && max >= min ? Math.ceil(max) : DEFAULT_MAX_PRICE,
        savedAt: Date.now(),
      };
      setOptionsError(null);
      setAvailableFilters({
        categories: (cats.data ?? []).map((c) => ({ id: c.id, name: c.name, count: 0, checked: false })),
        marketplaces: (mps.data ?? []).map((m) => ({ id: m.id, name: m.name, count: 0, checked: false })),
        minPrice: Number.isFinite(min) ? Math.floor(min) : 0,
        maxPrice: Number.isFinite(max) && max >= min ? Math.ceil(max) : DEFAULT_MAX_PRICE,
      });
    } catch (error) {
      console.error("Filter options load failed:", error);
      const timedOut = request.signal.aborted;
      request.abort();
      setOptionsError(timedOut ? "O carregamento das opções dos filtros demorou demais. Tente novamente." : "Não foi possível carregar as opções dos filtros.");
    } finally {
      request.dispose();
      setOptionsLoading(false);
    }
  }, []);

  const applyFilters = useCallback(async () => {
    const cacheKey = JSON.stringify([pageType, categoryId ?? null, filters]);
    const cached = filterResultsCache.get(cacheKey);
    if (cached && Date.now() - cached.savedAt < FILTER_CACHE_TTL_MS) {
      setResults(cached.results);
      setTotalResults(cached.totalResults);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const request = createFilterRequestGuard();
    try {
      let q = supabase.from("products").select("*, marketplaces(name)", { count: "exact" }).eq("status", "active");
      if (categoryId) q = q.eq("category_id", categoryId);
      if (pageType !== "category" && filters.categories.length) q = q.in("category_id", filters.categories);
      if (filters.marketplaces.length) q = q.in("marketplace_id", filters.marketplaces);
      if (filters.minPrice > 0) q = q.gte("current_price", filters.minPrice);
      if (filters.maxPrice < DEFAULT_MAX_PRICE) q = q.lte("current_price", filters.maxPrice);
      if (filters.minDiscount > 0) q = q.gte("discount", filters.minDiscount);
      if (filters.minRating > 0) q = q.gte("rating", filters.minRating);
      if (filters.freeShipping) q = q.eq("free_shipping" as never, true);
      if (filters.bestOffer) q = q.eq("is_best_offer", true);
      const { data, error, count } = await Promise.race([
        q.abortSignal(request.signal).order("created_at", { ascending: false }).range(0, 49),
        request.timeoutPromise,
      ]);
      if (error) throw error;
      const nextResults = (data ?? []) as any[];
      const nextTotalResults = count ?? 0;
      if (filterResultsCache.size >= 40 && !filterResultsCache.has(cacheKey)) {
        const oldestKey = filterResultsCache.keys().next().value;
        if (oldestKey) filterResultsCache.delete(oldestKey);
      }
      filterResultsCache.set(cacheKey, { results: nextResults, totalResults: nextTotalResults, savedAt: Date.now() });
      setResults(nextResults);
      setTotalResults(nextTotalResults);
      setError(null);
    } catch (error) {
      console.error("Filtered products load failed:", error);
      const timedOut = request.signal.aborted;
      request.abort();
      setResults([]);
      setTotalResults(0);
      setError(timedOut ? "A consulta demorou demais para responder. Verifique sua conexão e tente novamente." : "Não foi possível carregar os produtos. Verifique sua conexão e tente novamente.");
    } finally {
      request.dispose();
      setLoading(false);
    }
  }, [categoryId, filters, pageType]);

  useEffect(() => {
    setFiltersState(readUrl());
    setUrlReady(true);
  }, []);
  useEffect(() => { void loadOptions(); }, [loadOptions]);
  useEffect(() => { if (urlReady) void applyFilters(); }, [applyFilters, urlReady]);
  useEffect(() => { const onPopState = () => setFiltersState(readUrl()); window.addEventListener("popstate", onPopState); return () => window.removeEventListener("popstate", onPopState); }, []);

  const setFilters = useCallback((patch: Partial<FilterState> | FilterState) => {
    setFiltersState((current) => {
      const next = { ...current, ...patch };
      updateURL(next);
      return next;
    });
  }, [updateURL]);
  const activeFilterCount = useMemo(() => filters.categories.length + filters.marketplaces.length + (filters.minPrice > availableFilters.minPrice ? 1 : 0) + (filters.maxPrice < availableFilters.maxPrice ? 1 : 0) + (filters.minDiscount > 0 ? 1 : 0) + (filters.minRating > 0 ? 1 : 0) + (filters.freeShipping ? 1 : 0) + (filters.bestOffer ? 1 : 0), [availableFilters, filters]);
  const clearFilters = useCallback(() => { const next = { ...defaults, minPrice: availableFilters.minPrice, maxPrice: availableFilters.maxPrice }; setFiltersState(next); updateURL(next); }, [availableFilters.maxPrice, availableFilters.minPrice, updateURL]);
  return { filters, setFilters, availableFilters, results, totalResults, loading, optionsLoading, error, optionsError, retry: applyFilters, retryOptions: loadOptions, activeFilterCount, clearFilters };
}
