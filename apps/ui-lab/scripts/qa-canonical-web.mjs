import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const base=process.argv[2];
const dir="/tmp/ux01-browser";
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];
try {
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage();
 const errors=[],network=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",r=>{if(new URL(r.url()).pathname.startsWith("/api/")) network.push(r.url());});
 await page.route("**/api/**",r=>r.abort());
 await page.goto(base+"/?acceso=1",{waitUntil:"domcontentloaded"});
 await page.getByRole("button",{name:"Entrar en el espacio de ejemplo"}).click();
 const nav=page.locator('nav[data-reorder="true"]');
 await nav.waitFor();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("agente_auth")).token),"demo:agntia-demo");
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("agente_user")).tenantId),"agntia-demo");
 await page.locator('[data-cce-version="perceptual-v5"]').waitFor();
 await page.screenshot({path:dir+"/01-today.png",fullPage:true});
 const expected=["today","command-studio","chat","tasks","whatsapp","documents","memory","projects","team","centro-mando","apps","formation"];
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
 for(const [name,root,back] of [["Tu Empresa",".co-root",".co-back"],["Agntia Code",".ac-root",".ac-back"],["Observabilidad y Ciberseguridad",".ob-root",".ob-back"]]){
   await page.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
   await page.locator(".settings-menu").getByRole("button",{name}).click();
   await page.locator(root).waitFor();
   await page.screenshot({path:dir+"/meta-"+root.slice(1)+".png"});
   report.push(name+" mounted");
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
 const live=await browser.newContext({viewport:{width:1440,height:1000}});
 const lp=await live.newPage(), liveRequests=[], liveErrors=[];
 lp.on("pageerror",e=>liveErrors.push(e.message));
 const user={id:"test-owner",email:"owner@example.test",name:"Owner QA",role:"admin",tenantId:"qa-tenant",setup:{sopIds:[],allowedTools:[],greeting:""}};
 await live.addInitScript(u=>{localStorage.setItem("agente_auth",JSON.stringify({token:"qa-fake-live-token",mode:"live"}));localStorage.setItem("agente_user",JSON.stringify(u));},user);
 await lp.route("**/api/**",async route=>{const path=new URL(route.request().url()).pathname;liveRequests.push(path);if(path==="/api/auth/me"&&route.request().method()==="GET")await route.fulfill({json:user});else await route.abort();});
 await lp.goto(base+"/?acceso=1",{waitUntil:"domcontentloaded"});
 await lp.locator('nav[data-reorder="true"]').waitFor();
 await lp.locator('[data-cce-version="perceptual-v5"]').waitFor();
 const liveNav=lp.locator('nav[data-reorder="true"]');
 assert.deepEqual((await liveNav.locator("[data-nav-id]").evaluateAll(xs=>xs.map(x=>x.getAttribute("data-nav-id")))).sort(),expected.sort());
 for(const [id,root] of [["tasks",".ta-root"],["whatsapp",".comms"],["documents",".dx-root"],["memory",".kw"],["team",".tev-root"],["projects",".cv-root"],["centro-mando",".av-root"],["apps",".alp-root"],["formation",".fv-root"]]){
   await liveNav.locator('[data-nav-id="'+id+'"]').click();
   await lp.locator(root).first().waitFor({timeout:20000});
   await lp.screenshot({path:dir+"/live-"+id+".png",fullPage:true});
 }
 await lp.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await lp.locator(".settings-menu").getByText("owner@example.test",{exact:true}).waitFor();
 await lp.locator(".settings-menu").getByText("QA-TENANT",{exact:true}).waitFor();
 await lp.locator(".settings-menu").getByRole("button",{name:"Mi perfil"}).click();
 await lp.locator(".modal-sub").getByText("owner@example.test",{exact:true}).waitFor();
 await lp.getByRole("button",{name:"Listo",exact:true}).click();
 assert.deepEqual(await lp.evaluate(()=>JSON.parse(localStorage.getItem("agente_user"))),user,"Real owner cache must remain unchanged");
 assert(liveRequests.length>0&&liveRequests.every(p=>p==="/api/auth/me"),"Only authentication may use network in a real signed-in synthetic workspace");
 assert.deepEqual(liveErrors,[]);
 report.push("Real-auth session: synthetic views and auth-only network");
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
   if(path==="/api/whatsapp/inbox")return route.fulfill({json:{messages:[{id:"qa-real-inbox",from:"34000000000",text:"Mensaje real de prueba QA",receivedAt:"2026-11-29T12:00:00Z",provider:"meta",status:"enqueued",canReply:false}],nextCursor:null}});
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
 assert(ownerRequests.every(r=>r.method==="GET"&&["/api/auth/me","/api/whatsapp/inbox","/api/whatsapp/connection"].includes(r.path)));
 assert.deepEqual(ownerErrors,[]);
 report.push("Canonical real owner: live read-only WhatsApp, no fixtures or writes");
 await writeFile(dir+"/report.json",JSON.stringify({passed:true,report,errors,network,liveRequests},null,2));
} catch(error) {
 await writeFile(dir+"/report.json",JSON.stringify({passed:false,report,error:String(error)},null,2));
 throw error;
} finally {await browser.close();}
