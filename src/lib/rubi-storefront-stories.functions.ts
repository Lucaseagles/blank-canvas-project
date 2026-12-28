import {createServerFn} from "@tanstack/react-start";
import {approvedRubiCheckout} from "./rubi-checkout-validation";
import {canServeVersionedRubiStory,validRubiStoryMediaUrl} from "./rubi-product-stories";

export type RubiStoryDiscoveryItem={
 id:string;productId:string;productTitle:string;title:string;description:string;
 videoUrl:string;posterUrl:string|null;retailPrice:number;
};
/** Public discovery never fetches unpublished products, private evidence or supplier costs. */
export const getRubiStorefrontStories=createServerFn({method:"GET"}).handler(async()=>{
 const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
 const db=supabaseAdmin as any;
 const selectStories=(includeExpiry:boolean)=>{
  let query=db.from("rubi_product_stories")
   .select(includeExpiry
    ?"id,product_id,title,description,video_url,poster_url,position,movement_id,approved_movement_revision,status,rights_confirmed,expires_at"
    :"id,product_id,title,description,video_url,poster_url,position,movement_id,approved_movement_revision,status,rights_confirmed")
   .eq("status","approved").eq("rights_confirmed",true);
  if(includeExpiry)query=query.or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);
  return query.order("updated_at",{ascending:false}).limit(60);
 };
 let storyResult=await selectStories(true);
 const expiryMissing=storyResult.error&&/expires_at/i.test(String(storyResult.error.message??""))&&
  /(column|schema cache|could not find|does not exist)/i.test(String(storyResult.error.message??""));
 if(expiryMissing)storyResult=await selectStories(false);
 if(storyResult.error)throw storyResult.error;
 const stories=(storyResult.data??[]).map((story:any)=>({...story,expires_at:story.expires_at??null}));
 const mediaCandidates=(stories??[]).filter((story:{video_url:string;poster_url:string|null})=>
  validRubiStoryMediaUrl(story.video_url,"video")&&
  (!story.poster_url||validRubiStoryMediaUrl(story.poster_url,"poster"))
 );
 const movementIds=[...new Set(mediaCandidates.map((story:any)=>story.movement_id).filter((id:any):id is string=>typeof id==="string"))];
 if(!movementIds.length)return [] as RubiStoryDiscoveryItem[];
 const {data:movements,error:movementError}=await db.from("rubi_movements")
  .select("id,product_id,status,audience,revision")
  .in("id",movementIds);
 if(movementError)throw movementError;
 const movementById=new Map<string,any>((movements??[]).map((movement:any)=>[movement.id,movement]));
 const candidates=mediaCandidates.filter((story:any)=>
  canServeVersionedRubiStory(story,movementById.get(story.movement_id)??null,story.product_id)
 );
 const ids=[...new Set(candidates.map((s:{product_id:string})=>s.product_id))];
 if(!ids.length)return [] as RubiStoryDiscoveryItem[];
 const {data:products,error:productError}=await db.from("hub_products")
  .select("id,title,retail_price,active,checkout_url,checkout_verified,hub_suppliers!inner(active,checkout_host)")
  .in("id",ids).eq("active",true).eq("checkout_verified",true)
  .eq("hub_suppliers.active",true).gt("retail_price",0);
 if(productError)throw productError;
 const publicProducts=new Map<string,any>((products??[])
  .filter((p:any)=>approvedRubiCheckout(p))
  .map((p:any)=>[p.id,p]));
 const picked=new Set<string>();
 const result:RubiStoryDiscoveryItem[]=[];
 for(const story of candidates){
  const product=publicProducts.get(story.product_id);
  if(!product||picked.has(story.product_id))continue;
  picked.add(story.product_id);
  result.push({
   id:story.id,productId:story.product_id,productTitle:product.title,
   title:story.title,description:story.description,videoUrl:story.video_url,
   posterUrl:story.poster_url,retailPrice:Number(product.retail_price),
  });
  if(result.length>=8)break;
 }
 return result;
});
