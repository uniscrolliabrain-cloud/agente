import test from "node:test";
import assert from "node:assert/strict";
import { inspectDefinitionSource, previewNotebookDefinition } from "../../apps/server/src/engine/business/notebook-definition.ts";
const tenantId="empresa-a", exerciseId="relaciones-01";
const page={tenantId,id:exerciseId,version:2,updatedBy:"owner",updatedAt:"2026-12-14T00:00:00Z",blocks:[{id:"b1",kind:"text",text:"Evaluar oportunidades"}]};
const pin=(id:string)=>({id,revision:1,digest:"a".repeat(64)});
const definition={schemaVersion:"1.0",tenantId,revision:1,authority:"none",profile:pin("p"),businessSchema:pin("s"),enterpriseDomain:pin("d"),organization:pin("o"),processes:[]};
const catalog=[{...pin("p"),tenantId,kind:"profile"},{...pin("s"),tenantId,kind:"businessSchema"},{...pin("d"),tenantId,kind:"enterpriseDomain"},{...pin("o"),tenantId,kind:"organization",positionIds:[]}];
test("notebook source rejects stale and cross tenant revision",()=>{
 assert.throws(()=>inspectDefinitionSource(page,tenantId,exerciseId,1),/STALE/);
 assert.throws(()=>inspectDefinitionSource(page,"empresa-b",exerciseId,2),/SCOPE/);
 assert.equal(inspectDefinitionSource(null,tenantId,exerciseId,2).state,"absent");
});
test("C9 preview is deterministic, read only and fail closed",()=>{
 const source=inspectDefinitionSource(page,tenantId,exerciseId,2);
 const input={source,tenantId,definition,verifiedCatalog:catalog,effectiveDomain:{...pin("d"),kind:"editorial_enterprise_domain" as const}};
 const a=previewNotebookDefinition(input);
 assert.equal(a.state,"resolved_preview");
 if(a.state==="resolved_preview")assert.equal(a.domainChange,"unchanged");
 const native=previewNotebookDefinition({...input,effectiveDomain:{...pin("d"),kind:"native_domain"}});
 if(native.state==="resolved_preview")assert.equal(native.domainChange,"unknown");
 assert.deepEqual(a,previewNotebookDefinition({...input,verifiedCatalog:[...catalog].reverse()}));
 assert.equal(a.installable,false);
 assert.equal(a.authority,"none");
 assert.equal(previewNotebookDefinition({...input,verifiedCatalog:[]}).state,"unresolved");
 assert.equal(previewNotebookDefinition({...input,definition:{}}).state,"incomplete");
});
