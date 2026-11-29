import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/server/src/db.ts";
import { DurableEventSink, DurableProjector, installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { SystemEvent } from "../apps/server/src/engine/events/types.ts";

function event(id: string, tenantId = "A"): SystemEvent {
  return { id, tenantId, owner: "alice", type: "system.maintenance", schemaVersion: "1.0",
    emittedAt: "2026-11-29T00:00:00Z", source: { kind: "system", id: "fixture" }, payload: {} };
}

test("projection gap and corrupt cursor cannot skip durable events", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const sink = new DurableEventSink(db, db, new Set(["A"]));
    await sink.write(event("first")); await sink.write(event("second"));
    const runner = new DurableProjector(db, "gap");
    const lease = (await runner.acquire("A"))!;
    await db.rawQuery("DELETE FROM cognition_v2_events WHERE tenant='A' AND sequence=1");
    await assert.rejects(runner.batch(lease, async () => assert.fail("gap dispatched")), /PROJECTION_JOURNAL_GAP/);
    await db.rawQuery("UPDATE cognition_v2_cursors SET sequence=99 WHERE tenant='A' AND consumer='gap'");
    await assert.rejects(runner.batch(lease, async () => assert.fail("corrupt cursor")), /PROJECTION_CURSOR_AHEAD/);
    await db.rawQuery("UPDATE cognition_v2_cursors SET sequence=2 WHERE tenant='A' AND consumer='gap'");
    await assert.rejects(runner.batch(lease, async () => assert.fail("missing receipt")), /PROJECTION_CURSOR_RECEIPT_INVALID/);
    assert.equal((await db.rawQuery("SELECT event_id FROM cognition_v2_inbox WHERE tenant='A' AND consumer='gap'")).length, 0);
  } finally { await db.close(); }
});

test("replay validates committed digest; event tenant and consumer leases cannot cross scope", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const sink = new DurableEventSink(db, db, new Set(["A"])); await sink.write(event("one"));
    const runner = new DurableProjector(db, "binding");
    const lease = (await runner.acquire("A"))!;
    await assert.rejects(new DurableProjector(db, "other").batch(lease, async () => assert.fail()), /STALE_FENCE/);
    await assert.rejects(runInTenantScope({ tenantId: "B", actorId: "bob" }, () =>
      runner.batch(lease, async () => assert.fail())), /PROJECTION_TENANT_MISMATCH/);
    let calls = 0;
    assert.equal(await runner.batch(lease, async e => { calls++; e.payload = { changed: true }; }), 1);
    await db.rawQuery("UPDATE cognition_v2_cursors SET sequence=0 WHERE tenant='A' AND consumer='binding'");
    assert.equal(await runner.batch(lease, async () => { calls++; }), 1);
    assert.equal(calls, 1);
    await db.rawQuery("UPDATE cognition_v2_cursors SET sequence=0 WHERE tenant='A' AND consumer='binding'");
    await db.rawQuery("UPDATE cognition_v2_inbox SET digest='tampered' WHERE tenant='A' AND consumer='binding'");
    await assert.rejects(runner.batch(lease, async () => assert.fail()), /PROJECTION_INBOX_DIGEST_INVALID/);
    await db.rawQuery("UPDATE cognition_v2_events SET event=$1::jsonb WHERE tenant='A' AND sequence=1", [JSON.stringify(event("one", "B"))]);
    await assert.rejects(runner.batch(lease, async () => assert.fail()), /PROJECTION_JOURNAL_BINDING_INVALID/);
  } finally { await db.close(); }
});

test("lease expiry during projection rolls back local effects and allows a fresh worker", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const sink = new DurableEventSink(db, db, new Set(["A"])); await sink.write(event("one"));
    let now = Date.now();
    const runner = new DurableProjector(db, "expiry", () => now);
    const lease = (await runner.acquire("A", "first", 1000))!;
    await assert.rejects(runner.batch(lease, async () => {
      await db.put("A", "projection-test", { id: "effect" });
      now += 1001;
    }), /STALE_FENCE/);
    assert.equal(await db.get("A", "projection-test", "effect"), null);
    assert.equal((await db.rawQuery("SELECT event_id FROM cognition_v2_inbox WHERE tenant='A' AND consumer='expiry'")).length, 0);
    const successor = (await runner.acquire("A", "second", 10000))!;
    await runner.release(lease);
    assert.equal(await runner.batch(successor, async () => { await db.put("A", "projection-test", { id: "effect" }); }), 1);
    assert.ok(await db.get("A", "projection-test", "effect"));
  } finally { await db.close(); }
});

test("dead letter remains a durable blocker; retries do not skip later events or other tenants", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const sink = new DurableEventSink(db, db, new Set(["A", "B"]));
    await sink.write(event("poison")); await sink.write(event("next")); await sink.write(event("healthy", "B"));
    let now = Date.now();
    const runner = new DurableProjector(db, "retry", () => now);
    const lease = (await runner.acquire("A", "worker-a", 60000))!;
    let calls = 0;
    for (let attempt = 0; attempt < 5; attempt++) {
      assert.equal(await runner.batch(lease, async e => {
        assert.equal(e.id, "poison"); calls++; throw Error("synthetic projection failure");
      }), 0);
      now += 1001;
    }
    const [failed] = await db.rawQuery<{ attempts: number; status: string; digest: string }>(
      "SELECT attempts,status,digest FROM cognition_v2_inbox WHERE tenant='A' AND consumer='retry' AND event_id='poison'");
    assert.equal(Number(failed.attempts), 5); assert.equal(failed.status, "dead_letter"); assert.match(failed.digest, /^[a-f0-9]{64}$/);
    assert.equal(await runner.batch(lease, async () => assert.fail("dead letter skipped")), 0);
    assert.equal(calls, 5);
    await runner.release(lease);
    const resumed = (await runner.acquire("A", "worker-a-restarted", 60000))!;
    assert.equal(await runner.batch(resumed, async () => assert.fail("restart skipped dead letter")), 0);
    const healthy = (await runner.acquire("B", "worker-b"))!;
    assert.equal(await runner.batch(healthy, async e => assert.equal(e.id, "healthy")), 1);
  } finally { await db.close(); }
});
