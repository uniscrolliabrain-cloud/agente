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
   for(const [name,root,back] of [["Tu Empresa",".cn-root",".cn-back"],["Agntia Code",".agcode-shell","button:has-text(\"Volver a la app\")"],["Observabilidad y Ciberseguridad",".ob-root",".ob-back"]]){
     await page.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
     await page.locator(".settings-menu").getByRole("button",{name}).click();
     await page.locator(root).waitFor();
     await page.screenshot({path:dir+"/meta-"+root.slice(1)+".png"});
     report.push(name+" mounted");
     if (name === "Tu Empresa") {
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
       await code.getByRole("heading", { name: "Modelos y permisos", exact: true }).waitFor();
       await code.getByRole("button", { name: "Configuración" }).click();
       const tools = code.getByRole("navigation", { name: "Herramientas de construcción" });
       await tools.getByRole("button", { name: "Repositorios y ramas" }).click();
       await code.getByRole("textbox", { name: "Repositorio", exact: true }).fill("qa/local");
       await code.getByRole("textbox", { name: "Rama", exact: true }).fill("main");
       await code.getByRole("textbox", { name: "SHA esperado", exact: true }).fill("a".repeat(40));
       await code.getByRole("button", { name: "Usar contexto local" }).click();
       await tools.getByRole("button", { name: "Editor de código" }).click();
       await code.getByRole("textbox", { name: "Ruta", exact: true }).fill("src/demo.ts");
       await code.getByRole("button", { name: "Nuevo archivo" }).click();
       await code.getByRole("textbox", { name: "Contenido del archivo" }).fill("export const value = 1;");
       await tools.getByRole("button", { name: "Revisión y entrega" }).click();
       await code.getByRole("button", { name: /src\/demo.ts/ }).click();
       await code.getByText("+ export const value = 1;", { exact: true }).waitFor();
       await code.getByRole("textbox", { name: "Mensaje de commit" }).fill("test: draft");
       await code.getByRole("button", { name: "Preparar borrador de entrega" }).click();
       assert.equal(await code.getByRole("button", { name: "Publicar en GitHub" }).isDisabled(), true);
       await tools.getByRole("button", { name: "Terminal y ejecuciones" }).click();
       await code.getByRole("textbox", { name: "Comando para solicitar" }).fill("pnpm test");
       await code.getByRole("button", { name: "Preparar solicitud" }).click();
       assert.equal(await code.getByRole("button", { name: "Enviar al Runtime" }).isDisabled(), true);
       await tools.getByRole("button", { name: "Terminal y ejecuciones" }).click();
       await code.getByRole("textbox", { name: "Instrucción" }).waitFor();
       report.push("Agntia Code: UX-first local context, editor, review and execution drafts");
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
   lp.locator(".settings-menu").getByRole("button",{name:"Tu Empresa"}).click(),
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
 await lp.locator(".settings-menu").getByRole("button",{name:"Mi perfil"}).click();
 await lp.locator(".modal-sub").getByText("owner@example.test",{exact:true}).waitFor();
 // En una sesion real el perfil es editable; el QA lo cierra sin guardar.
 await lp.getByRole("button",{name:"Cerrar",exact:true}).click();
 assert.deepEqual(await lp.evaluate(()=>JSON.parse(localStorage.getItem("agente_user"))),user,"Real owner cache must remain unchanged");
 assert(liveRequests.some(r=>r.path==="/api/auth/me"),"Real session authenticates");
 assert(liveRequests.every(r=>r.method==="GET"),"Browsing a real session must not write");
 assert.deepEqual(liveErrors,[]);
 report.push("Real-auth session: connected spaces read the company, the rest say not connected, no demo data, no writes");
 // Governed Code opens the canonical chat, never the removed direct proxy.
 const assertCanonicalCode=async(target,requests)=>{
   await target.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
   await target.locator(".settings-menu").getByRole("button",{name:"Agntia Code"}).click();
   const shell=target.getByRole("region",{name:"Agntia Code",exact:true});
   await shell.waitFor();
   await shell.getByRole("navigation",{name:"Conversaciones",exact:true}).waitFor();
   assert.equal(await target.locator(".code-retired").count(),0);
   assert.equal(await shell.locator(".cux-dock").count(),1,"One canonical composer");
   assert.equal(await shell.getByRole("textbox",{name:"Instrucción",exact:true}).count(),0,"No legacy composer");
   await shell.getByRole("button",{name:"Volver a la app"}).click();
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
