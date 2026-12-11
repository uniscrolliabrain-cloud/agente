import assert from "node:assert/strict";
import { test } from "node:test";
import { ActionService } from "../../apps/server/src/actions.ts";
import { createStore } from "../../apps/server/src/db.ts";
import type { ActionsStore } from "../../apps/server/src/actions.ts";

function memoryStore() {
  const rows = new Map<string, unknown>();
  const key = (o: string, k: string, i: string) => JSON.stringify([o,k,i]);
  return {
    async get<T>(o: string, k: string, i: string) { return (rows.get(key(o,k,i)) ?? null) as T | null; },
    async put<T extends {id:string}>(o:string,k:string,v:T) { rows.set(key(o,k,v.id), JSON.parse(JSON.stringify(v))); return v; },
    async insertIfAbsent<T extends {id:string}>(o:string,k:string,v:T) { const id=key(o,k,v.id); if(rows.has(id)) return null; rows.set(id,JSON.parse(JSON.stringify(v))); return v; },
    async compareAndSwap<T>(o:string,k:string,i:string,expected:Record<string,unknown>,patch:Record<string,unknown>) { const id=key(o,k,i); const row=rows.get(id) as Record<string,unknown>|undefined; if(!row||!Object.entries(expected).every(([f,v])=>row[f]===v))return null; const next={...row,...patch}; rows.set(id,JSON.parse(JSON.stringify(next))); return next as T; },
    async list<T>(o:string,k:string) {return [...rows].filter(([i])=>{const [owner,kind]=JSON.parse(i);return o===owner&&k===kind;}).map(([,v])=>v as T);},
    async close() {}
  } as unknown as ActionsStore & {close():Promise<void>;list<T>(o:string,k:string):Promise<T[]>};
}

const email = (subject = "Visit") => ({
  kind: "email.send" as const,
  data: { to: ["sam@example.com"], subject, body: "See attached.", cc: [], bcc: [], attachmentIds: [] },
});

for (const [mode, open] of [["memory", async () => memoryStore()], ["PGlite", () => createStore()]] as const) {
test(`${mode}: proposal replay binds the original request, not the current edited revision`, async () => {
  const db = await open();
  try {
    let calls = 0;
    const svc = new ActionService(db, { connected: async () => true, execute: async () => { calls++; return "sent"; } });
    const first = await svc.propose("a", email(), "stable-key", "task-a");
    const reordered = { data: { ...email().data }, kind: "email.send" };
    assert.equal((await svc.propose("a", reordered, "stable-key", "task-a")).id, first.id);
    await assert.rejects(svc.propose("a", email("Different"), "stable-key", "task-a"), /idempotency/i);
    await assert.rejects(svc.propose("a", email(), "stable-key", "task-b"), /idempotency/i);
    const edited = await svc.edit("a", first.id, email("Edited").data, first.hash);
    assert.equal((await svc.propose("a", email(), "stable-key", "task-a")).hash, edited.hash);
    await assert.rejects(svc.propose("a", email("Edited"), "stable-key", "task-a"), /idempotency/i);
    const other = await svc.propose("b", email("Different"), "stable-key", "task-a");
    assert.equal(other.data.subject, "Different");
    assert.equal(calls, 0);
  } finally { await db.close(); }
});

test(`${mode}: concurrent conflicting proposal keys cannot return the other request's review`, async () => {
  const db = await open();
  try {
    const svc = new ActionService(db, { connected: async () => true, execute: async () => { assert.fail("no dispatch"); } });
    const results = await Promise.allSettled([
      svc.propose("a", email("First"), "race-key"),
      svc.propose("a", email("Second"), "race-key"),
    ]);
    assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
    const rejected = results.find(r => r.status === "rejected");
    assert.ok(rejected?.status === "rejected");
    assert.match(String(rejected.reason), /idempotency/i);
    assert.equal((await db.list("a", "actions")).length, 1);
  } finally { await db.close(); }
});

}
