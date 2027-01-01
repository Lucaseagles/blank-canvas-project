import {readFile,writeFile,mkdir} from "node:fs/promises";
import {resolve} from "node:path";

export const RUBI_TEST_MATRIX=[
 {id:"home_mobile",title:"Pilar 01 — Home carrega a entrada premium e os caminhos de descoberta",project:"mobile",area:"Pilar 01 · Home",kind:"browser_public"},
 {id:"home_desktop",title:"Pilar 01 — Home carrega a entrada premium e os caminhos de descoberta",project:"desktop",area:"Pilar 01 · Home",kind:"browser_public"},
 {id:"feed_mobile",title:"Pilar 02 — Feed abre sem login e oferece descoberta e acesso à loja",project:"mobile",area:"Pilar 02 · Feed",kind:"browser_public"},
 {id:"feed_desktop",title:"Pilar 02 — Feed abre sem login e oferece descoberta e acesso à loja",project:"desktop",area:"Pilar 02 · Feed",kind:"browser_public"},
 {id:"search_mobile",title:"Pilar 03 — Busca aceita consulta e apresenta seus controles",project:"mobile",area:"Pilar 03 · Busca",kind:"browser_public"},
 {id:"search_desktop",title:"Pilar 03 — Busca aceita consulta e apresenta seus controles",project:"desktop",area:"Pilar 03 · Busca",kind:"browser_public"},
 {id:"categories_mobile",title:"Pilar 03 — Categorias permite buscar, filtrar e limpar filtros",project:"mobile",area:"Pilar 03 · Categorias",kind:"browser_public"},
 {id:"products_spa_mobile",title:"clique em Achadinhos abre /products e revela o conteúdo",project:"mobile",area:"Pilar 05 · Achadinhos",kind:"browser_public"},
 {id:"products_spa_desktop",title:"clique em Achadinhos abre /products e revela o conteúdo",project:"desktop",area:"Pilar 05 · Achadinhos",kind:"browser_public"},
 {id:"products_direct_reload_mobile",title:"acesso direto e atualização de /products mantêm o catálogo visível",project:"mobile",area:"Pilar 05 · Achadinhos",kind:"browser_public"},
 {id:"products_direct_reload_desktop",title:"acesso direto e atualização de /products mantêm o catálogo visível",project:"desktop",area:"Pilar 05 · Achadinhos",kind:"browser_public"},
 {id:"products_terminal_mobile",title:"catálogo termina em produtos ou vazio após consulta bem-sucedida",project:"mobile",area:"Pilar 05 · Achadinhos · estado final",kind:"browser_public"},
 {id:"products_terminal_desktop",title:"catálogo termina em produtos ou vazio após consulta bem-sucedida",project:"desktop",area:"Pilar 05 · Achadinhos · estado final",kind:"browser_public"},
 {id:"products_empty_mobile",title:"estado vazio aparece somente após consulta bem-sucedida sem produtos",project:"mobile",area:"Pilar 05 · Achadinhos · vazio",kind:"browser_fixture"},
 {id:"products_empty_desktop",title:"estado vazio aparece somente após consulta bem-sucedida sem produtos",project:"desktop",area:"Pilar 05 · Achadinhos · vazio",kind:"browser_fixture"},
 {id:"products_error_mobile",title:"erro de consulta apresenta alerta e permite tentar novamente",project:"mobile",area:"Pilar 05 · Achadinhos · erro/retry",kind:"browser_fixture"},
 {id:"products_error_desktop",title:"erro de consulta apresenta alerta e permite tentar novamente",project:"desktop",area:"Pilar 05 · Achadinhos · erro/retry",kind:"browser_fixture"},
 {id:"products_filter_mobile",title:"aplicar filtro de categoria atualiza a consulta sem recarregar opções em duplicidade",project:"mobile",area:"Pilar 05 · Achadinhos · filtros",kind:"browser_fixture"},
 {id:"products_filter_desktop",title:"aplicar filtro de categoria atualiza a consulta sem recarregar opções em duplicidade",project:"desktop",area:"Pilar 05 · Achadinhos · filtros",kind:"browser_fixture"},
 {id:"categories_desktop",title:"Pilar 03 — Categorias permite buscar, filtrar e limpar filtros",project:"desktop",area:"Pilar 03 · Categorias",kind:"browser_public"},
 {id:"categories_keyboard_mobile",title:"Acessibilidade por teclado — controles de Categorias recebem foco e ativação",project:"mobile",area:"Acessibilidade · teclado mobile",kind:"keyboard"},
 {id:"categories_keyboard_desktop",title:"Acessibilidade por teclado — controles de Categorias recebem foco e ativação",project:"desktop",area:"Acessibilidade · teclado desktop",kind:"keyboard"},
 {id:"store_mobile",title:"vitrine HTTPS renderiza e permite descobrir produtos sem pagamento",project:"mobile",area:"RUBI Store",kind:"browser_public"},
 {id:"store_desktop",title:"vitrine HTTPS renderiza e permite descobrir produtos sem pagamento",project:"desktop",area:"RUBI Store",kind:"browser_public"},
 {id:"video_mobile",title:"feed de vídeos pode ser aberto sem confirmar pedidos",project:"mobile",area:"RUBI Story",kind:"browser_public"},
 {id:"video_desktop",title:"feed de vídeos pode ser aberto sem confirmar pedidos",project:"desktop",area:"RUBI Story",kind:"browser_public"},
 {id:"history_alerts_empty_mobile",title:"Histórico vazio mostra o painel e os três contadores zerados",project:"mobile",area:"Consumidor · Histórico · vazio",kind:"browser_fixture"},
 {id:"history_alerts_empty_desktop",title:"Histórico vazio mostra o painel e os três contadores zerados",project:"desktop",area:"Consumidor · Histórico · vazio",kind:"browser_fixture"},
 {id:"history_alerts_schema_mobile",title:"schema antigo sem hub_product_id mantém o Histórico disponível",project:"mobile",area:"Consumidor · Histórico · schema",kind:"browser_fixture"},
 {id:"history_alerts_schema_desktop",title:"schema antigo sem hub_product_id mantém o Histórico disponível",project:"desktop",area:"Consumidor · Histórico · schema",kind:"browser_fixture"},
 {id:"history_alerts_error_mobile",title:"falha real na consulta do Histórico aparece como erro recuperável, não como vazio",project:"mobile",area:"Consumidor · Histórico · erro",kind:"browser_fixture"},
 {id:"history_alerts_error_desktop",title:"falha real na consulta do Histórico aparece como erro recuperável, não como vazio",project:"desktop",area:"Consumidor · Histórico · erro",kind:"browser_fixture"},
 {id:"history_alerts_guest_mobile",title:"Alertas apresenta uma entrada clara para quem ainda não entrou",project:"mobile",area:"Consumidor · Alertas · visitante",kind:"guest_public"},
 {id:"history_alerts_guest_desktop",title:"Alertas apresenta uma entrada clara para quem ainda não entrou",project:"desktop",area:"Consumidor · Alertas · visitante",kind:"guest_public"},
 {id:"guest_consumer",title:"feed público do consumidor mantém entrada da loja sem exigir login",project:null,area:"Eclipse consumidor",kind:"guest_public"},
 {id:"guest_master",title:"área Master não libera painel para sessão anônima",project:null,area:"Shadow Master",kind:"guest_guard"},
 {id:"guest_merchant",title:"atacado não mostra valores B2B sem login aprovado",project:null,area:"Business",kind:"guest_guard"},
 {id:"guest_partner",title:"portal de parceiros não mostra comissões sem autenticação",project:null,area:"Partners",kind:"guest_guard"},
 {id:"video_loading_mobile",title:"Video feed loading termina em conteúdo, vazio ou erro recuperável",project:"mobile",area:"Pilar 04 · Vídeos · carregamento",kind:"browser_fixture"},
 {id:"video_loading_desktop",title:"Video feed loading termina em conteúdo, vazio ou erro recuperável",project:"desktop",area:"Pilar 04 · Vídeos · carregamento",kind:"browser_fixture"},
 {id:"video_dynamic_reveal_desktop",title:"Video feed loading also reveals sections mounted after route effects",project:null,area:"Pilar 04 · observer dinâmico",kind:"browser_fixture"},
 {id:"consumer_loading_feed_mobile",title:"Feed encerra o estado de carregamento e mantém a descoberta acessível",project:"mobile",area:"Consumidor · Feed · carregamento",kind:"browser_fixture"},
 {id:"consumer_loading_feed_desktop",title:"Feed encerra o estado de carregamento e mantém a descoberta acessível",project:"desktop",area:"Consumidor · Feed · carregamento",kind:"browser_fixture"},
 {id:"consumer_loading_favorites_mobile",title:"Favoritos encerra a verificação de sessão em estado identificável",project:"mobile",area:"Consumidor · Favoritos · sessão",kind:"browser_fixture"},
 {id:"consumer_loading_favorites_desktop",title:"Favoritos encerra a verificação de sessão em estado identificável",project:"desktop",area:"Consumidor · Favoritos · sessão",kind:"browser_fixture"},
 {id:"consumer_loading_profile_mobile",title:"Perfil redireciona ou apresenta erro recuperável, sem spinner infinito",project:"mobile",area:"Consumidor · Perfil · sessão",kind:"browser_fixture"},
 {id:"consumer_loading_profile_desktop",title:"Perfil redireciona ou apresenta erro recuperável, sem spinner infinito",project:"desktop",area:"Consumidor · Perfil · sessão",kind:"browser_fixture"},
 {id:"consumer_loading_home_mobile",title:"Home mantém a experiência principal visível mesmo se a descoberta atrasar",project:"mobile",area:"Consumidor · Home · carregamento",kind:"browser_fixture"},
 {id:"consumer_loading_home_desktop",title:"Home mantém a experiência principal visível mesmo se a descoberta atrasar",project:"desktop",area:"Consumidor · Home · carregamento",kind:"browser_fixture"},
 {id:"consumer_loading_product_mobile",title:"Detalhe de produto encerra skeleton em conteúdo ou erro recuperável",project:"mobile",area:"Consumidor · Produto · detalhe",kind:"browser_fixture"},
 {id:"consumer_loading_product_desktop",title:"Detalhe de produto encerra skeleton em conteúdo ou erro recuperável",project:"desktop",area:"Consumidor · Produto · detalhe",kind:"browser_fixture"},
 {id:"consumer_loading_hub_shop_mobile",title:"RUBI Store encerra carregamento do catálogo em conteúdo, vazio ou erro",project:"mobile",area:"Consumidor · RUBI Store · catálogo",kind:"browser_fixture"},
 {id:"consumer_loading_hub_shop_desktop",title:"RUBI Store encerra carregamento do catálogo em conteúdo, vazio ou erro",project:"desktop",area:"Consumidor · RUBI Store · catálogo",kind:"browser_fixture"},
 {id:"consumer_loading_offers_mobile",title:"Ofertas encerra carregamento em conteúdo, vazio ou erro recuperável",project:"mobile",area:"Consumidor · Ofertas",kind:"browser_fixture"},
 {id:"consumer_loading_offers_desktop",title:"Ofertas encerra carregamento em conteúdo, vazio ou erro recuperável",project:"desktop",area:"Consumidor · Ofertas",kind:"browser_fixture"},
 {id:"consumer_loading_hub_product_mobile",title:"Produto oficial encerra carregamento em produto não encontrado ou erro",project:"mobile",area:"Consumidor · RUBI Store · produto",kind:"browser_fixture"},
 {id:"consumer_loading_hub_product_desktop",title:"Produto oficial encerra carregamento em produto não encontrado ou erro",project:"desktop",area:"Consumidor · RUBI Store · produto",kind:"browser_fixture"},
 {id:"consumer_loading_trending_mobile",title:"Interesse recente encerra verificação de sessão e apresenta entrada ou estado final",project:"mobile",area:"Consumidor · Interesse recente",kind:"browser_fixture"},
 {id:"consumer_loading_trending_desktop",title:"Interesse recente encerra verificação de sessão e apresenta entrada ou estado final",project:"desktop",area:"Consumidor · Interesse recente",kind:"browser_fixture"},
 {id:"consumer_loading_search_mobile",title:"Busca instantânea encerra resultados em conteúdo, vazio ou erro recuperável",project:"mobile",area:"Consumidor · Busca · carregamento",kind:"browser_fixture"},
 {id:"consumer_loading_search_desktop",title:"Busca instantânea encerra resultados em conteúdo, vazio ou erro recuperável",project:"desktop",area:"Consumidor · Busca · carregamento",kind:"browser_fixture"},
 {id:"consumer_loading_category_mobile",title:"Detalhe de categoria encerra carregamento em conteúdo ou erro",project:"mobile",area:"Consumidor · Categoria · detalhe",kind:"browser_fixture"},
 {id:"consumer_loading_category_desktop",title:"Detalhe de categoria encerra carregamento em conteúdo ou erro",project:"desktop",area:"Consumidor · Categoria · detalhe",kind:"browser_fixture"},
 {id:"consumer_loading_deals_mobile",title:"Achadinhos encerra carregamento em produtos, vazio ou erro recuperável",project:"mobile",area:"Consumidor · Achadinhos · Ofertas",kind:"browser_fixture"},
 {id:"consumer_loading_deals_desktop",title:"Achadinhos encerra carregamento em produtos, vazio ou erro recuperável",project:"desktop",area:"Consumidor · Achadinhos · Ofertas",kind:"browser_fixture"},
 {id:"consumer_loading_categories_mobile",title:"Categorias encerra carregamento em lista, vazio ou erro",project:"mobile",area:"Consumidor · Categorias",kind:"browser_fixture"},
 {id:"consumer_loading_categories_desktop",title:"Categorias encerra carregamento em lista, vazio ou erro",project:"desktop",area:"Consumidor · Categorias",kind:"browser_fixture"},
 {id:"consumer_loading_coupons_mobile",title:"Meus Cupons encerra carregamento em cupons, vazio ou erro",project:"mobile",area:"Consumidor · Cupons",kind:"browser_fixture"},
 {id:"consumer_loading_coupons_desktop",title:"Meus Cupons encerra carregamento em cupons, vazio ou erro",project:"desktop",area:"Consumidor · Cupons",kind:"browser_fixture"},
 {id:"consumer_loading_bridge_videos_mobile",title:"Vídeos Ponte encerra carregamento em vídeos, vazio ou erro",project:"mobile",area:"Consumidor · Vídeos Ponte",kind:"browser_fixture"},
 {id:"consumer_loading_bridge_videos_desktop",title:"Vídeos Ponte encerra carregamento em vídeos, vazio ou erro",project:"desktop",area:"Consumidor · Vídeos Ponte",kind:"browser_fixture"},
 {id:"consumer_loading_auth_mobile",title:"Login do consumidor mantém formulário e libera nova tentativa após falha",project:"mobile",area:"Consumidor · Login · erro recuperável",kind:"browser_fixture"},
 {id:"consumer_loading_auth_desktop",title:"Login do consumidor mantém formulário e libera nova tentativa após falha",project:"desktop",area:"Consumidor · Login · erro recuperável",kind:"browser_fixture"},
 {id:"p07_profile_privacy_mobile",title:"P07 — consumidor autenticado consulta e atualiza suas configurações de privacidade",project:"mobile",area:"P07 · Perfil e privacidade · mobile",kind:"authenticated_required"},
 {id:"p07_profile_privacy_desktop",title:"P07 — consumidor autenticado consulta e atualiza suas configurações de privacidade",project:"desktop",area:"P07 · Perfil e privacidade · desktop",kind:"authenticated_required"},
 {id:"p07_data_export_request",title:"P07 — consumidor solicita e recebe exportação integral dos próprios dados",project:null,area:"P07 · Portabilidade de dados",kind:"authenticated_required"},
 {id:"p07_account_closure",title:"P07 — consumidor confirma encerramento seguro e recebe resultado auditável",project:null,area:"P07 · Encerramento de conta",kind:"authenticated_required"},
 {id:"p07_owner_privacy_audit",title:"P07 — Owner revisa trilha de direitos, retenção e acesso administrativo",project:null,area:"P07 · Governança de privacidade · Owner",kind:"authenticated_required"},
 {id:"p08_notification_preferences_mobile",title:"P08 — consumidor altera preferências persistidas e estado explícito de reengajamento",project:"mobile",area:"P08 · Preferências de notificação · mobile",kind:"authenticated_required"},
 {id:"p08_notification_preferences_desktop",title:"P08 — consumidor altera preferências persistidas e estado explícito de reengajamento",project:"desktop",area:"P08 · Preferências de notificação · desktop",kind:"authenticated_required"},
 {id:"p08_notification_history",title:"P08 — consumidor consulta histórico e marca notificações como lidas",project:null,area:"P08 · Histórico de notificações",kind:"authenticated_required"},
 {id:"p08_owner_notification_intelligence",title:"P08 — Owner consulta métricas separadas de envio, entrega e leitura",project:null,area:"P08 · Notification Intelligence · Owner",kind:"authenticated_required"},
 {id:"p08_owner_campaign_approval",title:"P08 — Owner aprova campanha e verifica janela de agendamento",project:null,area:"P08 · Aprovação e agendamento de campanhas · Owner",kind:"authenticated_required"},
 {id:"p09_support_consumer_mobile",title:"P09 — consumidor autenticado recebe resposta humana e abre o atendimento",project:"mobile",area:"P09 · Suporte do consumidor · mobile",kind:"authenticated_required"},
 {id:"p09_support_consumer_desktop",title:"P09 — consumidor autenticado recebe resposta humana e abre o atendimento",project:"desktop",area:"P09 · Suporte do consumidor · desktop",kind:"authenticated_required"},
 {id:"p09_support_owner_admin",title:"P09 — Owner acessa suporte e audita resposta humana",project:null,area:"P09 · Painel Owner · suporte",kind:"authenticated_required"},
 {id:"p09_support_agent_admin",title:"P09 — Administrador de Suporte responde, transfere e resolve atendimento com auditoria",project:null,area:"P09 · Papel Administrador de Suporte",kind:"authenticated_required"},
 {id:"p09_support_commercial_admin_denied",title:"P09 — Administrador Comercial não acessa conversas, respostas nem auditoria de suporte",project:null,area:"P09 · Negação de acesso do Administrador Comercial",kind:"authenticated_required"},
];
const outcomes=new Set(["passed","failed","skipped","timedOut","interrupted"]);
function collect(specs,results=[],prefix=""){
 for(const spec of specs??[]){
  if(spec.suites)collect(spec.suites,results,prefix+" "+(spec.title??""));
  if(spec.specs)collect(spec.specs,results,prefix+" "+(spec.title??""));
  else if(spec.tests)results.push({title:spec.title??"",fullTitle:(prefix+" "+spec.title).trim(),
    outcomes:spec.tests.flatMap(t=>t.results?.map(r=>r.status)??[])});
 }
 return results;
}
export function summarizeRubiBrowserEvidence(report){
 const entries=collect(report?.suites);
 return RUBI_TEST_MATRIX.map(check=>{
  const found=entries.find(e=>e.title===check.title&&(!check.project||e.fullTitle.includes(check.project)));
  const statuses=found?.outcomes??[];
  let state="not_run";
  if(statuses.length){
   const last=statuses[statuses.length-1];
   state=outcomes.has(last)?last:"unknown";
  }
  return {...check,state};
 });
}
export function rubiBrowserEvidenceMarkdown(matrix,origin){
 const header=["# RUBI Eagles — Evidências de homologação em navegador",
  `**Origem informada:** ${origin||"não configurada"}`,
  (matrix.length > 0 && matrix.some(item => item.id.startsWith("p07_")) && matrix.some(item => item.id.startsWith("p08_")) && matrix.some(item => item.id.startsWith("p09_support_")) ? `**Escopo:** Copy 03/09 · Pilares 07, 08 e 09; ${matrix.length} cenários autenticados de consumidor, Owner, Administrador de Suporte e negação do Administrador Comercial. Esta suíte pública não autentica esses perfis; todos permanecem pendentes de E2E autenticado.` :
  (matrix.length > 0 && matrix.every(item => item.id.startsWith("p07_")) ? "**Escopo:** Pilar 07 · perfil, privacidade, portabilidade e encerramento de conta. Esta execução pública não autentica consumidores nem prova exportação/encerramento; os cenários ficam pendentes de E2E autenticado e decisão de privacidade." : matrix.length > 0 && matrix.every(item => item.id.startsWith("p08_")) ? "**Escopo:** Pilar 08 · preferências, histórico e administração de notificações. Esta execução pública não autentica consumidores ou Owner; os cenários ficam pendentes de E2E autenticado e validação operacional." : matrix.length > 0 && matrix.every(item => item.id.startsWith("p09_support_")) ? "**Escopo:** Pilar 09 · suporte do consumidor e painel de suporte. Esta execução pública não autentica consumidores, Owner ou Administrador de Suporte; os cenários ficam explicitamente pendentes de E2E autenticado." : matrix.length > 0 && matrix.every(item => item.id.startsWith("home_") || item.id.startsWith("feed_") || item.id.startsWith("search_") || item.id.startsWith("categories_") || item.id.startsWith("store_") || item.id.startsWith("video_") || item.id.startsWith("guest_")) ? "**Escopo:** Entrada pública do consumidor, RUBI Store e guardas anônimas em mobile/desktop. Sem compras nem autenticação com usuários reais." : matrix.length > 0 && matrix.some(item => item.id.startsWith("consumer_loading_")) && matrix.some(item => item.id.startsWith("video_loading_") || item.id.startsWith("video_dynamic_reveal_")) ? "**Escopo:** Pilar 04 · Vídeos em mobile/desktop e carregamento/sessão do consumidor em Feed, Favoritos, Perfil, Categorias, Cupons, Vídeos Ponte e autenticação. Sem compras." : matrix.length > 0 && matrix.every(item => item.id.startsWith("history_alerts_")) ? "**Escopo:** Histórico e Alertas em mobile/desktop; estado vazio, incompatibilidade de schema, erro recuperável e entrada de visitante. Sem compras nem escrita no Supabase." : matrix.length > 0 && matrix.every(item => item.id.startsWith("video_loading_") || item.id.startsWith("video_dynamic_reveal_")) ? "**Escopo:** Pilar 04 · Vídeos em mobile/desktop; carregamento, estado vazio/erro recuperável e revelação de seções dinâmicas. Sem compras." : matrix.length > 0 && matrix.every(item => item.id.startsWith("consumer_loading_")) ? "**Escopo:** Carregamento e sessão do consumidor em mobile/desktop; Feed, Favoritos, Perfil, Categorias, Cupons, Vídeos Ponte e autenticação. Sem compras." : matrix.length > 0 && matrix.every(item => item.id.startsWith("products_")) ? "**Escopo:** Pilar 05 · Achadinhos em mobile/desktop; navegação SPA, acesso direto, recarga, consulta real, filtros, estado vazio e erro/retry. Sem compras, sem autenticação com usuários reais." : "**Escopo:** Pilares 01, 02, 03 e 05 em mobile/desktop; teclado básico; navegação SPA; catálogo carregado, vazio e erro/retry; loja pública e restrições para visitantes anônimos. Sem compras, sem autenticação com usuários reais.")),
  "| Área | Verificação | Resultado |","|---|---|---|"];
 const body=matrix.map(x=>`| ${x.area} | ${x.id} | ${x.state ?? "not_run"} |`);
 const footer=["","## Pendências que NÃO podem ser consideradas aprovadas",
 "- Consumidor autenticado: personalização e navegação com sessão real",
 "- Lojista aprovado: acesso a tabela de preços B2B por sessão real",
 "- Parceiro aprovado: limites de grants e links próprios por sessão real",
 "- Shadow Master: sessão real exclusiva com papel owner",
 "- Checkout Kairos: destino oficial e teste autorizado de compra/repasse",
  "- Acessibilidade manual completa: NÃO homologada; contraste, leitor de tela, zoom/reflow e revisão assistiva ainda exigem validação humana.",
 "- Domínio próprio e experiência visual: somente ficam homologados após execução do workflow no domínio real e revisão das evidências",
 "","**Critério:** resultado de teste somente após browser real. Um workflow criado ou build verde não constitui homologação do site."];
 return [...header,...body,...footer].join("\n")+"\n";
}
export function filterRubiBrowserEvidenceForScope(completeMatrix,scope){
 const prefixes={
  public_entry:["home_","feed_","search_","categories_","store_","video_mobile","video_desktop","guest_"],
  achadinhos:["products_"],history_alerts:["history_alerts_"],
  video_feed:["video_loading_","video_dynamic_reveal_"],
  consumer_loading:["consumer_loading_"],
  p07_privacy_transparency:["p07_"],
  p08_notification_preferences:["p08_"],
  p09_support_admin:["p09_support_"],
  copy3_all:["p07_","p08_","p09_support_"]
 };
 return prefixes[scope]
  ?completeMatrix.filter(item=>prefixes[scope].some(prefix=>item.id.startsWith(prefix)))
  :completeMatrix;
}
async function main(){
 const folder=resolve("artifacts");
 await mkdir(folder,{recursive:true});
 let raw;
 try{raw=JSON.parse(await readFile(resolve(folder,"rubi-browser-results.json"),"utf8"));}
 catch{raw={suites:[]};}
 const completeMatrix=summarizeRubiBrowserEvidence(raw);
 const scope=process.env.RUBI_QA_SCOPE??"full";
 const matrix=filterRubiBrowserEvidenceForScope(completeMatrix,scope);
 const origin=process.env.RUBI_STOREFRONT_URL??"";
 const report={checked_at:new Date().toISOString(),origin,results:matrix,
  fully_run:matrix.every(x=>x.state!=="not_run"),
  passed:matrix.every(x=>x.state==="passed"),
  authenticated_profiles_tested:false,checkout_kairos_tested:false,
  manual_accessibility_reviewed:false};
 const md=rubiBrowserEvidenceMarkdown(matrix,origin);
 await writeFile(resolve(folder,"rubi-browser-evidence.json"),JSON.stringify(report,null,2)+"\n");
 await writeFile(resolve(folder,"rubi-browser-evidence.md"),md);
 if(process.env.GITHUB_STEP_SUMMARY)await writeFile(process.env.GITHUB_STEP_SUMMARY,md,{flag:"a"});
 process.stdout.write(md);
}
if(process.argv[1]&&import.meta.url===new URL(`file://${resolve(process.argv[1])}`).href){
 main().catch(e=>{console.error(e);process.exitCode=1;});
}
