import assert from "node:assert/strict";
import { test } from "node:test";
import { ActionService, type ActionsStore, type ActionDispatchIntent } from "../../apps/server/src/actions.ts";
import { currentTenantScope } from "../../apps/server/src/tenant-scope.ts";

test("R16: reconcile uses physical tenant, not primary membership", async () => {
  const owner = "shared";
  const old = "2001-01-01T00:00:00Z";
  const future = "2099-01-01T00:00:00Z";
  const records = new Map<string, Record<string, unknown>>();
  const rows: {tenantId: string; owner: string; value: ActionDispatchIntent}[] = [];
  for (const [tenant, id, declared, lease] of [
    ["A", "same", "A", future], ["B", "same", "B", old], ["B", "bad", "A", old],
  ]) {
    const intent: ActionDispatchIntent = {id, actionId: id, tenantId: declared, status: "pending", hash: "h", attemptId: tenant+id, workerId:"worker", decidedAt:old, leaseExpiresAt:lease};
    rows.push({tenantId:tenant, owner, value:intent});
    records.set(tenant+"/actions/"+id,{id,tenantId:tenant,status:"executing",hash:"h"});
    records.set(tenant+"/action-dispatch/"+id,{...intent});
  }
  const key = (kind:string,id:string) => (currentTenantScope()?.tenantId ?? "A")+"/"+kind+"/"+id;
  const store = {
    scanByStatus: async () => rows.map(({owner,value})=>({owner,value})),
    scanByStatusWithTenant: async () => rows,
    transaction: async (fn:()=>Promise<unknown>)=>fn(),
    get: async (_o:string,k:string,id:string)=>records.get(key(k,id))??null,
    compareAndSwap: async (_o:string,k:string,id:string,expected:Record<string,unknown>,patch:Record<string,unknown>)=>{
      const row=records.get(key(k,id));
      if(!row||Object.entries(expected).some(([p,v])=>row[p]!==v))return null;
      const updated={...row,...patch}; records.set(key(k,id),updated); return updated;
    },
  } as unknown as ActionsStore;
  let calls=0;
  const service=new ActionService(store,{connected:async()=>true,execute:async()=>{calls++;return "unexpected";}});
  assert.equal(await service.reconcileDispatchIntents(),1);
  assert.equal(records.get("A/actions/same")?.status,"executing");
  assert.equal(records.get("B/actions/same")?.status,"outcome_unknown");
  assert.equal(records.get("B/action-dispatch/same")?.status,"reconciled");
  assert.equal(records.get("B/actions/bad")?.status,"executing");
  assert.equal(records.get("B/action-dispatch/bad")?.status,"pending");
  assert.equal(await service.reconcileDispatchIntents(),0);
  assert.equal(calls,0);
  assert.equal(currentTenantScope(),undefined);
});
