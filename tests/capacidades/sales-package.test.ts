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

test("shared bootstrap installs the real packed SDK with measured pin",async()=>{
 const {calculate}=await import("@agntia-ventas/sales");
 const {createConfiguredSalesHost,measureSalesArtifact}=await import("../../apps/server/src/engine/capabilities/sales-bootstrap.ts");
 const {buildCapabilityInstallations}=await import("../../apps/server/src/capability-installations.ts");
 const snapshot={tenantId:"t1",catalogVersion:"c1",now:"2026-12-13T12:00:00Z",
 priceBook:{id:"pb1",tenantId:"t1",version:"p1",currency:"EUR",entries:[{productRef:"p",unitPrice:{amount:"100.00",currency:"EUR"},effectiveFrom:"2026-12-01T00:00:00Z"}]},
 products:[{id:"p",tenantId:"t1",catalogVersion:"c1",validUntil:"2027-01-01T00:00:00Z",stockAt:"2026-12-13T00:00:00Z"}],
 lines:[{productRef:"p",quantity:"2"}],taxRules:[{productRef:"p",rateBasisPoints:2100,sourceRef:"tax1"}],policy:{rounding:"HALF_UP",exponent:2,policyVersion:"v1"}};
 const configured=JSON.stringify([{tenantId:"t1",actorId:"a1",requestRef:"q1",revision:"r1",expiresAt:"2099-01-01T00:00:00Z",snapshot}]);
 let clock=Date.parse(snapshot.now);
 const timeBound=createConfiguredSalesHost(configured,()=>clock);
 const reviewed=await timeBound.resolve(ctx,"q1");
 clock=Date.parse(snapshot.products[0]!.validUntil);
 assert.equal(await timeBound.current(ctx,reviewed),false);
 await assert.rejects(timeBound.resolve(ctx,"q1"),/SALES_SNAPSHOT_UNAVAILABLE/);
 const host=createConfiguredSalesHost(configured);
 const p=createSalesCapabilityPackage(host,{calculate});
 const pin={packageName:p.manifest.packageName,version:p.manifest.version,origin:p.manifest.origin,manifestDigest:digest(p.manifest),artifactDigest:measureSalesArtifact()};
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 const previous=process.env.SALES_QUOTE_SNAPSHOTS;
 try{
  process.env.SALES_QUOTE_SNAPSHOTS=configured;
  const [installation]=buildCapabilityInstallations(JSON.stringify([pin]));
  assert.deepEqual(await installation!.install({registry,executors}),[SALES_QUOTE_ID]);
  assert.ok(executors.has(SALES_QUOTE_ID));
  assert.equal(pin.artifactDigest,"506700ef03e9e72e39aace64a4ffd56169e583ed4296adac1b362318f52713e6");
  const execution={tenantId:"t1",owner:"a1",actorId:"a1",roleId:"sales",role:"agent" as const,requestId:"req-sales",taskId:"task-sales"};
  const result=await executors.get(SALES_QUOTE_ID)!.run(execution,SALES_QUOTE_ID,{kind:SALES_QUOTE_ID,data:{requestRef:"q1",revision:"r1",snapshotDigest:digest(snapshot)}},undefined,ctx.signal);
  assert.deepEqual(result,{outcome:"confirmed",value:await calculate(snapshot)});
  assert.equal((await calculate(snapshot)).totals.total.amount,"242.00");
  console.log("AG10_PIN",JSON.stringify(pin));
 }finally{if(previous===undefined)delete process.env.SALES_QUOTE_SNAPSHOTS;else process.env.SALES_QUOTE_SNAPSHOTS=previous;}
});
