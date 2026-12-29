// SLOW_AL_KERNEL_V1: lo que Slow propone llega solo a la puerta del kernel; si algo falla se reintenta, y sin rol configurado espera.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { SlowCognitionQueue } from "../../apps/server/src/engine/cognition/v2/slow.ts";

const identity = { tenantId: "a", actorId: "ana", owner: "ana", purpose: "chat", policyRevision: "p1" };
const origin = { threadId: "h", runId: "r", inputEventId: "e" };

async function cola() {
  const db = await createStore();
  await installCognitionV2(db);
  let now = Date.parse("2026-12-29T10:00:00Z");
  const slow = new SlowCognitionQueue(db, {} as never, {} as never, {} as never, undefined, () => now);
  const pon = (id: string, extra: { proposals?: unknown[]; state?: string; origin?: object | null; tenant?: string } = {}) => db.rawQuery(
    "INSERT INTO cognition_v2_slow_jobs(tenant,id,actor,data,state,next_at,output) VALUES($1,$2,'ana',$3::jsonb,$4,$5,$6::jsonb)",
    [extra.tenant ?? "a", id, JSON.stringify({ identity, prompt: "x", evidence: [{ tenantId: "a", kind: "memory", id: "m", revision: 1 }], ...(extra.origin === null ? {} : { origin }) }),
      extra.state ?? "completed", new Date(now).toISOString(), JSON.stringify({ proposals: extra.proposals ?? [{}] })]);
  const estado = async (id: string) => (await db.rawQuery<{ s: string | null; n: number }>("SELECT proposals_state AS s,proposals_attempts AS n FROM cognition_v2_slow_jobs WHERE id=$1", [id]))[0]!;
  return { db, slow, pon, estado, pasa: (ms: number) => { now += ms; } };
}

test("solo va lo terminado y con borradores, una vez y de su empresa", async () => {
  const { db, slow, pon, estado } = await cola();
  try {
    const idas: string[] = [];
    assert.equal(await slow.deliverProposals("a"), false, "sin puerta no hace nada");
    slow.submitDrafts = async (who, from, id) => { assert.deepEqual([who.actorId, from], ["ana", origin]); idas.push(id); return []; };
    await pon("bueno"); await pon("sin-borradores", { proposals: [] }); await pon("a-medias", { state: "running" });
    await pon("sin-origen", { origin: null }); await pon("de-otra", { tenant: "b" });
    for (let i = 0; i < 4; i++) await slow.deliverProposals("a");
    assert.deepEqual(idas, ["bueno"]);
    assert.equal((await estado("bueno")).s, "sent");
    // Guardado en otra empresa con identidad de esta: no pasa.
    assert.equal(await slow.deliverProposals("b"), false);
    assert.deepEqual(idas, ["bueno"]);
  } finally { await db.close(); }
});

test("un fallo se reintenta más tarde y no tapa a los demás; al final consta como fallido", async () => {
  const { db, slow, pon, estado, pasa } = await cola();
  try {
    let roto = true; const idas: string[] = [];
    slow.submitDrafts = async (_who, _from, id) => { idas.push(id); if (id === "a1" && roto) throw Error("SLOW_DRAFTS_NOT_AVAILABLE"); return []; };
    await pon("a1"); await pon("a2");
    assert.equal(await slow.deliverProposals("a"), false);
    assert.equal(await slow.deliverProposals("a"), true);
    assert.deepEqual(idas, ["a1", "a2"]);
    assert.equal(await slow.deliverProposals("a"), false, "espera antes de repetir"); assert.equal(idas.length, 2);
    roto = false; pasa(5000);
    assert.equal(await slow.deliverProposals("a"), true); assert.equal((await estado("a1")).s, "sent");
    await pon("a3"); slow.submitDrafts = async () => { throw Error("EVIDENCE_REVOKED"); };
    for (let i = 0; i < 12; i++) { await slow.deliverProposals("a"); pasa(3_700_000); }
    assert.deepEqual({ ...await estado("a3") }, { s: "failed", n: 12 });
  } finally { await db.close(); }
});

test("sin rol configurado espera sin gastar intentos, y sale cuando lo hay", async () => {
  const { db, slow, pon, estado, pasa } = await cola();
  try {
    let rol = false; slow.submitDrafts = async () => rol ? [] : null;
    await pon("w");
    for (let i = 0; i < 20; i++) { assert.equal(await slow.deliverProposals("a"), false); pasa(3_700_000); }
    assert.deepEqual({ ...await estado("w") }, { s: null, n: 0 });
    rol = true; assert.equal(await slow.deliverProposals("a"), true);
  } finally { await db.close(); }
});
