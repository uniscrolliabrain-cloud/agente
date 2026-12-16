import test from "node:test";
import assert from "node:assert/strict";
import {classifyRuntimeStatus,filterWork,groupWork,prepareMove,workStatusLabel,type WorkItem} from "../src/product/work/model.ts";
import {projectRuntimeTask} from "../src/product/work/task-projection.ts";
import {createMoveController} from "../src/product/work/move-controller.ts";
import type {Scope,Outcome} from "../src/product/base/contracts.ts";
const ref={source:"planning",kind:"work",id:"a",revision:"r1"};
const item:WorkItem={ref,title:"Revisión comercial",sourceKind:"planning",planningStage:"pending",allowedMoves:["running","done"]};
const scope:Scope={tenantId:"t",actorId:"u",sessionRevision:1};
test("execution states retain different business meanings",()=>{
 assert.deepEqual(["queued","scheduled","running","waiting_input","waiting_approval","paused","succeeded","failed","cancelled","other"].map(classifyRuntimeStatus),["pending","pending","running","review","review","review","done","interrupted","interrupted","unknown"]);
 assert.notEqual(workStatusLabel({...item,sourceKind:"runtime",executionStatus:"waiting_input"}),workStatusLabel({...item,sourceKind:"runtime",executionStatus:"waiting_approval"}));
});
test("filters and groups are deterministic and do not mutate records",()=>{
 const second={...item,ref:{...ref,id:"b"},updatedAt:"2026-12-16T10:00:00Z"};
 const rows=[item,second];
 assert.deepEqual(filterWork(rows,{query:"revision"}),rows);
 assert.deepEqual(groupWork(rows).pending,[second,item]);
 assert.throws(()=>groupWork([item,item]));
 assert.equal(rows[0],item);
});
test("only declared planning moves with revisions produce intentions",()=>{
 assert.equal(prepareMove(item,"running","i").ok,true);
 assert.deepEqual(prepareMove({...item,sourceKind:"runtime"},"done","i"),{ok:false,reason:"runtime"});
 assert.deepEqual(prepareMove({...item,ref:{...ref,revision:undefined}},"done","i"),{ok:false,reason:"missingRevision"});
 assert.deepEqual(prepareMove(item,"pending","i"),{ok:false,reason:"sameStage"});
 assert.deepEqual(prepareMove(item,"unknown","i"),{ok:false,reason:"notAllowed"});
 assert.deepEqual(prepareMove(item,"running",""),{ok:false,reason:"invalidIntent"});
 assert.equal(item.planningStage,"pending");
});
test("runtime projection does not invent revision, project or name",()=>{
 const projected=projectRuntimeTask({id:"1",title:"Trabajo",status:"queued",assignedTo:"u",updatedAt:"2026-12-16",nextRunAt:null},new Map());
 assert.equal(projected.ref.revision,undefined);
 assert.equal(projected.project,undefined);
 assert.equal(projected.assignee,undefined);
 assert.deepEqual(projected.allowedMoves,[]);
});
test("uncertain outcomes block another intention",async()=>{
 let calls=0;
 const controller=createMoveController(async()=>{calls++;return {state:"uncertain"};},()=>scope);
 assert.deepEqual(await controller.move(scope,item,"running","i"),{state:"uncertain"});
 assert.deepEqual(await controller.move(scope,item,"done","j"),{state:"busy"});
 assert.equal(calls,1);
});
test("late result after session change is discarded",async()=>{
 let current=scope;
 let resolve!:(o:Outcome)=>void;
 const controller=createMoveController(()=>new Promise(r=>{resolve=r}),()=>current);
 const pending=controller.move(scope,item,"running","i");
 assert.deepEqual(await controller.move(scope,item,"done","j"),{state:"busy"});
 current={...scope,tenantId:"other"};
 resolve({state:"confirmed",ref,receipt:ref});
 assert.deepEqual(await pending,{state:"stale"});
});
test("mismatched confirmation is not accepted",async()=>{
 const controller=createMoveController(async()=>({state:"confirmed",ref:{...ref,id:"other"},receipt:ref}),()=>scope);
 assert.deepEqual(await controller.move(scope,item,"running","i"),{state:"uncertain"});
});
