import {test} from "node:test";
import assert from "node:assert/strict";
import {operationalCounts} from "../src/workspaces/analytics-v1/analytics-read-model.ts";
import type {AnalyticsOverview} from "../src/api/analytics.ts";
const coverage={scanned:0,limit:2000,possiblyTruncated:false};
const data:AnalyticsOverview={tenantId:"A",range:"7d",generatedAt:"2026-12-09T12:00:00Z",coverage:{kind:"bounded-scan",tasks:coverage,projects:coverage,business:coverage,actions:coverage,notifications:coverage,agents:coverage},kpis:{done:0,openTasks:0,running:0,awaitingDecision:0,failed:0,newToday:0,pendingActions:0,pendingAmountEur:0,leads:0,activeProjects:0},tasks:[],projects:[],leads:[],clients:[],actions:[],notifications:[],agents:[]};
test("scope and range must match",()=>{assert.throws(()=>operationalCounts(data,"B","7d"));assert.throws(()=>operationalCounts(data,"A","30d"));});
test("zero scanned differs from missing coverage",()=>{assert.equal(operationalCounts(data,"A","7d")[0].value,0);assert.equal(operationalCounts({...data,coverage:undefined},"A","7d")[0].value,null);});
test("cap is not a census and invalid count stays unknown",()=>{const d={...data,coverage:{...data.coverage!,tasks:{scanned:2000,limit:2000,possiblyTruncated:true}},kpis:{...data.kpis,done:2000}};assert.match(operationalCounts(d,"A","7d")[0].scope,/truncada/);assert.equal(operationalCounts({...d,kpis:{...d.kpis,done:2001}},"A","7d")[0].value,null);});
