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
