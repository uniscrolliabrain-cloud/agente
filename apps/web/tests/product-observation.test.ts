import test from "node:test";
import assert from "node:assert/strict";
import {inspectTrace,inspectAlerts,alertLabel,inspectReport} from "../src/product/observation/evidence.ts";
import type {TurnTrace,ObservationAlert,ReportRun} from "../src/api/observation.ts";
const at="2026-12-17T00:00:00Z";
const trace:TurnTrace={kind:"turn-trace",tenantId:"t",inputEventId:"a",fast:null,slow:[],knowledge:[],edges:[],durationMs:10,timeline:[{sequence:2,at,offsetMs:10,stage:"slow",type:"record",source:"s",detail:""},{sequence:1,at,offsetMs:0,stage:"fast",type:"record",source:"s",detail:""}]};
test("trace must match tenant and turn, sequence is not fabricated",()=>{
 assert.throws(()=>inspectTrace(trace,"other","a"));assert.throws(()=>inspectTrace(trace,"t","b"));
 assert.deepEqual(inspectTrace(trace,"t","a").timeline.map(e=>e.sequence),[1,2]);
 assert.throws(()=>inspectTrace({...trace,timeline:[trace.timeline[0]!,trace.timeline[0]!]},"t","a"));
});
const alert:ObservationAlert={id:"a",title:"Regla",severity:"warning",state:"ok",value:0,threshold:3,explanation:""};
test("no data differs from measured zero and alerts are prioritized",()=>{
 const r=inspectAlerts({alerts:[alert,{...alert,id:"b",state:"firing",value:4},{...alert,id:"c",state:"no-data",value:null}],evaluatedAt:at});
 assert.deepEqual(r.alerts.map(a=>a.id),["b","c","a"]);
 assert.equal(alertLabel("no-data"),"Sin datos");
 assert.throws(()=>inspectAlerts({alerts:[{...alert,state:"no-data"}],evaluatedAt:at}));
});
test("report identity and period must match",()=>{
 const report:ReportRun={id:"r",reportId:"p",tenantId:"t",title:"Informe",generatedAt:at,generatedBy:"u",period:{from:"2026-12-16T00:00:00Z",until:at},markdown:"Texto"};
 assert.equal(inspectReport(report,"t",{id:"r"}),report);
 assert.throws(()=>inspectReport(report,"other",{id:"r"}));assert.throws(()=>inspectReport(report,"t",{id:"x"}));
});
