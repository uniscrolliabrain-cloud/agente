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
       const stage = notebook.locator(".cn-drawers");
       const exercises = stage.locator('[data-notebook-drawer="exercises"]');
       const examples = stage.locator('[data-notebook-drawer="examples"]');
       const divider = panel => panel.locator(":scope > .cn-drawer-tab");
       const dragDivider = async (panel, fraction) => {
         const bounds = await panel.boundingBox();
         const handle = await divider(panel).boundingBox();
         const x = handle.x + handle.width / 2;
         const target = bounds.y + bounds.height - handle.height / 2 - fraction * (bounds.height - handle.height);
         await page.mouse.move(x, handle.y + handle.height / 2);
         await page.mouse.down();
         await page.mouse.move(x, target, { steps: 10 });
         await page.mouse.up();
       };
       const categories = notebook.getByRole("navigation", { name: "Categorías" });
       const viewport = page.viewportSize();
       await page.setViewportSize({ ...viewport, height: 630 });
       const categoryColumns = await categories.getByRole("button").evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().x));
       assert.equal(new Set(categoryColumns).size, 1, "Categories remain in one column on short screens");
       await page.setViewportSize(viewport);
       await dragDivider(exercises, 1);
       await categories.waitFor({ state: "hidden" });
       assert.equal(await exercises.getAttribute("data-rise"), "1");
       await divider(exercises).press("ArrowDown");
       const exerciseHeight = await exercises.getAttribute("data-rise");
       await dragDivider(examples, 1);
       assert.equal(await examples.getAttribute("data-rise"), "1");
       await divider(exercises).waitFor({ state: "hidden" });
       await dragDivider(examples, .8);
       await categories.waitFor();
       assert.ok(Math.abs(Number(await examples.getAttribute("data-rise")) - .8) < .02);
       const upper = examples.locator(":scope > .cn-drawer-above");
       assert.ok(await upper.evaluate(el => el.scrollHeight > el.clientHeight));
       await divider(examples).press("Home");
       await divider(exercises).waitFor();
       assert.equal(await divider(examples).getAttribute("aria-expanded"), "false");
       assert.equal(await exercises.getAttribute("data-rise"), exerciseHeight);
       await dragDivider(exercises, 0);
       assert.equal(await divider(exercises).getAttribute("aria-expanded"), "false");
       await categories.waitFor();
       report.push("Mi Empresa accordion: three ordered levels, full and partial travel, independent drawer height");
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
   lp.locator(".settings-menu").getByRole("button",{name:"Tu Empresa"}).click(),
 ]);
 const notebook=lp.getByRole("dialog",{name:"Mi Empresa",exact:true});
 await notebook.waitFor();
 await notebook.getByRole("heading",{name:"Fuentes",exact:true}).waitFor();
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
 await lp.route("**/api/code/**", route => route.fulfill({ status: 403, json: { error: "code_forbidden" } }));
 await lp.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await lp.locator(".settings-menu").getByRole("button", { name: "Agntia Code" }).click();
 const deniedCode = lp.getByRole("region", { name: "Agntia Code" });
 await deniedCode.getByRole("alert").getByText("Tu sesión no tiene acceso a Agntia Code en esta empresa.").waitFor();
 assert.equal(await deniedCode.getByText("Demo · sin ejecución remota", { exact: true }).count(), 0);
 await deniedCode.getByRole("button", { name: "Volver a la app" }).click();
 report.push("Authenticated CODE session: server denial is shown without switching to demo");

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
 const savedCode = {
   id: "qa-code-session",
   title: "Conversación anterior de CODE",
   updatedAt: "2026-12-04T00:00:00Z",
   checkout: "qa-checkout",
   engine: "openhands",
   model: "qwen/qwen3-coder-next",
   provider: "openrouter",
 };
 const codeResponses = {
   "/api/code/health": { ok: true, runReceipts: true, activeSession: null, lastExit: null },
   "/api/code/loop": null,
   "/api/code/chats": [savedCode],
   "/api/code/tools": { policy: {}, operations: [], requests: [] },
   "/api/code/controls": { engineRuns: false, terminal: false, sprints: false },
   "/api/code/model-catalog": { models: [
     { id: savedCode.model, label: "Qwen Coder Next", provider: "openrouter", engines: ["openhands"], configured: true },
     { id: "amazon/ergo-1.0", label: "Amazon Ergo", provider: "openrouter", engines: ["openhands"], configured: true },
   ], checkout: savedCode.checkout },
   "/api/code/sessions/qa-code-session/messages": [{
     ...savedCode, id: "qa-code-turn", sessionId: savedCode.id, text: "Mensaje anterior de CODE",
   }],
   "/api/code/sessions/qa-code-session/events": [],
   "/api/code/sessions/qa-code-session/output/qa-code-turn": { records: [], next: 0, more: false },
 };
 let codeAvailable = true;
 let recoveryDelay = false;
 const codeSubmissions = [];
 let releaseFirstSend;
 const firstResponse = new Promise(resolve => { releaseFirstSend = resolve; });
 await op.route("**/api/code/**", async route => {
   const path = new URL(route.request().url()).pathname;
   if (path === "/api/code/runs" && route.request().method() === "POST") {
     const body = route.request().postDataJSON();
     codeSubmissions.push(body);
     if (codeSubmissions.length === 1) { await firstResponse; return route.abort(); }
     const saved = {...savedCode,id:body.sessionId,title:body.prompt,model:body.model};
     codeResponses["/api/code/chats"].unshift(saved);
     const sessionPath = "/api/code/sessions/" + saved.id;
     codeResponses[sessionPath + "/messages"] = [{...saved,id:body.requestId,sessionId:saved.id,text:body.prompt}];
     codeResponses[sessionPath + "/events"] = [{eventId:body.requestId+":exit",kind:"macroturn_completed"}];
     codeResponses[sessionPath + "/output/" + body.requestId] = {
       records:[{seq:1,stream:"stdout",data:Buffer.from(JSON.stringify({type:"text",text:"Respuesta parcial recuperada"})).toString("base64")}],
       next:1,more:false,
     };
     // The bridge accepted the retry, but the client never received its response.
     return route.abort();
   }
   if (route.request().method() !== "GET" || !Object.hasOwn(codeResponses, path)) return route.abort();
   if (!codeAvailable && path === "/api/code/health") return route.fulfill({ status: 503, json: { error: "Computer de prueba no disponible" } });
   if (recoveryDelay && path === "/api/code/health") await new Promise(resolve => setTimeout(resolve, 600));
   return route.fulfill({ headers: { "X-Tenant-Id": canonicalUser.tenantId }, json: codeResponses[path] });
 });
 await op.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await op.locator(".settings-menu").getByRole("button", { name: "Agntia Code" }).click();
 const founderCode = op.getByRole("region", { name: "Agntia Code" });
 await founderCode.getByRole("navigation", { name: "Conversaciones" }).getByRole("button", { name: savedCode.title }).waitFor();
 await founderCode.getByText("Mensaje anterior de CODE", { exact: true }).waitFor();
 codeAvailable = false;
 const reconnect = founderCode.getByRole("button", { name: "Reconectar", exact: true });
 await reconnect.waitFor();
 assert.equal(await founderCode.getByText("Mensaje anterior de CODE", { exact: true }).count(), 1);
 recoveryDelay = true;
 codeAvailable = true;
 await reconnect.click();
 const reconnecting = founderCode.getByRole("button", { name: "Reconectando…", exact: true });
 await reconnecting.waitFor();
 assert.equal(await reconnecting.isDisabled(), true);
 await reconnect.waitFor({ state: "detached" });
 await founderCode.getByText("Computer conectado", { exact: true }).waitFor();
 await founderCode.getByText("Mensaje anterior de CODE", { exact: true }).waitFor();

 await founderCode.getByRole("button", { name: "Nueva conversación" }).click();
 await founderCode.getByRole("button", { name: "Configuración" }).click();
 const settings = founderCode.getByRole("dialog");
 await settings.getByRole("combobox", { name: "Modelo", exact: true }).selectOption({ label: "Amazon Ergo" });
 assert.equal(await settings.getByRole("combobox", { name: "Motor", exact: true }).inputValue(), "openhands");
 await settings.getByRole("button", { name: "Cerrar", exact: true }).click();
 assert.equal(await founderCode.getByRole("combobox").count(),0);
 assert.equal(await founderCode.locator(".agcode-top button").count(),2);
 codeResponses["/api/code/controls"].engineRuns = true;
 const composer = founderCode.locator("textarea");
 await composer.fill("Recupera esta instrucción");
 const send = founderCode.getByRole("button", { name: "Enviar instrucción" });
 await send.click();
 const permission = founderCode.getByRole("dialog", { name: "Autorizar OpenHands" });
 await permission.waitFor();
 assert.equal(codeSubmissions.length,0);
 await permission.getByRole("button", {name:"Cancelar",exact:true}).click();
 assert.equal(await composer.inputValue(),"Recupera esta instrucción");
 await send.click();
 await permission.getByRole("button", {name:"Autorizar y enviar"}).click();
 await founderCode.locator("article").getByText("Recupera esta instrucción", { exact: true }).waitFor();
 await founderCode.getByRole("status").filter({hasText:"Enviando…"}).waitFor();
 assert.equal(await composer.inputValue(),"");
 releaseFirstSend();
 await founderCode.getByText("No se pudo confirmar el envío. El resultado del turno es desconocido.").waitFor();
 await op.reload({waitUntil:"domcontentloaded"});
 await op.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await op.locator(".settings-menu").getByRole("button", { name: "Agntia Code" }).click();
 await founderCode.getByText("Computer conectado", { exact: true }).waitFor();
 assert.equal(await composer.inputValue(),"Recupera esta instrucción");
 await op.setViewportSize({width:390,height:844});
 await send.click();
 await permission.getByRole("button", {name:"Autorizar y enviar"}).click();
 await founderCode.getByText("Respuesta parcial recuperada", { exact: true }).waitFor();
 assert.equal(await founderCode.locator("article").getByText("Recupera esta instrucción", { exact: true }).count(),1);
 assert.equal(await founderCode.getByText(/Actividad del coder/).count(),0);
 assert.ok((await composer.boundingBox()).width<390);
 await op.setViewportSize({width:1440,height:1000});
 assert.equal(await composer.inputValue(),"");
 assert.equal(codeSubmissions.length,2);
 assert.match(codeSubmissions[0].requestId,/^[a-f0-9-]{36}$/);
 assert.deepEqual(codeSubmissions[0],codeSubmissions[1]);
 report.push("Agntia Code founder fixture: restores the draft on reload and recovers one accepted turn by its original ID");
 await founderCode.getByRole("button", { name: "Volver a la app" }).click();
 await founderCode.waitFor({ state: "detached" });
 report.push("Agntia Code founder fixture: reconnects after a 503 without losing the open conversation");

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
   await mobileSidebar.getByRole("button", { name: "Ajustes y cuenta", exact: true }).tap();
   await mp.getByRole("dialog", { name: "Ajustes y cuenta" }).getByRole("button", { name: "Tu Empresa" }).tap();
   const notebook = mp.getByRole("dialog", { name: "Mi Empresa", exact: true });
   await notebook.getByRole("heading", { name: "Fuentes" }).waitFor();
   await notebook.getByRole("button", { name: "Abrir menú", exact: true }).tap();
   const exercises = notebook.locator('[data-notebook-drawer="exercises"] > .cn-drawer-tab');
   await exercises.tap();
   await notebook.locator('[data-notebook-drawer="exercises"] > .cn-drawer-tab[aria-expanded="false"]').waitFor();
   await exercises.tap();
   await notebook.locator('[data-notebook-drawer="exercises"] > .cn-drawer-tab[aria-expanded="true"]').waitFor();
   assert.equal(await notebook.locator(".cn-page h1").textContent(), "Fuentes");
   report.push("Mi Empresa mobile: tapping the divider opens and closes the subgroups without selecting an exercise");
   await mobile.close();
   report.push("Agntia Code mobile: profile entry, drawer, preview conversation and exit");
 }
 await writeFile(dir+"/report.json",JSON.stringify({passed:true,report,errors,network,liveRequests},null,2));
} catch(error) {
 await writeFile(dir+"/report.json",JSON.stringify({passed:false,report,error:String(error)},null,2));
 throw error;
} finally {await browser.close();}
