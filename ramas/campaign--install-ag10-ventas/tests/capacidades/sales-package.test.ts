import { test } from "node:test";
import assert from "node:assert/strict";
import { createSalesCapabilityPackage, SALES_QUOTE_ID } from "../../apps/server/src/engine/capabilities/sales-package.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";

const snapshot={tenantId:"t1",catalogVersion:"c1"};
const input={requestRef:"q1",revision:"r1",snapshotDigest:digest(snapshot)};
const scope={tenantId:"t1",actorId:"a1",requestRef:"q1",revision:"r1",snapshot};
const ctx={tenantId:"t1",actorId:"a1",idempotencyKey:"claim1",signal:new AbortController().signal};
test("sales package stages only with matching pin and invokes bound SDK",async()=>{
 const p=createSalesCapabilityPackage({resolve:async()=>scope,current:async()=>true},{calculate:async s=>({status:"draft",snapshot:s})});
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 const pin={packageName:p.manifest.packageName,version:p.manifest.version,origin:p.manifest.origin,manifestDigest:digest(p.manifest)};
 assert.deepEqual(await installCapabilityPackages({registry,executors},[pin],[p]),[SALES_QUOTE_ID]);
 assert.equal((await registry.get(SALES_QUOTE_ID))?.requiresApproval,true);
 assert.deepEqual(await p.executors[SALES_QUOTE_ID]!(input,ctx),{outcome:"confirmed",output:{status:"draft",snapshot}});
});
test("sales rejects changed snapshot, actor, injected input and revoked authorization",async()=>{
 let calls=0;
 const make=(s:typeof scope,current:()=>Promise<boolean>)=>createSalesCapabilityPackage({resolve:async()=>s,current},{calculate:async()=>{calls++;return {status:"draft"};}}).executors[SALES_QUOTE_ID]!;
 await assert.rejects(make({...scope,revision:"r2"},async()=>true)(input,ctx));
 await assert.rejects(make({...scope,actorId:"other"},async()=>true)(input,ctx));
 await assert.rejects(make(scope,async()=>true)({...input,price:1},ctx));
 await assert.rejects(make(scope,async()=>false)(input,ctx));
 assert.equal(calls,0);
 let checks=0;
 await assert.rejects(make(scope,async()=>++checks===1)(input,ctx),/SALES_SCOPE_REVOKED/);
 assert.equal(calls,1);
});
