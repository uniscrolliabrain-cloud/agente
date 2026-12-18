import test from "node:test";
import assert from "node:assert/strict";
import {activityMetrics} from "../src/product/metrics/activity.ts";
import type {AnalyticsOverview} from "../src/api/analytics.ts";
const fixture={tenantId:"t",range:"30d",generatedAt:"2026-12-18T00:00:00Z",coverage:{kind:"bounded-scan",tasks:{scanned:10,limit:2000,possiblyTruncated:false}},kpis:{openTasks:5,running:2,awaitingDecision:1,failed:1,newToday:3}} as AnalyticsOverview;
test("additional activity measures preserve partial coverage and period",()=>{
 const rows=activityMetrics(fixture,"t","30d");
 assert.deepEqual(rows.map(r=>r.measure.value),[2,1,1,3]);
 assert.ok(rows.every(r=>r.measure.coverage==="partial"));
 assert.equal(rows[3]?.period,"Últimas 24 horas");
});
test("reject foreign scope and impossible counts; missing coverage stays unknown",()=>{
 assert.throws(()=>activityMetrics(fixture,"other","30d"));
 assert.equal(activityMetrics({...fixture,kpis:{...fixture.kpis,running:8}},"t","30d")[0]?.measure.value,null);
 assert.ok(activityMetrics({...fixture,coverage:undefined},"t","30d").every(r=>r.measure.value===null));
});
test("foreign range and invalid generation date are rejected",()=>{
 assert.throws(()=>activityMetrics(fixture,"t","7d"),/Invalid analytics scope/);
 assert.throws(()=>activityMetrics({...fixture,generatedAt:"no-date"},"t","30d"),/Invalid analytics scope/);
});
test("truncated scan stays partial and says so without inventing a total",()=>{
 const rows=activityMetrics({...fixture,coverage:{kind:"bounded-scan",tasks:{scanned:2000,limit:2000,possiblyTruncated:true}}} as AnalyticsOverview,"t","30d");
 assert.deepEqual(rows.map(r=>r.measure.value),[2,1,1,3]);
 assert.ok(rows.every(r=>r.measure.coverage==="partial"&&r.scope==="Muestra posiblemente truncada"));
 const lying=activityMetrics({...fixture,coverage:{kind:"bounded-scan",tasks:{scanned:2000,limit:2000,possiblyTruncated:false}}} as AnalyticsOverview,"t","30d");
 assert.ok(lying.every(r=>r.measure.value===null&&r.measure.coverage==="unknown"));
});
test("counts above scanned are unknown; openTasks above scanned invalidates running and waiting only",()=>{
 const above=activityMetrics({...fixture,kpis:{...fixture.kpis,failed:11,newToday:12}},"t","30d");
 assert.equal(above[2]?.measure.value,null);assert.equal(above[3]?.measure.value,null);
 assert.equal(above[2]?.measure.coverage,"unknown");
 const open=activityMetrics({...fixture,kpis:{...fixture.kpis,openTasks:11}},"t","30d");
 assert.deepEqual(open.map(r=>r.measure.value),[null,null,1,3]);
});
test("absent or malformed coverage makes every measure unknown",()=>{
 for(const coverage of [undefined,{kind:"bounded-scan",tasks:{scanned:-1,limit:10,possiblyTruncated:false}},{kind:"bounded-scan",tasks:{scanned:5,limit:0,possiblyTruncated:false}}]){
  const rows=activityMetrics({...fixture,coverage} as AnalyticsOverview,"t","30d");
  assert.ok(rows.every(r=>r.measure.value===null&&r.measure.coverage==="unknown"&&r.scope==="Cobertura desconocida"));
 }
});
