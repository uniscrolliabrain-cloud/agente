import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { TaskWorker } from "../apps/server/src/engine/worker.ts";
import { currentTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { AgentTask } from "../packages/domain/src/agent.ts";

test("un worker nuevo restaura tenant y actor persistidos al reclamar o recuperar", async () => {
  const dataDir = await mkdtemp(join(tmpdir(), "a03-worker-"));
  try {
    const original = await createStore({ dataDir });
    const receivedAt = "2026-01-01T00:00:00.000Z";
    try {
      for (const status of ["queued", "running"] as const) {
        const task: AgentTask = {
          id: status, tenantId: "empresa-b", assignedBy: "solicitante",
          title: status, prompt: status, kind: "agent", status,
          plan: [], evidence: [], input: {}, state: {},
          createdAt: receivedAt, updatedAt: receivedAt, attempts: 0,
          leaseId: status === "running" ? "lease-anterior" : null,
          leaseUntil: status === "running" ? receivedAt : null,
          artifactIds: [],
        };
        await original.put("empresa-b:propietario", "tasks", task);
      }
    } finally {
      await original.close();
    }

    const reopened = await createStore({ dataDir });
    try {
      const scoped = new TenantScopedStore(reopened, async () => currentTenantScope()?.tenantId ?? "empresa-a");
      const seen = new Map<string, ReturnType<typeof currentTenantScope>>();
      const worker = new TaskWorker(scoped, async (_owner, task) => {
        seen.set(task.id, currentTenantScope());
        return { status: "succeeded" };
      });
      await worker.tick();

      for (const id of ["queued", "running"]) {
        assert.deepEqual(seen.get(id), { tenantId: "empresa-b", actorId: "solicitante" });
        const task = await reopened.get<AgentTask>("empresa-b:propietario", "tasks", id);
        assert.equal(task?.status, "succeeded");
        assert.equal(task.tenantId, "empresa-b");
        assert.equal(task.assignedBy, "solicitante");
        assert.equal(await reopened.get("empresa-a:propietario", "tasks", id), null);
      }
    } finally {
      await reopened.close();
    }
  } finally {
    await rm(dataDir, { recursive: true, force: true });
  }
});


test("worker rejects physical tenant mismatch and separates identical task IDs",async()=>{
 const db=await createStore();
 try{
  const tdb=new TenantScopedStore(db,async()=>currentTenantScope()?.tenantId??"default");
  const date="2026-01-01T00:00:00.000Z";
  const task=(tenantId:string):AgentTask=>({id:"same",tenantId,assignedBy:"requester",assignedTo:"agent",title:"Work",prompt:"Work",kind:"agent",status:"queued",plan:[],evidence:[],input:{},state:{roleId:"agent"},createdAt:date,updatedAt:date,attempts:0,leaseId:null,leaseUntil:null,artifactIds:[]});
  await db.put("A:owner","tasks",task("A"));
  await db.put("B:owner","tasks",task("B"));
  await db.put("C:owner","tasks",task("D"));
  const seen:string[]=[];
  const worker=new TaskWorker(tdb,async(_owner,t,ctx)=>{
    await ctx.guardEffect!();seen.push(t.tenantId);
    return {status:"succeeded"};
  },{requireDurableScope:true,tenantActive:async()=>true,assigneeActive:async()=>true});
  await worker.tick();
  assert.deepEqual(seen.sort(),["A","B"]);
  assert.equal((await db.get<AgentTask>("C:owner","tasks","same"))?.status,"queued");
 }finally{await db.close();}
});
test("fresh effect guard rejects revoked principal without waiting for TTL",async()=>{
 const db=await createStore();
 try{
  const tdb=new TenantScopedStore(db,async()=>currentTenantScope()?.tenantId??"default");
  const date="2026-01-01T00:00:00.000Z";
  const task:AgentTask={id:"revoked",tenantId:"A",assignedBy:"requester",assignedTo:"agent",title:"Work",prompt:"Work",kind:"agent",status:"queued",plan:[],evidence:[],input:{},state:{roleId:"agent"},createdAt:date,updatedAt:date,attempts:0,leaseId:null,leaseUntil:null,artifactIds:[]};
  await db.put("A:owner","tasks",task);
  let allowed=true,effects=0;
  const worker=new TaskWorker(tdb,async(_owner,_task,ctx)=>{
    await ctx.guardEffect!();allowed=false;
    await ctx.guardEffect!();effects++;
    return {status:"succeeded"};
  },{requireDurableScope:true,tenantActive:async()=>true,assigneeActive:async()=>allowed});
  await worker.tick();
  assert.equal(effects,0);
  assert.notEqual((await db.get<AgentTask>("A:owner","tasks","revoked"))?.status,"succeeded");
 }finally{await db.close();}
});
