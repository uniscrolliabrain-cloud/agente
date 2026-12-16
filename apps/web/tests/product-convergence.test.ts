// Regresiones de la convergencia MT27-C: defectos encontrados al revisar las seis entregas.
import test from "node:test";
import assert from "node:assert/strict";
import {ratio,series,sumMoney,measureLabel} from "../src/product/metrics/calculation.ts";
import {operationalMetrics} from "../src/product/metrics/operational.ts";
import {filterDocuments,previewable,type DocumentItem} from "../src/product/documents/model.ts";
import {effectLabel} from "../src/product/decisions/model.ts";
import {relatedTo} from "../src/product/knowledge/library.ts";
import {countLabel} from "../src/product/base/language.ts";
import {projectRuntimeTask} from "../src/product/work/task-projection.ts";
import {filterWork} from "../src/product/work/model.ts";
const day={from:"2026-12-01T00:00:00Z",until:"2026-12-02T00:00:00Z"};
test("a partial sample never reads as the rate or total of the whole",()=>{
 assert.equal(ratio(5,20,"partial","cohort").value,null);
 assert.equal(sumMoney([],"EUR","partial","paid").value,null);
 assert.equal(sumMoney([],"EUR","complete","paid").value,0);
});
test("undated rows and invalid periods are not a complete zero",()=>{
 const at=(r:{at?:string})=>r.at;
 const [undated]=series([{}],[day],at,"complete","events");
 assert.equal(undated?.measure.value,null);assert.equal(undated?.measure.coverage,"partial");
 const [reversed]=series([],[{from:day.until,until:day.from}],at,"complete","events");
 assert.equal(reversed?.measure.value,null);assert.equal(reversed?.measure.coverage,"unknown");
 const [mixed]=series([{at:day.from},{}],[day],at,"complete","events");
 assert.equal(mixed?.measure.value,1);assert.equal(mixed?.measure.coverage,"partial");
});
test("values carry their unit",()=>{
 const m=(value:number|null,unit:string)=>measureLabel({value,unit,coverage:"complete",basis:"b"}).replace(/\s/g," ");
 assert.equal(m(25,"percent"),"25 %");assert.equal(m(123456,"EUR:minor"),"1234,56 €");assert.equal(m(0,"count"),"0");
 assert.equal(m(null,"count"),"Sin datos suficientes");assert.equal(m(5,"inventada"),"Sin datos suficientes");
 assert.equal(m(500,"JPY:minor").startsWith("500"),true,"el yen no tiene céntimos");
});
test("each operational label keeps its own server value and says when the scan was cut",()=>{
 const full={scanned:10,limit:500,possiblyTruncated:false};
 const data={tenantId:"a",range:"7d",generatedAt:day.from,kpis:{done:1,openTasks:2,leads:3,activeProjects:4,pendingActions:5},
  coverage:{kind:"bounded-scan",tasks:full,business:full,projects:{scanned:500,limit:500,possiblyTruncated:true},actions:full}} as unknown as Parameters<typeof operationalMetrics>[0];
 const rows=operationalMetrics(data,"a","7d");
 assert.deepEqual(rows.map(r=>[r.id,r.measure.value]),[["tasks-updated-completed",1],["tasks-open",2],["leads-registered",3],["projects-active",4],["actions-review-or-scheduled",5]]);
 assert.equal(rows[3]?.scope,"Hay más registros de los consultados");
 assert.throws(()=>operationalMetrics(data,"b","7d"));
});
const item:DocumentItem={ref:{source:"files",kind:"document",id:"a",revision:"r1"},name:"Foto",mimeType:"image/png",size:3,createdAt:day.from};
const ready=(ref:DocumentItem["ref"],type:string,bytes="abc")=>({state:"ready" as const,coverage:"complete" as const,asOf:day.from,value:{ref,blob:new Blob([bytes],{type})}});
test("only the exact registered file can be previewed",()=>{
 assert.equal(previewable(item,ready(item.ref,"image/png"))?.kind,"image");
 assert.equal(previewable(item,ready({...item.ref,revision:"r2"},"image/png")),null);
 const unversioned={...item,ref:{...item.ref,revision:undefined}};
 assert.equal(previewable(unversioned,ready(unversioned.ref,"image/png")),null,"sin revisión no se sabe qué versión es");
 assert.equal(previewable(item,ready(item.ref,"text/plain")),null);
 assert.equal(previewable(item,ready(item.ref,"image/png","abcd")),null);
 assert.equal(previewable(item,ready(item.ref,"text/html")),null);
 assert.equal(previewable(item,{state:"forbidden"}),null);
});
test("one visible format covers every type with that name",()=>{
 const jpg={...item,ref:{...item.ref,id:"b"},mimeType:"image/jpeg"},pdf={...item,ref:{...item.ref,id:"c"},mimeType:"application/pdf"};
 assert.deepEqual(filterDocuments([item,jpg,pdf],{format:"Imagen"}).map(d=>d.ref.id),["a","b"]);
});
test("a record pointing to itself does not confirm an effect",()=>{
 const ref={source:"runtime",kind:"task",id:"t"};
 assert.equal(effectLabel({ref,title:"Envío",state:"confirmed",evidence:ref}),"Pendiente de comprobar");
 assert.equal(effectLabel({ref,title:"Envío",state:"confirmed",evidence:{...ref,kind:"receipt",id:"r"}}),"Resultado confirmado");
});
test("relations keep both directions",()=>{
 const node=(id:string)=>({ref:{source:"k",kind:"memory",id,revision:"1"},title:id,category:"semantic",status:"x"}),[a,b,c]=[node("a"),node("b"),node("c")];
 const edges=[{id:"1",from:b!.ref,to:a!.ref,kind:"derived_from" as const},{id:"2",from:c!.ref,to:b!.ref,kind:"derived_from" as const}];
 assert.deepEqual(relatedTo(b!.ref,[a!,b!,c!],edges,0).map(r=>[r.node.title,r.direction]),[["a","source"],["c","derived"]]);
});
test("tasks are found by the verified name of who does them, never by its id",()=>{
 const row={id:"1",title:"Presupuesto",status:"queued",assignedTo:"role-7",updatedAt:day.from,nextRunAt:null};
 const named=[projectRuntimeTask(row,new Map([["role-7","Ána"]]))],anonymous=[projectRuntimeTask(row,new Map())];
 assert.equal(filterWork(named,{query:"ana"}).length,1);assert.equal(filterWork(anonymous,{query:"role-7"}).length,0);
 assert.equal(countLabel(1,"partial"),"1 registro consultado");
});
