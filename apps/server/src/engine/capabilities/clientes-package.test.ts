import {test} from "node:test";
import assert from "node:assert/strict";
import {createClientesCapabilityPackage, CLIENTES_CASE_READ, type ClientesReadPort} from "./clientes-package.ts";
import {validateCapabilityPackage} from "../../../../../packages/domain/src/capability-package.ts";

function fixture(options:{tenant?:string;resultTenant?:string;revoked?:boolean}={}) {
  let reads=0, checks=0;
  const controller=new AbortController();
  const ctx={tenantId:"tenant-a",actorId:"actor-a",idempotencyKey:"claim-a",signal:controller.signal};
  const port:ClientesReadPort={async resolve(){return {
    tenantId:options.tenant??ctx.tenantId,actorId:ctx.actorId,
    async current(){checks++;return !(options.revoked && checks>1);},
    async readCase(id,signal){reads++;assert.equal(signal,ctx.signal);
      return {id,tenantId:options.resultTenant??ctx.tenantId,state:"open"};},
  };}};
  const pkg=createClientesCapabilityPackage(port);
  return {pkg,ctx,controller,reads:()=>reads,run:(input:unknown)=>pkg.executors[CLIENTES_CASE_READ]!(input,ctx)};
}
test("clientes package contract and scoped case read",async()=>{
  const f=fixture();
  assert.equal(validateCapabilityPackage(f.pkg).capabilities[0]?.id,CLIENTES_CASE_READ);
  assert.deepEqual(await f.run({caseId:"case-a"}),{outcome:"confirmed",output:{id:"case-a",tenantId:"tenant-a",state:"open"}});
});
test("rejects caller tenant injection and cross-tenant binding before I/O",async()=>{
  const f=fixture({tenant:"tenant-b"});
  await assert.rejects(f.run({caseId:"case-a",tenantId:"tenant-b"}));
  await assert.rejects(f.run({caseId:"case-a"}),/CLIENTES_ACCESS_DENIED/);
  assert.equal(f.reads(),0);
});
test("rejects cross-tenant result and revoked access",async()=>{
  await assert.rejects(fixture({resultTenant:"tenant-b"}).run({caseId:"case-a"}),/CLIENTES_RESULT_SCOPE_MISMATCH/);
  await assert.rejects(fixture({revoked:true}).run({caseId:"case-a"}),/CLIENTES_RESULT_SCOPE_MISMATCH/);
});
test("aborted execution does not read",async()=>{
  const f=fixture();f.controller.abort();
  await assert.rejects(f.run({caseId:"case-a"}));
  assert.equal(f.reads(),0);
});
