import { createServerFn } from "@tanstack/react-start";
import { approvedRubiCheckout } from "./rubi-checkout-validation";
import { z } from "zod";

export const getMyPartnerVisitStats = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ accessToken: z.string().min(1) }).parse(input))
  .handler(async ({ data: input }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Serviço de autenticação indisponível.");
    const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: verified, error: authError } = await auth.auth.getClaims(input.accessToken);
    const userId = verified?.claims?.sub;
    if (authError || !userId) throw new Error("Sessão inválida.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error: profileError } = await (supabaseAdmin as any)
      .from("commercial_profiles").select("id").eq("user_id", userId)
      .eq("audience", "partner").eq("status", "approved").maybeSingle();
    if (profileError) throw profileError;
    if (!profile) return { links: 0, visits: 0, precheckoutViews: 0, byProduct: [] };
    const { data: links, error: linksError } = await (supabaseAdmin as any)
      .from("hub_partner_referral_links").select("id,product_id")
      .eq("commercial_profile_id", profile.id).eq("active", true).limit(200);
    if (linksError) throw linksError;
    if (!links?.length) return { links: 0, visits: 0, precheckoutViews: 0, byProduct: [] };
    const { data: grants, error: grantsError } = await (supabaseAdmin as any)
      .from("hub_partner_product_grants").select("product_id")
      .eq("commercial_profile_id", profile.id).eq("active", true).limit(200);
    if (grantsError) throw grantsError;
    const allowedIds = (grants ?? []).map((grant: { product_id: string }) => grant.product_id);
    if (!allowedIds.length) return { links: 0, visits: 0, precheckoutViews: 0, byProduct: [] };
    const { data: products, error: productsError } = await (supabaseAdmin as any)
      .from("hub_products").select("id,checkout_url,checkout_verified,hub_suppliers!inner(active,checkout_host)")
      .in("id", allowedIds).eq("hub_suppliers.active", true).eq("active", true).gt("retail_price", 0);
    if (productsError) throw productsError;
    const publishedIds = new Set((products ?? []).filter((product: any) => approvedRubiCheckout(product)).map((product: { id: string }) => product.id));
    const eligibleLinks = links.filter((link: { product_id: string }) => publishedIds.has(link.product_id));
    const byProduct = await Promise.all(eligibleLinks.map(async (link: { id: string; product_id: string }) => {
      const [visits, precheckout] = await Promise.all([
        (supabaseAdmin as any).from("hub_partner_referral_visits").select("id", { count: "exact", head: true })
          .eq("referral_link_id", link.id),
        (supabaseAdmin as any).from("hub_partner_referral_visits").select("id", { count: "exact", head: true })
          .eq("referral_link_id", link.id).not("precheckout_viewed_at", "is", null),
      ]);
      if (visits.error) throw visits.error;
      if (precheckout.error) throw precheckout.error;
      return { productId: link.product_id, visits: visits.count ?? 0, precheckoutViews: precheckout.count ?? 0 };
    }));
    return { links: eligibleLinks.length, visits: byProduct.reduce((sum, item) => sum + item.visits, 0), precheckoutViews: byProduct.reduce((sum, item) => sum + item.precheckoutViews, 0), byProduct };
  });
