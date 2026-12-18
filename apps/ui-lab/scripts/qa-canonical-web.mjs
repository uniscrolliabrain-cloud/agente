import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const base=process.argv[2];
const pilot=process.env.VITE_CONNECTION_PILOT==="true";
const dir="/tmp/ux01-browser";
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.QA_CHROMIUM_EXECUTABLE});
const report=[];
try {
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage();
 const errors=[],network=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",r=>{if(new URL(r.url()).pathname.startsWith("/api/")) network.push(r.url());});
 await page.route("**/api/**",r=>r.abort());
 await page.goto(base+"/?acceso=1",{waitUntil:"domcontentloaded"});
 const expected=["today","command-studio","chat","tasks","whatsapp","documents","memory","projects","team","centro-mando","apps","formation"];
 if (process.env.VITE_PUBLIC_DEMO === "false") {
   const signIn = page.locator('a[href="/api/auth/oauth/github/start"]');
   await signIn.waitFor();
   assert.equal(await page.getByRole("button", { name: "Entrar en el espacio de ejemplo" }).count(), 0);
   for (const token of ["demo:agntia-demo", "demo:interfaz"]) {
     await page.evaluate(value => localStorage.setItem("agente_auth", JSON.stringify({ token: value, mode: "sample" })), token);
     await page.goto(base + "/", { waitUntil: "domcontentloaded" });
     await signIn.waitFor();
     assert.equal(await page.locator('nav[data-reorder="true"]').count(), 0);
   }
   assert.deepEqual(network, []);
   assert.deepEqual(errors, []);
   report.push("Public entry and existing demo tokens require real sign-in");
 } else {
   await page.getByRole("button",{name:"Entrar en el espacio de ejemplo"}).click();
   const nav=page.locator('nav[data-reorder="true"]');
   await nav.waitFor();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("agente_auth")).token),"demo:agntia-demo");
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("agente_user")).tenantId),"agntia-demo");
   await page.locator('[data-cce-version="perceptual-v5"]').waitFor();
   await page.screenshot({path:dir+"/01-today.png",fullPage:true});
   const order=()=>nav.locator("[data-nav-id]").evaluateAll(xs=>xs.map(x=>x.getAttribute("data-nav-id")));
   assert.deepEqual((await order()).sort(),expected.sort());
   const before=await order();
   await nav.locator('[data-nav-id="tasks"]').press("Alt+ArrowUp");
   await page.waitForTimeout(200);
   assert.notDeepEqual(await order(),before,"Menu reorder must change DOM order");
   const after=await order();
   await page.reload();
   await nav.waitFor();
   assert.deepEqual(await order(),after,"Menu order must persist");
   report.push("Sidebar navigation: 12 exact entries, reorder and persistence");
   for(const [id,root] of [["tasks",".ta-root"],["whatsapp",".comms"],["documents",".dx-root"],["memory",".kw"],["team",".tev-root"],["projects",".cv-root"],["centro-mando",".av-root"],["apps",".alp-root"],["formation",".fv-root"]]){
     await nav.locator('[data-nav-id="'+id+'"]').click();
     await page.locator(root).first().waitFor({timeout:20000});
     await page.screenshot({path:dir+"/"+id+".png",fullPage:true});
     report.push(id+" mounted");
   }
   for(const [name,root,back] of [["Mi Empresa",".cn-root",".cn-back"],["Agntia Code",".agcode-shell","button:has-text(\"Volver a la app\")"],["Observabilidad y Ciberseguridad",".ob-root",".ob-back"]]){
     await page.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
     await page.locator(".settings-menu").getByRole("button",{name}).click();
     await page.locator(root).waitFor();
     await page.screenshot({path:dir+"/meta-"+root.slice(1)+".png"});
     report.push(name+" mounted");
     if (name === "Mi Empresa") {
       const notebook=page.getByRole("dialog",{name:"Mi Empresa",exact:true});
       await notebook.getByRole("heading",{name:"Fuentes",exact:true}).waitFor();
       assert.equal(await notebook.getByRole("navigation",{name:"Categorías"}).getByRole("button").count(),8);
       await notebook.locator('[data-notebook-page="informacion-01"]').waitFor();
       await notebook.getByRole("button",{name:"Dictar en el bloque seleccionado"}).waitFor();
       await notebook.getByRole("navigation",{name:"Categorías"}).getByRole("button",{name:"Identidad",exact:true}).click();
       await notebook.getByRole("heading",{name:"One pager",exact:true}).waitFor();
       await notebook.locator('[data-notebook-page="identidad-01"]').waitFor();
       report.push("Mi Empresa demo: 8 categories, editable notebook and floating dictation, no real API");
     }
     if (name === "Agntia Code") {
       const code = page.locator(root);
       await code.getByRole("textbox", { name: "Instrucción" }).waitFor();
       await code.getByRole("navigation", { name: "Conversaciones" }).waitFor();
       for (const name of ["Proyectos", "Editor", "Terminal", "Repositorios", "Despliegues", "Workspaces anteriores"]) {
         assert.equal(await code.getByRole("button", { name, exact: true }).count(), 0);
       }
       await code.getByRole("button", { name: "Configuración" }).click();
       await code.getByRole("dialog").waitFor();
       await code.getByRole("dialog").getByRole("button", { name: "Cerrar", exact: true }).click();
       await code.getByRole("dialog").waitFor({ state: "detached" });
       report.push("Agntia Code: direct chat, conversation rail and settings");
     }
     await page.locator(root+" "+back).click();
     await page.locator(root).waitFor({state:"detached"});
   }
   // A cached legacy demo token must remain synthetic even after migration.
   await page.evaluate(()=>{localStorage.setItem("agente_auth",JSON.stringify({token:"demo:interfaz",mode:"sample"}));});
   await page.reload();
   await nav.waitFor();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("agente_user")).id),"human-founder-demo");
   assert.deepEqual(network,[],"Synthetic workspace must not request real APIs");
   assert.deepEqual(errors,[],"No uncaught browser errors");
 }
 const live=await browser.newContext({viewport:{width:1440,height:1000}});
 const lp=await live.newPage(), liveRequests=[], liveErrors=[];
 lp.on("pageerror",e=>liveErrors.push(e.message));
 const user={id:"test-owner",email:"owner@example.test",name:"Owner QA",role:"admin",tenantId:"qa-tenant",setup:{sopIds:[],allowedTools:[],greeting:""}};
 await live.addInitScript(u=>{localStorage.setItem("agente_auth",JSON.stringify({token:"qa-fake-live-token",mode:"live"}));localStorage.setItem("agente_user",JSON.stringify(u));},user);
 // CONNECTED_SPACES_V1 - una sesion real usa la API de su empresa: el QA
 // responde a lo que la app pide (lecturas) y comprueba que no escribe.
 await lp.route("**/api/**",async route=>{const path=new URL(route.request().url()).pathname,method=route.request().method();liveRequests.push({path,method});if(path==="/api/auth/me"&&method==="GET")return route.fulfill({json:user});if(path==="/api/whatsapp/inbox"&&method==="GET")return route.fulfill({headers:{"X-Tenant-Id":user.tenantId},json:{messages:[],nextCursor:null}});if(method==="GET")return route.fulfill({status:503,json:{error:"QA: servicio no disponible"}});return route.abort();});
 await lp.goto(base+"/?acceso=1",{waitUntil:"domcontentloaded"});
 await lp.locator('nav[data-reorder="true"]').waitFor();
 await lp.locator('[data-cce-version="perceptual-v5"]').waitFor();
 const liveNav=lp.locator('nav[data-reorder="true"]');
 assert.deepEqual((await liveNav.locator("[data-nav-id]").evaluateAll(xs=>xs.map(x=>x.getAttribute("data-nav-id")))).sort(),expected.sort());
 // Espacios sin capa de datos real: estado honesto, nunca datos de ejemplo.
 for(const id of ["memory","team"].filter(id=>!pilot||id!=="memory")){
   await liveNav.locator('[data-nav-id="'+id+'"]').click();
   await lp.locator(".snc").getByText("Todavía no conectado",{exact:true}).waitFor({timeout:20000});
   await lp.screenshot({path:dir+"/live-"+id+".png",fullPage:true});
 }
 // CONNECTED_SPACES_V2: lecturas certificadas. El QA responde 503 a toda
 // lectura no simulada: cada espacio debe pedir su endpoint real de la empresa
 // y enseñar un error honesto, nunca datos de ejemplo.
 for(const [id,root,endpoint] of [["tasks",".ta-root","/api/agent/tasks"],["projects",".cv-root","/api/portfolio/projects"],["documents",".dx-root","/api/documents"],["apps",".alp-root","/api/workspaces"],["centro-mando",".av-root","/api/analytics/overview"]]){
   await liveNav.locator('[data-nav-id="'+id+'"]').click();
   await lp.locator(root).first().waitFor({timeout:20000});
   await lp.getByRole("alert").first().waitFor({timeout:20000});
   assert(liveRequests.some(r=>r.path===endpoint&&r.method==="GET"),id+" reads "+endpoint);
   assert.equal(await lp.locator(".snc").count(),0,id+" is connected");
   await lp.screenshot({path:dir+"/live-"+id+".png",fullPage:true});
 }
 await lp.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 // Mi Empresa now loads tenant-scoped notebook pages, not compilation status.
 const notebookPath="/api/company/notebook/informacion-01";
 const companyStatus=lp.waitForResponse(r=>new URL(r.url()).pathname===notebookPath&&r.request().method()==="GET",{timeout:20000});
 const [notebookResponse]=await Promise.all([
   companyStatus,
   lp.locator(".settings-menu").getByRole("button",{name:"Mi Empresa",exact:true}).click(),
 ]);
 const notebook=lp.getByRole("dialog",{name:"Mi Empresa",exact:true});
 await notebook.waitFor();
 await notebook.getByRole("heading",{name:"Fuentes",exact:true}).waitFor();
 const subgroups = notebook.getByRole("separator", { name: "Altura de Información" });
 const companyChats = notebook.getByRole("separator", { name: "Altura de Chats · ejemplos" });
 const mainChats = lp.locator(".v2-sidebar").getByRole("separator", { name: "Altura de Chats", exact: true });
 assert.equal(await mainChats.count(), 1);
 await companyChats.press("Home");
 await subgroups.press("End");
 assert.equal(await subgroups.locator("..").evaluate(el => el.clientHeight), await subgroups.locator("../..").evaluate(el => el.clientHeight));
 await subgroups.press("Home");
 assert.equal(await subgroups.getAttribute("aria-valuenow"), "52");
 const handle = await companyChats.boundingBox();
 await lp.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
 await lp.mouse.down();
 await lp.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2 - 60, { steps: 6 });
 await lp.mouse.up();
 assert.equal(await companyChats.getAttribute("aria-valuenow"), "112");
 assert.equal(await subgroups.getAttribute("aria-valuenow"), "52");
 await companyChats.press("End");
 assert.equal(await companyChats.locator("..").evaluate(el => el.clientHeight + 52), await companyChats.locator("../..").evaluate(el => el.clientHeight));
 await companyChats.press("Home");
 const viewport = lp.viewportSize();
 await lp.setViewportSize({ ...viewport, height: 630 });
 const xPositions = await notebook.getByRole("navigation", { name: "Categorías" }).getByRole("button").evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().x));
 assert.equal(new Set(xPositions).size, 1);
 await lp.setViewportSize(viewport);
 report.push("Mi Empresa: two standard Chats dividers with independent heights and one column of categories");
 assert.equal(notebookResponse.status(),503);
 await notebook.getByRole("button",{name:"Reintentar",exact:true}).waitFor();
 assert.equal(await notebook.locator(".nb-canvas").count(),0,"Unavailable live notebook must not show a synthetic editable page");
 assert(liveRequests.some(r=>r.path===notebookPath&&r.method==="GET"));
 // A retry receives an authenticated tenant fixture; no writes when simply browsing.
 await lp.route("**/api/company/notebook/informacion-01",async route=>{
   const method=route.request().method();
   liveRequests.push({path:notebookPath,method});
   if(method!=="GET")return route.abort();
   return route.fulfill({headers:{"X-Tenant-Id":user.tenantId},json:{tenantId:user.tenantId,id:"informacion-01",version:1,blocks:[{id:"qa-block",kind:"text",text:"Documento real de prueba QA"}]}});
 });
 await notebook.getByRole("button",{name:"Reintentar",exact:true}).click();
 await notebook.locator('[data-notebook-page="informacion-01"]').waitFor();
 assert.equal(await notebook.locator('[data-notebook-block="qa-block"] textarea').inputValue(),"Documento real de prueba QA");
 await notebook.getByText("Guardado",{exact:true}).waitFor();
 await lp.screenshot({path:dir+"/live-company-notebook.png",fullPage:true});
 await notebook.getByRole("button",{name:"Volver a la app",exact:true}).click();
 await notebook.waitFor({state:"detached"});
 report.push("Mi Empresa live: authenticated notebook read, honest 503 recovery and no writes while browsing");
 if(pilot){await liveNav.locator('[data-nav-id="memory"]').click();await lp.locator(".kw").first().waitFor();await lp.getByRole("alert").first().waitFor();await lp.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();await lp.locator(".settings-menu").getByRole("button",{name:"Observabilidad y Ciberseguridad"}).click();await lp.locator(".ob-root").waitFor();await lp.locator(".ob-root .ob-back").click();await lp.locator(".ob-root").waitFor({state:"detached"});}
 // Espacios conectados: WhatsApp de la empresa activa y Formacion (contenido comun).
 for(const [id,root] of [["whatsapp",'[data-whatsapp-mode="real-readonly"]'],["formation",".fv-root"]]){
   await liveNav.locator('[data-nav-id="'+id+'"]').click();
   await lp.locator(root).first().waitFor({timeout:20000});
   await lp.screenshot({path:dir+"/live-"+id+".png",fullPage:true});
 }
 assert.equal(await lp.getByText("Taller Bruma",{exact:true}).count(),0,"Real session must not show demo fixtures");
 await lp.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await lp.locator(".settings-menu").getByText("owner@example.test",{exact:true}).waitFor();
 await lp.locator(".settings-menu").getByText("QA-TENANT",{exact:true}).waitFor();
 await lp.locator(".settings-menu").getByRole("button",{name:"Mi cuenta"}).click();
 await lp.locator(".settings-menu").getByText("owner@example.test",{exact:true}).waitFor();
 // En una sesion real el perfil es editable; el QA lo cierra sin guardar.
 await lp.getByRole("button",{name:"Cerrar",exact:true}).click();
 assert.deepEqual(await lp.evaluate(()=>JSON.parse(localStorage.getItem("agente_user"))),user,"Real owner cache must remain unchanged");
 assert(liveRequests.some(r=>r.path==="/api/auth/me"),"Real session authenticates");
 assert(liveRequests.every(r=>r.method==="GET"),"Browsing a real session must not write");
 assert.deepEqual(liveErrors,[]);
 report.push("Real-auth session: connected spaces read the company, the rest say not connected, no demo data, no writes");
 // The authenticated Code shell reuses the canonical chat, not Computer proxy.
 const assertCanonicalCode=async(target,requests)=>{
   await target.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
   await target.locator(".settings-menu").getByRole("button",{name:"Agntia Code"}).click();
   const shell=target.getByRole("region",{name:"Agntia Code",exact:true});
   await shell.waitFor();
   await shell.getByRole("navigation",{name:"Conversaciones",exact:true}).waitFor();
   await shell.locator(".cux-dock").waitFor();
   assert.equal(await target.locator(".cux-dock").count(),1,"One canonical composer");
   assert.equal(await shell.getByRole("textbox",{name:"Instrucción",exact:true}).count(),0,"No legacy composer");
   // The shell header must not cover the canonical chat options (agent and role).
   const viewport=target.viewportSize();
   for(const size of [viewport,{width:390,height:844}]){
     await target.setViewportSize(size);
     const options=shell.locator("details.cux-options");
     await options.locator("summary").click({timeout:5000});
     await options.locator(".cux-options-body").waitFor();
     await options.locator("summary").click({timeout:5000});
     await options.locator(".cux-options-body").waitFor({state:"detached"});
   }
   await target.setViewportSize(viewport);
   await shell.getByRole("button",{name:"Cerrar Agntia Code"}).click();
   await shell.waitFor({state:"detached"});
   assert(!requests.some(r=>r.path.startsWith("/api/code")),"No removed proxy calls");
 };
 await assertCanonicalCode(lp,liveRequests);
 report.push("Authenticated CODE session: canonical chat, no removed proxy");

 const ownerContext=await browser.newContext({viewport:{width:1440,height:1000}});
 const op=await ownerContext.newPage(), ownerRequests=[], ownerErrors=[];
 const canonicalUser={...user,email:"uniscrolliabrain@gmail.com",tenantId:"agntia-demo"};
 op.on("pageerror",e=>ownerErrors.push(e.message));
 await ownerContext.addInitScript(u=>{localStorage.setItem("agente_auth",JSON.stringify({token:"qa-canonical-live-token",mode:"live"}));localStorage.setItem("agente_user",JSON.stringify(u));},canonicalUser);
 await op.route("**/api/**",async route=>{
   const path=new URL(route.request().url()).pathname,method=route.request().method();
   ownerRequests.push({path,method});
   if(method!=="GET")return route.abort();
   if(path==="/api/auth/me")return route.fulfill({json:canonicalUser});
   if(path==="/api/whatsapp/inbox")return route.fulfill({headers:{"X-Tenant-Id":canonicalUser.tenantId},json:{messages:[{id:"qa-real-inbox",from:"34000000000",text:"Mensaje real de prueba QA",receivedAt:"2026-11-29T12:00:00Z",provider:"meta",status:"enqueued",canReply:false}],nextCursor:null}});
   if(path==="/api/whatsapp/connection")return route.fulfill({status:503,json:{error:"Provisiona la conexion WhatsApp de esta empresa"}});
   return route.abort();
 });
 await op.goto(base+"/?acceso=1",{waitUntil:"domcontentloaded"});
 await op.locator('nav[data-reorder="true"] [data-nav-id="whatsapp"]').click();
 await op.locator('[data-whatsapp-mode="real-readonly"]').waitFor();
 await op.getByText("Mensaje real de prueba QA",{exact:true}).first().waitFor();
 await op.getByText("Provisiona la conexion WhatsApp de esta empresa",{exact:true}).waitFor();
 assert.equal(await op.getByText("Taller Bruma",{exact:true}).count(),0);
 assert.equal(await op.locator(".comms-compose textarea").isDisabled(),true);
 assert(ownerRequests.some(r=>r.path==="/api/whatsapp/inbox"));
 // Una sesion real lee su empresa (resumen, conversaciones...); lo que importa
 // es que WhatsApp sea el real y que no se escriba nada al navegar.
 assert(ownerRequests.every(r=>r.method==="GET"));
 assert.deepEqual(ownerErrors,[]);
 report.push("Canonical real owner: live read-only WhatsApp, no fixtures or writes");
 await assertCanonicalCode(op,ownerRequests);
 report.push("Canonical real owner CODE: canonical chat");
 // Dedicated execution contract fixture: no production mutations.
 const writes=[];let jobs=[];let rejectOnce=true;
 const taskId="qa-code-task", requestId="qa-approval";
 await op.route("**/api/agent/code-work",async route=>{
   const req=route.request(),headers={"X-Tenant-Id":canonicalUser.tenantId};
   assert.equal(req.headers()["x-tenant-id"],canonicalUser.tenantId);
   if(req.method()==="GET")return route.fulfill({headers,json:{enabled:true,items:jobs}});
   assert.equal(req.method(),"POST");writes.push(req.postDataJSON());
   if(rejectOnce){rejectOnce=false;return route.fulfill({status:503,json:{error:"QA uncertain receipt"}});}
   jobs=[{taskId,title:"QA governed execution",status:"waiting_input",updatedAt:new Date().toISOString(),recent:["QA event"],approval:{requestId,operation:"QA review"}}];
   return route.fulfill({headers,json:{id:taskId}});
 });
 await op.route("**/api/agent/tasks/qa-code-task/input",async route=>{
   const req=route.request();assert.equal(req.method(),"POST");writes.push(req.postDataJSON());
   jobs=[{...jobs[0],status:"succeeded",approval:undefined,outcome:"QA completed"}];
   return route.fulfill({headers:{"X-Tenant-Id":canonicalUser.tenantId},json:{id:taskId}});
 });
 await op.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await op.locator(".settings-menu").getByRole("button",{name:"Agntia Code"}).click();
 const executionShell=op.getByRole("region",{name:"Agntia Code",exact:true});
 await executionShell.getByRole("button",{name:"Terminal y ejecuciones",exact:true}).click();
 await executionShell.getByRole("textbox",{name:"Instrucción de trabajo"}).fill("QA harmless task");
 const submit=executionShell.getByRole("button",{name:"Encargar al Runtime"});
 await submit.click();
 await executionShell.getByText("Encargo no confirmado.",{exact:false}).waitFor();
 await submit.click();
 await executionShell.getByText("Encargo registrado: qa-code-task.",{exact:false}).waitFor();
 await executionShell.getByText("QA event",{exact:true}).waitFor();
 assert.equal(writes.length,2);assert.equal(writes[0].requestKey,writes[1].requestKey);
 await executionShell.getByRole("button",{name:"Aprobar",exact:true}).click();
 await executionShell.getByText("QA completed",{exact:false}).waitFor();
 assert.deepEqual(writes[2].fields,{requestId,decision:"approve"});
 await executionShell.getByRole("button",{name:"Cerrar Agntia Code"}).click();
 report.push("Governed execution fixture: tenant header, retry identity, task receipt, bound approval, outcome");
 // Campaign planning contract fixture; never dispatches a real code job.
 let campaignRows=[],turnRows=[],campaignWrites=[];
 const baseline="a".repeat(40);
 await op.route("**/api/projects",route=>route.fulfill({headers:{"X-Tenant-Id":canonicalUser.tenantId},json:[{id:"qa-project",name:"QA project",status:"active"}]}));
 await op.route("**/api/agent/code-repositories",route=>{
   assert.equal(route.request().headers()["x-tenant-id"],canonicalUser.tenantId);
   return route.fulfill({headers:{"X-Tenant-Id":canonicalUser.tenantId},json:[{repositoryId:"123",repository:"qa/repo",defaultBranch:"qa-branch",archived:false,branches:[{name:"qa-branch",head:baseline}],possiblyTruncated:false}]});
 });
 await op.route("**/api/agent/code-campaigns**",async route=>{
   const req=route.request(),path=new URL(req.url()).pathname,headers={"X-Tenant-Id":canonicalUser.tenantId};
   assert.equal(req.headers()["x-tenant-id"],canonicalUser.tenantId);
   if(req.method()==="GET")return route.fulfill({headers,json:path.endsWith("/macroturns")?turnRows:campaignRows});
   assert.equal(req.method(),"POST");const body=req.postDataJSON();campaignWrites.push(body);
   if(path.endsWith("/state")){assert.equal(body.expectedVersion,1);campaignRows=[{...campaignRows[0],state:body.state,version:2}];}
   else if(path.endsWith("/macroturns")){turnRows=[{...body,id:"qa-turn",taskIds:[]}];}
   else {assert.equal(body.campaign.projectId,"qa-project");campaignRows=[{...body.campaign,id:"qa-campaign",state:"planned",version:1}];}
   return route.fulfill({headers,json:{ok:true}});
 });
 await op.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await op.locator(".settings-menu").getByRole("button",{name:"Agntia Code"}).click();
 const campaignShell=op.getByRole("region",{name:"Agntia Code",exact:true});
 await campaignShell.getByRole("button",{name:"Campañas y macroturnos",exact:true}).click();
 await campaignShell.getByRole("button",{name:"Nueva campaña"}).click();
 await campaignShell.getByLabel("Proyecto",{exact:true}).selectOption("qa-project");
 for(const [label,value] of [["Nombre","QA campaign"],["Objetivo","QA objective"]])await campaignShell.getByLabel(label,{exact:true}).fill(value);
 await campaignShell.getByLabel("Repositorio",{exact:true}).selectOption("123");
 await campaignShell.getByLabel("Rama",{exact:true}).selectOption("qa-branch");
 await campaignShell.getByRole("button",{name:"Crear campaña"}).click();
 await campaignShell.getByRole("button",{name:"QA campaign · planned"}).click();
 await campaignShell.getByRole("button",{name:"Activar",exact:true}).click();
 await campaignShell.getByRole("heading",{name:"Planificar macroturno"}).waitFor();
 await campaignShell.getByLabel("Objetivo",{exact:true}).fill("QA macroturn");
 await campaignShell.getByRole("button",{name:"Planificar",exact:true}).click();
 await campaignShell.getByText("QA macroturn",{exact:true}).waitFor();
 assert.equal(campaignWrites.length,3);assert.equal(campaignWrites[2].expectedHead,baseline);
 await campaignShell.getByRole("button",{name:"Cerrar Agntia Code"}).click();
 report.push("Campaign planning fixture: tenant scope, creation, versioned activation, macroturn registration");


 if (process.env.VITE_PUBLIC_DEMO !== "false") {
   const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
   const mp = await mobile.newPage();
   await mp.route("**/api/**", route => route.abort());
   await mp.goto(base + "/?acceso=1", { waitUntil: "domcontentloaded" });
   await mp.getByRole("button", { name: "Entrar en el espacio de ejemplo" }).click();
   await mp.getByRole("button", { name: "Abrir menú", exact: true }).tap();
   const mobileSidebar = mp.locator('.shell[data-mobile-open="true"] .shell__left');
   await mobileSidebar.getByRole("button", { name: "Ajustes y cuenta", exact: true }).tap();
   await mp.getByRole("dialog", { name: "Ajustes y cuenta" }).getByRole("button", { name: "Agntia Code" }).tap();
   const code = mp.getByRole("region", { name: "Agntia Code" });
   await code.getByRole("button", { name: "Alternar menú" }).click();
   await code.getByRole("button", { name: "Nueva conversación" }).click();
   await code.getByRole("textbox", { name: "Instrucción" }).fill("Prueba de interfaz móvil");
   await code.getByRole("button", { name: "Enviar instrucción" }).tap();
   await code.getByRole("article").filter({ hasText: "Prueba de interfaz móvil" }).waitFor();
   await code.getByRole("button", { name: "Alternar menú" }).click();
   await code.getByRole("button", { name: "Nueva conversación" }).click();
   await code.getByRole("article").filter({ hasText: "Prueba de interfaz móvil" }).waitFor({ state: "detached" });
   await code.getByRole("button", { name: "Alternar menú" }).click();
   await code.getByRole("navigation", { name: "Conversaciones" }).getByRole("button", { name: "Prueba de interfaz móvil" }).click();
   await code.getByRole("article").filter({ hasText: "Prueba de interfaz móvil" }).waitFor();
   await code.getByRole("button", { name: "Alternar menú" }).click();
   await code.getByRole("button", { name: "Volver a la app" }).click();
   await code.waitFor({ state: "detached" });
   await mobile.close();
   report.push("Agntia Code mobile: profile entry, drawer, preview conversation and exit");
 }
 await writeFile(dir+"/report.json",JSON.stringify({passed:true,report,errors,network,liveRequests},null,2));
} catch(error) {
 await writeFile(dir+"/report.json",JSON.stringify({passed:false,report,error:String(error)},null,2));
 throw error;
} finally {await browser.close();}
