import {test} from "node:test";
import assert from "node:assert/strict";
import {activityForPersona} from "../../apps/server/src/engine/agents/personas/activity.ts";
import {personasRoutes} from "../../apps/server/src/engine/agents/personas/routes.ts";
import {Hono} from "hono";
test("untagged tasks are not persona activity",async()=>{
 const db={list:async()=>[{id:"human",title:"Human task",status:"succeeded",updatedAt:"2026-12-08"}]};
 assert.deepEqual(await activityForPersona(db as never,"A:alice","pedro"),[]);
});
test("persona routes use authenticated tenant and reject absent scope",async()=>{
 const seen:string[]=[];
 const registry={list:(tenant:string)=>{seen.push(tenant);return [];}};
 const app=new Hono<{Variables:{owner:string;ctx?:{tenantId:string}}}>();
 app.use("*",async(c,next)=>{c.set("owner","alice");if(c.req.header("x-test-scope"))c.set("ctx",{tenantId:"B"});await next();});
 app.route("/",personasRoutes({registry:registry as never,db:{} as never,tenantService:{tenantIdFor:async()=>"A"} as never}));
 assert.equal((await app.request("/",{headers:{"x-test-scope":"yes"}})).status,200);
 assert.equal((await app.request("/")).status,403);
 assert.deepEqual(seen,["B"]);
});
