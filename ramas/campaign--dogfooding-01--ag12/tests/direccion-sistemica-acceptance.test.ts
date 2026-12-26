import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { createStore } from "../apps/server/src/db.ts";
import { createApp } from "../apps/server/src/app.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

// Acceptance fixture identifiers only: no membership, authorization or
// evidence is fabricated. MT02 binds these to real server producers.
export const acceptanceFixture = {
  actorId: "synthetic-owner",
  companies: ["synthetic-company-a", "synthetic-company-b"],
  threadId: "same-thread",
  resourceId: "same-customer-method",
  initialRevision: "r1",
  correctedRevision: "r2",
  exercise: "Relaciones / Clientes",
  workspace: "Proyectos",
} as const;

test("Dirección sistémica: fixture requires distinct companies and identical logical resource IDs", () => {
  const [a,b] = acceptanceFixture.companies;
  assert.notEqual(String(a), String(b));
  const targets = [a,b].map(tenantId => ({
    tenantId, actorId: acceptanceFixture.actorId,
    threadId: acceptanceFixture.threadId, resourceId: acceptanceFixture.resourceId,
  }));
  assert.equal(targets[0].actorId, targets[1].actorId);
  assert.equal(targets[0].threadId, targets[1].threadId);
  assert.equal(targets[0].resourceId, targets[1].resourceId);
});

test.todo("real authenticated Cuaderno revision r1 -> LAIA receipt with resolved source");
test.todo("navigate during stream: original turn remains fixed; next turn uses workspace in same authorized thread");
test.todo("human correction confirms exact revision r2; subsequent consultation never recovers revoked r1");
test.todo("inspect compiled operation using kernel and runtime preparation: zero tasks/reviews/claims/effect receipts/connectors");
test.todo("manual workspace result has authenticated author, revision and manual provenance");
test.todo("second company same actor/thread/resource IDs: no foreign context, cache or sources");
test.todo("mutating caller input after runtime.chat invocation cannot change the admitted turn");

test("Dirección sistémica: composed notebook reader isolates matching IDs in two real fixture companies", {timeout: 90000}, async t => {
  const directory = await mkdtemp(join(tmpdir(), "direccion-sistemica-"));
  const old = {...process.env};
  t.after(async () => {
    for (const key of Object.keys(process.env)) delete process.env[key];
    Object.assign(process.env, old);
    await rm(directory, {recursive:true, force:true});
  });
  for (const key of Object.keys(process.env))
    if (!["PATH","HOME","TMPDIR","TMP","TEMP","SYSTEMROOT","WINDIR","LANG","LC_ALL","TZ"].includes(key)) delete process.env[key];
  const [a,b] = acceptanceFixture.companies;
  Object.assign(process.env, {
    WORKSPACE_MODE:"sample", ALLOW_NETWORK:"0", TASK_WORKER_ENABLED:"false",
    COGNITION_V2_TENANTS:[a,b].join(","), OBSERVER_LLM_ENABLED:"false",
    AGENTE_OTEL_ENABLED:"false", AGENTE_SENTRY_ENABLED:"false",
  });
  let providerCalls=0, networkCalls=0;
  t.mock.method(globalThis,"fetch",async()=>{networkCalls++;throw Error("FIXTURE_NETWORK_DENIED");});
  const db=await createStore({dataDir:join(directory,"db")});
  let server:Awaited<ReturnType<typeof createApp>>|undefined;
  try {
    const config=testConfig({dataDir:directory});
    const owner=await new UserService(db).create({
      email:"direction-owner@example.test",password:randomBytes(24).toString("base64url"),
      name:"Synthetic owner",role:"admin",authProviderId:"synthetic-oauth:direction",
    });
    const tenants=new TenantService(db,config);
    await tenants.setMembership(owner.id,a);
    await tenants.addMembership(owner.id,a,"owner");
    await tenants.addMembership(owner.id,b,"owner");
    const id="relaciones-01", blockId="same-block";
    // Seed canonical editorial records, not a confirmed method or grant.
    for(const tenantId of [a,b]) await db.put(tenantId+":"+tenantId,"company-notebook-pages",{
      id,tenantId,version:1,blocks:[{id:blockId,kind:"text",text:"Fixture "+tenantId}],
      updatedAt:new Date().toISOString(),updatedBy:owner.id,
    });
    server=await createApp(db,config,{cognitionProvider:{
      stream:async()=>{providerCalls++;throw Error("UNEXPECTED_PROVIDER_DISPATCH");},
    }});
    const runtime=server.agent.cognitionV2;assert.ok(runtime);
    const reader=runtime.notebookReader;assert.ok(reader);
    const ia=await runtime.identity(a,owner.id,owner.id,"chat");
    const ib=await runtime.identity(b,owner.id,owner.id,"chat");
    const scope=<T>(tenantId:string,fn:()=>T)=>runInTenantScope({tenantId,actorId:owner.id},fn);
    const [pageA,pageB]=await Promise.all([
      scope(a,()=>reader.readCurrent(ia,id)),
      scope(b,()=>reader.readCurrent(ib,id)),
    ]);
    assert.equal(pageA?.blocks[0]?.text,"Fixture "+a);
    assert.equal(pageB?.blocks[0]?.text,"Fixture "+b);
    assert.equal(await scope(a,()=>reader.readCurrent(ib,id)),null);
    assert.equal(await scope(b,()=>reader.readCurrent(ia,id)),null);
    assert.equal(await reader.readCurrent(ia,id),null);
    assert.equal(providerCalls,0);
    assert.equal(networkCalls,0);
  } finally {try {await server?.agent.stop();} finally {await db.close();}}
});
