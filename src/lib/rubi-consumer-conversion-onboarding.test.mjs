import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL(p,import.meta.url),"utf8");

test("consumer precheckout invitation is persuasive, optional and preserves the purchase path",()=>{
 const pre=read("../components/store/RubiPreCheckout.tsx");
 assert.match(pre,/Sua experiência RUBI começa aqui/);
 assert.match(pre,/Salve produtos favoritos/);
 assert.match(pre,/Escolha categorias de interesse/);
 assert.match(pre,/A conta é opcional/);
 assert.match(pre,/Continuar sem cadastro/);
 assert.match(pre,/returnTo, audience: "consumer"/);
 assert.match(pre,/origin === "partner" \? partnerCode : undefined/);
 assert.match(pre,/seguir para a compra sem se cadastrar/);
 assert.match(pre,/window\.location\.assign\(url\.toString\(\)\)/);
});

test("consumer education explains concrete value without guaranteed benefits or forced signup",()=>{
 const guide=read("../components/growth/RubiConversionGuide.tsx");
 assert.match(guide,/Mais descoberta, menos procura/);
 assert.match(guide,/salvar favoritos/);
 assert.match(guide,/O cadastro é opcional/);
 assert.match(guide,/não garante desconto ou benefício/);
 const onboarding=read("../routes/onboarding.tsx");
 assert.match(onboarding,/Quais categorias mais interessam a você/);
 assert.match(onboarding,/Descubra mais\. Encontre melhor/);
 assert.match(onboarding,/Você pode alterar depois no perfil/);
 assert.match(onboarding,/Perfil registrado!/);
});

test("signup and login retain the product return journey and partner acquisition disclosure",()=>{
 const register=read("../routes/register.tsx");
 const auth=read("../routes/auth.tsx");
 assert.match(register,/safeOfferReturn/);
 assert.match(register,/rubi_new_account_activation/);
 assert.match(register,/returnTo: search\.returnTo/);
 assert.match(auth,/bindMyPartnerCustomerAcquisition/);
 assert.match(auth,/search\.audience/);
 assert.match(auth,/safeReturn/);
});


test("precheckout authentication callback preserves consumer intent for email and Google and returns existing consumers to the offer",()=>{
 const auth=read("../routes/auth.tsx");
 const register=read("../routes/register.tsx");
 const onboarding=read("../routes/onboarding.tsx");
 const pre=read("../components/store/RubiPreCheckout.tsx");
 assert.match(pre,/audience: "consumer"/);
 assert.match(auth,/if \(!search\.partner_ref && !search\.ref && !search\.returnTo && !search\.audience\) return/);
 assert.match(auth,/if \(search\.ref\) \{/);
 assert.match(auth,/campaignId: search\.campaign_id \?\? null/);
 assert.match(auth,/commercial_profiles/);
 assert.match(auth,/eq\("audience", "consumer"\)/);
 assert.match(auth,/safeReturn \?\? "\/feed"/);
 assert.match(auth,/signInWithOAuth/);
 assert.match(auth,/provider: "google"/);
 assert.match(register,/signInWithOAuth/);
 assert.match(register,/audience: search\.audience/);
 assert.match(onboarding,/metadata\[['"]full_name['"]\]/);
 assert.match(onboarding,/audience === "consumer"/);
});

test("consumer onboarding is the default and audience switching is not exposed in the consumer journey",()=>{
 const onboarding=read("../routes/onboarding.tsx");
 assert.match(onboarding, /: "consumer"/);
 assert.doesNotMatch(onboarding, /const audiences = \[/);
 assert.doesNotMatch(onboarding, /audiences\.map/);
 assert.match(onboarding, /audience === "consumer"/);
});

test("product cards show savings only when the reference price is valid and never invent installment terms",()=>{
 const card=read("../components/product/ProductCard.tsx");
 assert.match(card,/previousPrice > price && price > 0/);
 assert.match(card,/Você economiza/);
 assert.match(card,/verifiedDiscount/);
 assert.doesNotMatch(card,/ou 10x de R\$/);
 assert.doesNotMatch(card,/Oferta Verificada por IA/);
});

test("search suggestions isolate private history by authenticated user and refresh on session changes", () => {
 const search = read("../components/search/InstantSearch.tsx");
 assert.match(search, /queryKey: \["instant-search-suggestions", authReady, userId, normalizeSearch\(term\)\]/);
 assert.match(search, /enabled: open && term\.length >= 2/);
 assert.match(search, /setTimeout\(\(\) => setTerm\(input\.trim\(\)\), 180\)/);
 assert.match(search, /authReady && userId/);
 assert.match(search, /onAuthStateChange/);
 assert.match(search, /setUserId\(session\?\.user\.id \?\? null\)/);
 assert.match(search, /eq\("user_id", userId\)/);
 assert.doesNotMatch(search, /queryKey: \["instant-search-suggestions", term\]/);
 assert.match(search, /queryKey: \["instant-consumer-search", term\]/);
 assert.match(search, /queryKey: \["instant-rubi-store-catalog"\]/);
 assert.match(search, /const filteredMarketplace = React.useMemo\(\(\) =>/);
});

test("generic consumer login returns existing consumers to Feed without hijacking protected workspace returns",()=>{
 const auth=read("../routes/auth.tsx");
 assert.match(auth,/search\\.audience === "consumer" \\|\\| !search\\.audience/);
 assert.match(auth,/const isProtectedWorkspaceReturn = Boolean/);
 assert.match(auth,/^\\/\\(\\?:admin\\|wholesale\\|partner\\\\/portal\\)/);
 assert.match(auth,/if \\(!search\\.audience && isProtectedWorkspaceReturn\\)/);
 assert.match(auth,/navigate\\(\\{ to: safeReturn!, replace: true \\}\\)/);
 assert.match(auth,/navigate\\(\\{ to: safeReturn \\?\\? "\\/feed", replace: true \\}\\)/);
 assert.match(auth,/audience: "consumer", returnTo: safeReturn \\?\\? undefined/);
});
