import test from "node:test";
import assert from "node:assert/strict";
import {projectCatalog,filterProcedures,configurationLabel} from "../src/product/procedures/catalog.ts";
const row={id:"p",name:"Atención al cliente",active:true,version:2};
test("scope and bounded catalog",()=>{
 const page={tenantId:"t",items:[row],truncated:false};
 assert.throws(()=>projectCatalog(page,"other"));
 assert.throws(()=>projectCatalog({...page,items:[row,row]},"t"));
 assert.equal(projectCatalog(page,"t").coverage,"unknown");
 assert.equal(projectCatalog({...page,truncated:true},"t").coverage,"partial");
});
test("configuration is not execution permission",()=>{
 const p=projectCatalog({tenantId:"t",items:[row,{id:"q",name:"Otro",active:"[REDACTED]"}],truncated:false},"t").items;
 assert.equal(configurationLabel(p[0]!),"Configurado como activo");
 assert.equal(p[0]?.ref.revision,"2");
 assert.equal(p[1]?.configuration,"unknown");
 assert.equal("canExecute" in p[0]!,false);
 assert.deepEqual(filterProcedures(p,"atencion").map(x=>x.ref.id),["p"]);
 assert.equal(filterProcedures(p,"","inactive").length,0);
});
test("redacted identity never becomes a record",()=>assert.throws(()=>projectCatalog({tenantId:"t",items:[{...row,id:"[REDACTED]"}],truncated:false},"t")));
