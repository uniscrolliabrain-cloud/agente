import {test} from "node:test";
import assert from "node:assert/strict";
import {adaptCodeRepositoryView} from "./code-workspace-adapter.ts";
const base={tenantId:"t",workspaceId:"code",viewId:"repos",coverage:"partial",items:[{repositoryId:"1",repository:"org/repo",state:"unknown",token:"secret"}]};
test("W01.03 only allowlisted repository fields reach the view",()=>{
 const v=adaptCodeRepositoryView(base);assert.ok(v);assert.equal(v.coverage?.state,"partial");assert.equal(v.freshness.stale,true);assert.deepEqual(v.permissions.canAct,[]);assert.equal(JSON.stringify(v).includes("secret"),false);
});
test("W01.03 unknown provider states are not mapped to success",()=>{
 assert.equal(adaptCodeRepositoryView({...base,items:[{...base.items[0],state:"not_completed"}]}),null);
});
test("W01.03 contradictory complete totals are rejected",()=>{
 assert.equal(adaptCodeRepositoryView({...base,coverage:"complete",total:2}),null);
});
