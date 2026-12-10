import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
const base="http://autoweb.agntiapro.com:4173";
const output="/tmp/autoweb-ux-qa";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:[
 "--host-resolver-rules=MAP autoweb.agntiapro.com 127.0.0.1",
 "--no-proxy-server",
 "--unsafely-treat-insecure-origin-as-secure="+base
]});
try{
 for(const [width,height] of [[1440,900],[375,812],[320,800]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
  const calls=[],errors=[];
  await context.route("**/*",route=>{
   const url=new URL(route.request().url());
   if(url.origin!==base)return route.abort();
   if(url.pathname.startsWith("/api/")){calls.push(url.pathname);return route.abort();}
   return route.continue();
  });
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base,{waitUntil:"domcontentloaded"});
  await page.getByRole("heading",{name:"Tu próxima web empieza hablando."}).waitFor();
  await page.getByRole("button",{name:"Probar chat en modo local"}).waitFor();
  await page.screenshot({path:output+"/hero-"+width+".png"});
  const composer=page.getByRole("textbox",{name:"Instrucción"});
  const send=page.getByRole("button",{name:"Enviar instrucción"});
  assert.equal(await send.isDisabled(),true);
  await page.getByRole("button",{name:"Elegir plantilla"}).click();
  const template=page.getByRole("button",{name:/T01.*Servicios/});
  await template.click();
  assert.equal(await template.getAttribute("aria-pressed"),"true");
  await page.getByRole("button",{name:"Editorial suizo"}).click();
  const layout=page.getByRole("button",{name:/Editorial Ritmo/});
  await layout.click();
  assert.equal(await layout.getAttribute("aria-pressed"),"true");
  assert.equal(await page.getByRole("button",{name:/Imagen y texto/}).isDisabled(),true);
  assert.equal(await send.isDisabled(),true);
  await page.screenshot({path:output+"/catalog-"+width+".png"});
  const sources=page.getByRole("button",{name:/Web actual/});
  await sources.click();
  await page.getByLabel("Dirección de tu web").fill("https://example.com");
  await page.locator("#aw-source-form").getByRole("button",{name:"Anotar URL",exact:true}).click();
  await page.getByText("https://example.com/",{exact:true}).waitFor();
  await page.getByRole("button",{name:"Volver al chat"}).click();
  await page.getByRole("button",{name:"Probar chat en modo local"}).click();
  await composer.fill("Web de ejemplo ficticia");
  await send.click();
  await page.locator(".aw-thread article").filter({hasText:"Web de ejemplo ficticia"}).waitFor();
  await page.getByRole("status").filter({hasText:"Nota local registrada. No se ha llamado a ningún agente."}).waitFor();
  await page.getByRole("button",{name:"Salir de la demo"}).click();
  await page.getByRole("button",{name:"Probar chat en modo local"}).click();
  assert.equal(await page.getByText("Web de ejemplo ficticia",{exact:true}).count(),0);
  assert.equal(await send.isDisabled(),true);
  assert.equal(await page.locator(".aw-root").evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
  assert.deepEqual(calls,[]);assert.deepEqual(errors,[]);
  await page.screenshot({path:output+"/demo-reset-"+width+".png"});
  await context.close();
  console.log("PASS AutoWeb fixture",width,height);
 }
}finally{await browser.close();}
