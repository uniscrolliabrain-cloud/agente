import test from "node:test";
import assert from "node:assert/strict";
import {composeView,canDispatch} from "../src/product/composition/model.ts";
import type {ViewEnvelope} from "../../../packages/domain/src/view-envelope.ts";
const at="2026-12-17T00:00:00Z";
const view:ViewEnvelope={id:"w:v",tenantId:"t",workspaceId:"w",generatedAt:at,source:{provider:"workspace",workspaceId:"w"},provenance:[{source:"records"}],freshness:{generatedAt:at,sourceAsOf:at,stale:false},permissions:{canView:true,canAct:["open"]},spec:{kind:"queue",title:"Trabajos",items:[{id:"a",title:"A",status:"pending",actions:[{id:"open",label:"Abrir",kind:"default"}]},{id:"b",title:"B",status:"pending",actions:[]}]}};
test("view composition does not cross tenant or bypass permission",()=>{
 assert.equal(composeView(view,"other",true),null);
 assert.equal(composeView({...view,permissions:{canView:false,canAct:[]}},"t",true),null);
 assert.equal(composeView(view,"t",false)?.spec.kind,"queue");
});
test("actions require exact item, declared action, freshness and handler",()=>{
 assert.equal(canDispatch(view,"t","a","open",true),true);
 assert.equal(canDispatch(view,"t","b","open",true),false);
 assert.equal(canDispatch(view,"t","a","open",false),false);
 assert.equal(canDispatch({...view,freshness:{...view.freshness,stale:true}},"t","a","open",true),false);
 assert.equal(canDispatch(view,"other","a","open",true),false);
});
test("readonly composition removes declared actions",()=>{
 const spec=composeView(view,"t",false)?.spec;
 assert.equal(spec?.kind==="queue"?spec.items[0]?.actions.length:-1,0);
});
