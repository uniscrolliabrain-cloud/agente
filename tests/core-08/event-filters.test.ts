import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { StoreSink, StoreQuery } from "../../apps/server/src/engine/events/sinks/store.ts";
import type { SystemEvent } from "../../apps/server/src/engine/events/types.ts";
test("replay aplica fuente y proyecto antes del límite", async () => {
 const db=await createStore();
 try {
  const sink=new StoreSink(db), query=new StoreQuery(db);
  for(const [id,source,project] of [["a","other","p"],["b","wanted","other"],["c","wanted","p"]]){
   await sink.write({id,tenantId:"A",owner:"alice",schemaVersion:"1.0",type:"task.created",emittedAt:new Date().toISOString(),source:{kind:"task",id:source},payload:{projectId:project}} as SystemEvent);
  }
  assert.deepEqual((await query.pageTenant("A",{sourceId:"wanted",projectId:"p"},1))?.map(e=>e.id),["c"]);
  assert.deepEqual((await query.recent("alice",{sinceId:"b"})).map(e=>e.id),["c"]);
 } finally {await db.close();}
});

// CONVERGENCE_SQL_BINDINGS_V1: fallback cannot mask a bad placeholder.
test("recent binds sinceId as a SQL parameter", async () => {
 let called = false;
 const db = { select: async (sql: string, params: unknown[]) => {
   called = true;
   assert.match(sql, /id > \$3/);
   assert.deepEqual(params, ["alice", "system-events", "b", 100]);
   return [{data:{id:"c"}}];
 }, list: async () => { throw Error("SQL fallback must not mask binding defects"); } };
 const rows = await new StoreQuery(db as unknown as ConstructorParameters<typeof StoreQuery>[0]).recent("alice", {sinceId:"b"});
 assert.equal(called,true);
 assert.deepEqual(rows.map(e=>e.id),["c"]);
});
