import {createClient} from "@supabase/supabase-js";
import {appendFile} from "node:fs/promises";
import {randomBytes} from "node:crypto";

const url=process.env.SUPABASE_URL;
const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
const masterId=process.env.RUBI_QA_MASTER_USER_ID;
const envFile=process.env.GITHUB_ENV;
if(!url||!serviceKey||!masterId||!envFile)throw new Error("Local Supabase, disposable Master and GITHUB_ENV are required.");
if(!["127.0.0.1","localhost","::1"].includes(new URL(url).hostname))throw new Error("Refusing Story fixtures outside local Supabase.");
const db=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
const run=(process.env.GITHUB_RUN_ID||randomBytes(6).toString("hex")).replace(/[^a-zA-Z0-9]/g,"");
async function setEnv(key,value){if(/[\r\n]/.test(String(value)))throw new Error("Invalid fixture environment value.");await appendFile(envFile,`${key}=${value}\n`,{encoding:"utf8",mode:0o600});}
async function rpc(name,args){const {data,error}=await db.rpc(name,args);if(error)throw new Error(`${name} failed: ${error.message}`);return data;}
async function createReviewedMovement(productId,values){
 const evidence=values.evidence_notes;
 if(typeof evidence!=="string"||evidence.trim().length<40||evidence.trim().length>1400)
  throw new Error("Story fixture evidence must satisfy the Master review contract.");
 const draftRows=await rpc("rubi_mutate_movement_audited",{
  p_action:"create",p_id:null,p_product_id:productId,p_expected_revision:null,p_actor:masterId,
  p_values:{...values,status:"draft"}
 });
 const movementId=draftRows?.[0]?.id;
 const draftRevision=Number(draftRows?.[0]?.revision);
 if(!movementId||!Number.isInteger(draftRevision)||draftRevision<1)
  throw new Error("Disposable draft movement was not created with a valid revision.");
 await rpc("rubi_record_audience_review_audited",{
  p_movement_id:movementId,p_expected_revision:draftRevision,p_outcome:"document_reviewed",
  p_reviewer_note:"Revisão documental sintética do fixture local de QA; não representa validação de mercado.",
  p_source_reference:"fixture://rubi-local-story-qa",p_actor:masterId
 });
 const reviewedRows=await rpc("rubi_mutate_movement_audited",{
  p_action:"update",p_id:movementId,p_product_id:productId,p_expected_revision:draftRevision,p_actor:masterId,
  p_values:{...values,status:"review"}
 });
 if(reviewedRows?.[0]?.id!==movementId||Number(reviewedRows?.[0]?.revision)!==draftRevision+1)
  throw new Error("Disposable movement did not enter editorial review at the reviewed revision.");
 return reviewedRows;
}

const supplierName=`RUBI QA Story Supplier ${run}`;
const supplierRows=await rpc("rubi_save_supplier_audited",{p_id:null,p_revision:null,p_name:supplierName,p_mode:"supplier",p_active:true,p_host:"checkout.example.test",p_actor:masterId});
const supplierId=supplierRows?.[0]?.saved_id;
await setEnv("RUBI_QA_CHECKOUT_ALLOWED_HOSTS","checkout.example.test");
if(!supplierId)throw new Error("Disposable Story supplier was not created.");
await setEnv("RUBI_QA_CATALOG_SUPPLIER_ID",supplierId);
await setEnv("RUBI_QA_CATALOG_SUPPLIER_NAME",supplierName);
const productTitle=`RUBI QA Story Product ${run}`;
const productRows=await rpc("rubi_save_hub_product_audited",{p_id:null,p_expected_revision:null,p_actor:masterId,p_values:{
 supplier_id:supplierId,title:productTitle,description:"Produto sintético exclusivo do teste local Story para oferta.",image_url:null,
 category:"QA local",sku:`RUBI-QA-STORY-${run}`,retail_price:19.9,supplier_cost:8,b2b_base_price:null,
 min_b2b_quantity:1,active:false,checkout_url:null,checkout_verified:false
}});
const productId=productRows?.[0]?.product_id;
if(!productId)throw new Error("Disposable Story product was not created.");
const movementRows=await createReviewedMovement(productId,{
 name:"Movimento QA consumidor",audience:"consumer",buyer_persona:"Pessoa avaliando uma oferta de demonstração em ambiente isolado.",
 problem:"Precisa conferir a apresentação do produto antes de decidir se deseja conhecer a oferta.",
 desired_outcome:"Visualizar a história do produto e chegar à mesma oferta oficial da vitrine.",
 truthful_promise:"O Story apresenta somente informações sintéticas de teste, sem alegações de resultado comercial.",
 differentiator:"Percurso automatizado e descartável, separado de clientes e dados reais.",
 narrative:"Jornada sintética de qualidade para verificar a exibição do Story aprovado e a navegação até a pré-compra do produto correspondente.",
 evidence_notes:"Dados fictícios criados exclusivamente no Supabase local descartável para validação automatizada."});
const movementId=movementRows?.[0]?.id;
if(!movementId)throw new Error("Disposable reviewed movement was not created.");
const storyRows=await rpc("rubi_save_story_draft_audited",{p_actor:masterId,p_id:null,p_expected_revision:null,p_product:productId,p_movement:movementId,
 p_title:"Story de validação da jornada RUBI",p_description:"Conteúdo sintético de QA para validar a navegação do Story até a oferta correspondente no ambiente local isolado.",
 p_video_url:"https://cdn.example.test/rubi-qa-story.mp4",p_poster_url:null,
 p_evidence:"Mídia e direitos fictícios exclusivamente para teste automatizado local.",p_rights:true,p_position:0
});
const storyId=storyRows?.[0]?.saved_id;
if(!storyId)throw new Error("Disposable Story draft was not created.");
await setEnv("RUBI_QA_STORY_PRODUCT_ID",productId);
await setEnv("RUBI_QA_STORY_ID",storyId);
await setEnv("RUBI_QA_STORY_TITLE","Story de validação da jornada RUBI");
await setEnv("RUBI_QA_STORY_PRODUCT_TITLE",productTitle);
const approvedProductTitle="RUBI QA Approved Story Product "+run;
const approvedProductRows=await rpc("rubi_save_hub_product_audited",{p_id:null,p_expected_revision:null,p_actor:masterId,p_values:{
 supplier_id:supplierId,title:approvedProductTitle,description:"Produto sintético local para validar Story aprovado e pré-checkout sem efetuar pagamento.",image_url:null,
 category:"QA local",sku:"RUBI-QA-STORY-APPROVED-"+run,retail_price:19.9,supplier_cost:8,b2b_base_price:null,
 min_b2b_quantity:1,active:true,checkout_url:"https://checkout.example.test/qa-no-payment",checkout_verified:true
}});
const approvedProductId=approvedProductRows?.[0]?.product_id;
if(!approvedProductId)throw new Error("Disposable approved Story product was not created.");
const approvedMovementRows=await createReviewedMovement(approvedProductId,{
 name:"Movimento QA aprovado consumidor",audience:"consumer",buyer_persona:"Pessoa avaliando uma oferta sintética em ambiente local.",
 problem:"Precisa conferir a apresentação do produto antes de decidir se deseja conhecer a oferta.",
 desired_outcome:"Visualizar o Story aprovado e chegar à pré-compra do mesmo produto.",
 truthful_promise:"Conteúdo inteiramente sintético de teste, sem alegações comerciais ou promessa de resultado.",
 differentiator:"Percurso local isolado, sem interação com clientes ou pagamentos reais.",
 narrative:"Story sintético aprovado apenas para validar a jornada interna Story → produto → pré-checkout.",
 evidence_notes:"Dados fictícios locais; domínio example.test reservado para documentação e não representa fornecedor real."});
const approvedMovementId=approvedMovementRows?.[0]?.id;
if(!approvedMovementId)throw new Error("Disposable approved Story movement was not created.");
const approvedStoryRows=await rpc("rubi_save_story_draft_audited",{p_actor:masterId,p_id:null,p_expected_revision:null,p_product:approvedProductId,p_movement:approvedMovementId,
 p_title:"Story aprovado de validação RUBI",p_description:"Story sintético local para verificar exibição pública controlada e navegação até a pré-compra do mesmo produto.",
 p_video_url:"https://cdn.example.test/rubi-qa-approved-story.mp4",p_poster_url:null,
 p_evidence:"Fixture sintética de QA local. Nenhuma mídia comercial real, venda ou autorização de fornecedor externo é alegada.",p_rights:true,p_position:0
});
const approvedStoryId=approvedStoryRows?.[0]?.saved_id;
if(!approvedStoryId)throw new Error("Disposable approved Story draft was not created.");
// Exercise the audited expiry RPC against the disposable local database, including a stale
// revision. The stale attempt must neither mutate the Story nor append an audit row.
const {data:expiryBaseline,error:expiryReadError}=await db.from("rubi_product_stories")
 .select("revision,expires_at").eq("id",approvedStoryId).single();
if(expiryReadError||!expiryBaseline)throw new Error("Could not read disposable Story revision for expiry concurrency QA.");
const {count:expiryAuditBefore,error:expiryAuditReadError}=await db.from("admin_audit_log")
 .select("id",{count:"exact",head:true}).eq("entity_type","rubi_product_story").eq("entity_id",approvedStoryId)
 .in("action_type",["RUBI_STORY_EXPIRY_SET","RUBI_STORY_EXPIRY_CLEARED"]);
if(expiryAuditReadError)throw new Error("Could not read Story expiry audit baseline.");
const validExpiry=new Date(Date.now()+60*60*1000).toISOString();
const validExpiryRows=await rpc("rubi_set_story_expiry_audited",{
 p_story_id:approvedStoryId,p_product_id:approvedProductId,p_expected_revision:Number(expiryBaseline.revision),
 p_expires_at:validExpiry,p_actor:masterId
});
const validExpiryRevision=Number(validExpiryRows?.[0]?.new_revision);
if(validExpiryRevision!==Number(expiryBaseline.revision)+1)throw new Error("Valid Story expiry did not advance the revision exactly once.");
const staleExpiryAttempt=await db.rpc("rubi_set_story_expiry_audited",{
 p_story_id:approvedStoryId,p_product_id:approvedProductId,p_expected_revision:Number(expiryBaseline.revision),
 p_expires_at:new Date(Date.now()+2*60*60*1000).toISOString(),p_actor:masterId
});
if(!staleExpiryAttempt.error)throw new Error("Stale Story expiry revision unexpectedly succeeded.");
const {data:expiryAfter,error:expiryAfterError}=await db.from("rubi_product_stories")
 .select("revision,expires_at").eq("id",approvedStoryId).single();
const {count:expiryAuditAfter,error:expiryAuditAfterError}=await db.from("admin_audit_log")
 .select("id",{count:"exact",head:true}).eq("entity_type","rubi_product_story").eq("entity_id",approvedStoryId)
 .in("action_type",["RUBI_STORY_EXPIRY_SET","RUBI_STORY_EXPIRY_CLEARED"]);
if(expiryAfterError||expiryAuditAfterError||!expiryAfter)throw new Error("Could not verify stale Story expiry outcome.");
if(Number(expiryAfter.revision)!==validExpiryRevision||Date.parse(expiryAfter.expires_at)!==Date.parse(validExpiry))throw new Error("Stale Story expiry attempt changed persisted state.");
if(expiryAuditAfter!==Number(expiryAuditBefore??0)+1)throw new Error("Stale Story expiry attempt unexpectedly wrote an audit event.");
await setEnv("RUBI_QA_APPROVED_STORY_PRODUCT_ID",approvedProductId);
await setEnv("RUBI_QA_APPROVED_STORY_ID",approvedStoryId);
await setEnv("RUBI_QA_APPROVED_STORY_TITLE","Story aprovado de validação RUBI");
await setEnv("RUBI_QA_APPROVED_STORY_PRODUCT_TITLE",approvedProductTitle);

const rightsProductTitle="RUBI QA Rights Gate Product "+run;
const rightsProductRows=await rpc("rubi_save_hub_product_audited",{p_id:null,p_expected_revision:null,p_actor:masterId,p_values:{
 supplier_id:supplierId,title:rightsProductTitle,description:"Produto sintético local para validar bloqueio por ausência de direitos.",image_url:null,
 category:"QA local",sku:"RUBI-QA-STORY-RIGHTS-"+run,retail_price:19.9,supplier_cost:8,b2b_base_price:null,
 min_b2b_quantity:1,active:true,checkout_url:"https://checkout.example.test/qa-no-payment",checkout_verified:true
}});
const rightsProductId=rightsProductRows?.[0]?.product_id;
if(!rightsProductId)throw new Error("Disposable rights-gate product was not created.");
const rightsMovementRows=await createReviewedMovement(rightsProductId,{
 name:"Movimento QA direitos consumidor",audience:"consumer",buyer_persona:"Pessoa avaliando uma oferta sintética local.",
 problem:"Precisa conferir a apresentação antes de conhecer a oferta.",desired_outcome:"Visualizar o Story e chegar à pré-compra do mesmo produto.",
 truthful_promise:"Conteúdo sintético sem alegações comerciais.",differentiator:"Teste isolado sem clientes ou pagamentos reais.",
 narrative:"Movimento exclusivo para validar o bloqueio de publicação quando direitos não foram confirmados.",
 evidence_notes:"Fixture fictícia e descartável de QA local."});
const rightsMovementId=rightsMovementRows?.[0]?.id;
if(!rightsMovementId)throw new Error("Disposable rights-gate movement was not created.");
const rightsStoryRows=await rpc("rubi_save_story_draft_audited",{p_actor:masterId,p_id:null,p_expected_revision:null,p_product:rightsProductId,p_movement:rightsMovementId,
 p_title:"Story sem direitos confirmados — QA",p_description:"Story sintético privado para testar bloqueio de publicação sem confirmação de direitos de uso.",
 p_video_url:"https://cdn.example.test/rubi-qa-rights-story.mp4",p_poster_url:null,
 p_evidence:"Direitos intencionalmente não confirmados neste fixture local.",p_rights:false,p_position:0
});
const rightsStoryId=rightsStoryRows?.[0]?.saved_id;
if(!rightsStoryId)throw new Error("Disposable rights-gate Story was not created.");
await setEnv("RUBI_QA_RIGHTS_PRODUCT_ID",rightsProductId);
await setEnv("RUBI_QA_RIGHTS_STORY_TITLE","Story sem direitos confirmados — QA");


const staleMovementRows=await createReviewedMovement(approvedProductId,{
 name:"Movimento QA revisão obsoleta",audience:"consumer",buyer_persona:"Pessoa avaliando uma oferta sintética local.",
 problem:"Precisa conferir a apresentação antes de conhecer a oferta.",desired_outcome:"Visualizar apenas conteúdo ainda revisado.",
 truthful_promise:"Conteúdo sintético sem alegações comerciais.",differentiator:"Teste local isolado.",
 narrative:"Fixture para provar que a Story some da vitrine quando a revisão do movimento muda.",
 evidence_notes:"Fixture fictícia de QA local descartável; sem dados pessoais, mídia comercial ou validação de mercado."});
const staleMovementId=staleMovementRows?.[0]?.id;
const staleMovementRevision=Number(staleMovementRows?.[0]?.revision);
if(!staleMovementId||!Number.isInteger(staleMovementRevision)||staleMovementRevision<1)
 throw new Error("Stale-revision movement was not created with a valid revision.");
const staleStoryRows=await rpc("rubi_save_story_draft_audited",{p_actor:masterId,p_id:null,p_expected_revision:null,p_product:approvedProductId,p_movement:staleMovementId,
 p_title:"Story com revisão editorial obsoleta — QA",p_description:"Story sintético para comprovar remoção automática da vitrine após alteração do movimento revisado.",
 p_video_url:"https://cdn.example.test/rubi-qa-stale-story.mp4",p_poster_url:null,
 p_evidence:"Fixture sintética local sem mídia comercial real.",p_rights:true,p_position:1
});
const staleStoryId=staleStoryRows?.[0]?.saved_id;
if(!staleStoryId)throw new Error("Stale-revision Story draft was not created.");
await rpc("rubi_set_story_approval_audited",{p_story_id:staleStoryId,p_product_id:approvedProductId,p_expected_revision:1,p_approved:true,p_actor:masterId});
const editedMovementRows=await rpc("rubi_mutate_movement_audited",{p_action:"update",p_id:staleMovementId,p_product_id:approvedProductId,p_expected_revision:staleMovementRevision,p_actor:masterId,p_values:{
 name:"Movimento QA revisão alterada",audience:"consumer",buyer_persona:"Pessoa avaliando uma oferta sintética local.",
 problem:"Precisa conferir a apresentação atualizada antes de conhecer a oferta.",desired_outcome:"Visualizar apenas conteúdo ainda revisado.",
 truthful_promise:"Conteúdo sintético sem alegações comerciais.",differentiator:"Teste local isolado.",
 narrative:"Revisão alterada depois da aprovação para invalidar a versão anteriormente fixada pela Story.",
 evidence_notes:"Fixture fictícia de QA local descartável; sem dados pessoais, mídia comercial ou validação de mercado.",status:"draft"
}});
if(Number(editedMovementRows?.[0]?.revision)!==staleMovementRevision+1)
 throw new Error("Movement revision did not advance exactly once after editorial update.");
await setEnv("RUBI_QA_STALE_STORY_TITLE","Story com revisão editorial obsoleta — QA");

process.stdout.write("Disposable supplier, unpublished product without verified checkout, reviewed consumer movement and private Story draft created in local Supabase. No checkout or payment evidence was fabricated.\n");


async function createPublicationGateFixture(kind,{supplierActive=true,productActive=true}={}){
 const suffix=kind.toUpperCase()+"-"+run;
 const supplier=await rpc("rubi_save_supplier_audited",{p_id:null,p_revision:null,p_name:"RUBI QA "+suffix,p_mode:"supplier",p_active:true,p_host:"checkout.example.test",p_actor:masterId});
 const gateSupplierId=supplier?.[0]?.saved_id;
 if(!gateSupplierId)throw new Error("Disposable "+kind+" supplier was not created.");
 const title="RUBI QA "+suffix+" Product";
 const product=await rpc("rubi_save_hub_product_audited",{p_id:null,p_expected_revision:null,p_actor:masterId,p_values:{
  supplier_id:gateSupplierId,title,description:"Produto sintético descartável para teste isolado de elegibilidade comercial.",image_url:null,
  category:"QA local",sku:"RUBI-QA-"+suffix,retail_price:19.9,supplier_cost:8,b2b_base_price:null,
  min_b2b_quantity:1,active:productActive,checkout_url:"https://checkout.example.test/qa-no-payment",checkout_verified:true
 }});
 const gateProductId=product?.[0]?.product_id;
 if(!gateProductId)throw new Error("Disposable "+kind+" product was not created.");
 // The audited product RPC correctly forbids creating an active product under an
 // inactive supplier. Create the eligible product first, then deactivate its
 // supplier through the audited supplier RPC to isolate that approval gate.
 if(!supplierActive){
  const deactivated=await rpc("rubi_save_supplier_audited",{p_id:gateSupplierId,p_revision:1,p_name:"RUBI QA "+suffix,p_mode:"supplier",p_active:false,p_host:"checkout.example.test",p_actor:masterId});
  if(Number(deactivated?.[0]?.saved_revision)!==2)throw new Error("Disposable supplier deactivation was not persisted.");
 }
 const movement=await createReviewedMovement(gateProductId,{
  name:"Movimento QA "+suffix,audience:"consumer",buyer_persona:"Pessoa avaliando uma oferta sintética local.",
  problem:"Precisa conferir a apresentação antes de conhecer a oferta.",desired_outcome:"Visualizar conteúdo autorizado e atual.",
  truthful_promise:"Conteúdo sintético sem alegações comerciais.",differentiator:"Teste local isolado.",
  narrative:"Movimento descartável para validar os bloqueios de elegibilidade comercial.",evidence_notes:"Fixture fictícia de QA local descartável; sem dados pessoais, mídia comercial ou validação de mercado."});
 const gateMovementId=movement?.[0]?.id;
 if(!gateMovementId)throw new Error("Disposable "+kind+" movement was not created.");
 const story=await rpc("rubi_save_story_draft_audited",{p_actor:masterId,p_id:null,p_expected_revision:null,p_product:gateProductId,p_movement:gateMovementId,
  p_title:"Story "+kind+" — QA",p_description:"Story sintético privado para validar o bloqueio comercial no ambiente local.",
  p_video_url:"https://cdn.example.test/rubi-qa-"+kind+".mp4",p_poster_url:null,
  p_evidence:"Fixture fictícia local; direitos confirmados apenas para isolar o gate comercial.",p_rights:true,p_position:0
 });
 if(!story?.[0]?.saved_id)throw new Error("Disposable "+kind+" Story was not created.");
 const key=kind==="inactive-product"?"INACTIVE_PRODUCT":"INACTIVE_SUPPLIER";
 await setEnv("RUBI_QA_"+key+"_PRODUCT_ID",gateProductId);
 await setEnv("RUBI_QA_"+key+"_STORY_TITLE","Story "+kind+" — QA");
}
await createPublicationGateFixture("inactive-product",{supplierActive:true,productActive:false});
await createPublicationGateFixture("inactive-supplier",{supplierActive:false,productActive:true});


// Dedicated eligible RUBI Store product for Video Commerce multi-catalog runtime QA.
// It is created through the existing audited Hub RPC and remains inside disposable local Supabase.
const videoHubProductRows=await rpc("rubi_save_hub_product_audited",{
 p_id:null,p_expected_revision:null,p_actor:masterId,p_values:{
  supplier_id:supplierId,
  title:"RUBI QA Video Multi-catalog Hub Product "+run,
  description:"Produto sintético exclusivo do teste local de associação de vídeos ao catálogo RUBI Store.",
  image_url:null,category:"QA local",sku:"RUBI-QA-VIDEO-HUB-"+run,
  retail_price:29.9,supplier_cost:10,b2b_base_price:null,min_b2b_quantity:1,
  active:true,checkout_url:"https://checkout.example.test/qa-video-no-payment",checkout_verified:true
 }
});
const videoHubProductId=videoHubProductRows?.[0]?.product_id;
if(!videoHubProductId)throw new Error("Disposable eligible RUBI Store video product was not created.");
await setEnv("RUBI_QA_VIDEO_HUB_PRODUCT_ID",videoHubProductId);
process.stdout.write("Disposable eligible RUBI Store product created for typed Video Commerce multi-catalog runtime QA. No real checkout or payment was initiated.\\n");
