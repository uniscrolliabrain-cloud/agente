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
 await page.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
 await page.getByRole("button",{name:"Tu Empresa"}).click();
 await page.locator(".co-root").waitFor();
 await page.screenshot({path:dir+"/meta-company.png"});
 report.push("Tu Empresa mounted");
 assert.deepEqual(network,[],"Synthetic workspace must not request real APIs");
 assert.deepEqual(errors,[],"No uncaught browser errors");
 await writeFile(dir+"/report.json",JSON.stringify({passed:true,report,errors,network},null,2));
} catch(error) {
 await writeFile(dir+"/report.json",JSON.stringify({passed:false,report,error:String(error)},null,2));
 throw error;
} finally {await browser.close();}
