import test from "node:test";
import assert from "node:assert/strict";
import {scheduledWork,groupSchedule} from "../src/product/work/schedule.ts";
import type {WorkItem} from "../src/product/work/model.ts";
const row:WorkItem={ref:{source:"runtime-tasks",kind:"task",id:"a"},title:"A",sourceKind:"runtime",executionStatus:"scheduled",scheduledAt:"2026-12-17T10:00:00Z",allowedMoves:[]};
test("agenda excludes completed work, missing dates and planning records",()=>{
 const rows=scheduledWork([row,{...row,executionStatus:"succeeded"},{...row,scheduledAt:"invalid"},{...row,sourceKind:"planning"}],Date.parse("2026-12-17T11:00:00Z"));
 assert.equal(rows.length,1);assert.equal(rows[0]?.elapsed,true);assert.equal(groupSchedule(rows).length,1);
});
test("agenda orders recorded times without inferring completion",()=>{
 const b={...row,ref:{...row.ref,id:"b"},scheduledAt:"2026-12-17T09:00:00Z"};
 assert.deepEqual(scheduledWork([row,b],Date.parse("2026-12-17T08:00:00Z")).map(x=>x.item.ref.id),["b","a"]);
 assert.equal(scheduledWork([row],NaN).length,0);
});
