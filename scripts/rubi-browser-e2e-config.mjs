import {parseDeploymentOrigin} from "./rubi-live-storefront-smoke.mjs";

export const RUBI_BROWSER_PATHS=Object.freeze({
 home:"/",store:"/hub-shop",videos:"/videos",feed:"/feed",search:"/search?q=",categories:"/categories",deals:"/deals",wholesale:"/wholesale",partner:"/partner/portal",master:"/admin"
});
export function browserTarget(raw){
 if(raw){
  const url=new URL(raw);
  const loopbackHosts=new Set(["127.0.0.1","localhost","[::1]"]);
  if(url.protocol==="http:"&&loopbackHosts.has(url.hostname)&&!url.username&&!url.password&&url.pathname==="/"&&!url.search&&!url.hash){
   return url.origin;
  }
 }
 return parseDeploymentOrigin(raw);
}
export function sameOriginNavigation(origin,actual){
 try {
  const url=new URL(actual);
  return url.origin===origin;
 } catch {return false;}
}
export function externalCheckoutNotPermitted(url){
 const lower=String(url).toLowerCase();
 return !lower.startsWith("https://")||/\/checkout|\/pay(?:ment)?(?:[/?#]|$)/i.test(lower);
}
