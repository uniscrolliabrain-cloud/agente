import test from "node:test";
import assert from "node:assert/strict";
import {groupProjects,projectStage} from "../src/product/work/project-board.ts";
test("project lifecycle remains distinct from runtime execution",()=>{
 assert.equal(projectStage("running"),"unknown");
 assert.equal(projectStage("succeeded"),"unknown");
 assert.equal(projectStage("completed"),"completed");
 assert.equal(projectStage("archived"),"archived");
 assert.equal(projectStage("constructor"),"unknown");
});
test("groups actual project status without inferring work or progress",()=>{
 const p={id:"p",name:"Proyecto",status:"active",clientId:null,createdAt:"2026-12-17T00:00:00Z",updatedAt:"2026-12-17T00:00:00Z"};
 const g=groupProjects([p,{...p,id:"q",status:"paused"},{...p,id:"r",status:"[REDACTED]"}]);
 assert.deepEqual(g.active,[p]);assert.equal(g.paused.length,1);assert.equal(g.unknown.length,1);assert.equal(g.completed.length,0);
});
