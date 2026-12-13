import { test } from "node:test";
import assert from "node:assert/strict";
import { createRedesCapabilityPackage, type RedesHealthScope } from "../../apps/server/src/engine/capabilities/redes-package.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";

const ctx={tenantId:"a",actorId:"actor-a",idempotencyKey:"key-a",signal:new AbortController().signal};
const account={accountBindingId:"a1",brandRef:"brand-a",provider:"fake",remoteAccountId:"remote-a",state:"connected",revision:1,lastVerifiedAt:"2026-12-13T00:00:00Z"};
const scope=(patch:Partial<RedesHealthScope>={}):RedesHealthScope=>({tenantId:"a",actorId:"actor-a",revision:"1",readLocalHealth:()=>[account],...patch});
const make=(s=scope(),current=async()=>true)=>createRedesCapabilityPackage({resolve:async()=>s,current});
test("AG9 registers only local health through pinned package loader",async()=>{
 const pkg=make(),registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 const pin={packageName:pkg.manifest.packageName,version:pkg.manifest.version,origin:pkg.manifest.origin,manifestDigest:digest(pkg.manifest)};
 await assert.rejects(installCapabilityPackages({registry,executors},[{...pin,manifestDigest:"0".repeat(64)}],[pkg]),/DIGEST/);
 assert.equal(executors.size,0);
 assert.deepEqual(await installCapabilityPackages({registry,executors},[pin],[pkg]),["social.account.health"]);
 assert.equal(await registry.get("social.publication.execute"),undefined);
 assert.deepEqual(await pkg.executors["social.account.health"]!({},ctx),{outcome:"confirmed",output:[account]});
});
test("AG9 denies forged input, wrong tenant, revocation and secret-bearing output",async()=>{
 const run=(s:RedesHealthScope,raw:unknown={},current=async()=>true)=>make(s,current).executors["social.account.health"]!(raw,ctx);
 await assert.rejects(run(scope(),{tenantId:"b"}));
 await assert.rejects(run(scope({tenantId:"b"})),/SCOPE_MISMATCH/);
 await assert.rejects(run(scope({actorId:"b"})),/SCOPE_MISMATCH/);
 await assert.rejects(run(scope(),{},async()=>false),/DENIED/);
 let n=0; await assert.rejects(run(scope(),{},async()=>++n===1),/REVOKED/);
 await assert.rejects(run(scope({readLocalHealth:()=>[{...account,credentialRef:"secret"}]})));
 const controller=new AbortController();controller.abort();
 await assert.rejects(make().executors["social.account.health"]!({}, {...ctx,signal:controller.signal}));
});
