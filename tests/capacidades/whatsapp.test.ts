// C1: HTTP real, ledger persistente; sólo se simula el transporte de Evolution.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes } from "node:crypto";
import { arrancar, EMPRESAS } from "./harness.ts";
import { provisionWhatsAppConnection } from "../../apps/server/src/engine/whatsapp-outbound.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";

test("whatsapp.borrador-aprobacion-envio + whatsapp.reconciliar: revisión, efecto único y resultado incierto", { timeout: 120000 }, async (t) => {
  const old = process.env.WHATSAPP_OUTBOUND_ENABLED;
  process.env.WHATSAPP_OUTBOUND_ENABLED = "true";
  t.after(() => { if (old === undefined) delete process.env.WHATSAPP_OUTBOUND_ENABLED;
    else process.env.WHATSAPP_OUTBOUND_ENABLED = old; });
  const encryptionKey = randomBytes(32).toString("base64");
  // Sample deshabilita deliberadamente el envío. Live aquí sólo usa un
  // proveedor ficticio y PGlite; el transporte nunca sale a la red.
  const calls: { number: string; text: string }[] = [];
  let ambiguous = false;
  t.mock.method(globalThis, "fetch", async (input: unknown, init?: RequestInit) => {
    assert.equal(String(input), "https://evolution.example.test/message/sendText/c1-a");
    assert.equal(init?.method, "POST");
    const payload = JSON.parse(String(init?.body)) as { number: string; text: string };
    calls.push(payload);
    if (ambiguous) throw new Error("fixture: transport outcome unknown");
    return Response.json({ key: { id: "c1-provider-accepted" } });
  });
  const h = await arrancar({ config: { mode: "live", encryptionKey } });
  t.after(() => h.cerrar());
  const identity = { tenantId: EMPRESAS.a, owner: h.ownerId, actorId: h.ownerId };
  const recipient = "34600111222";
  await runInTenantScope({ tenantId: identity.tenantId, actorId: identity.actorId }, () =>
    provisionWhatsAppConnection(h.server.agent.db, identity, {
      baseUrl: "https://evolution.example.test", instance: "c1-a", apiKey: "fixture-not-a-real-secret",
      enabled: true, allowedRecipients: [recipient],
    }, encryptionKey));
  type Draft = { id: string; revision: string; status: string };
  type Result = { status: string; providerId?: string; requiresReconciliation?: boolean; reconciled?: boolean };
  const create = async (intent: string, text: string) => {
    const response = await h.pedir("a", "/api/whatsapp/drafts", {
      method: "POST", headers: { "Idempotency-Key": intent }, body: { to: recipient, text },
    });
    assert.equal(response.status, 201, await response.clone().text());
    return ((await response.json()) as { draft: Draft }).draft;
  };
  const send = (empresa: "a" | "b", draft: Draft, revision = draft.revision) =>
    h.pedir(empresa, `/api/whatsapp/drafts/${draft.id}/send`, { method: "POST", body: { revision } });
  const draft = await create("c1-wa-intent-001", "Cita de prueba");
  assert.equal(draft.status, "awaiting_review");
  assert.equal((await create("c1-wa-intent-001", "Cita de prueba")).id, draft.id);
  assert.equal((await send("b", draft)).status, 404);
  assert.equal((await send("a", draft, "0".repeat(64))).status, 409);
  assert.equal(calls.length, 0);
  const results = await Promise.all([send("a", draft), send("a", draft), send("a", draft)]);
  assert.ok(results.every(x => x.status === 200 || x.status === 202));
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], { number: recipient, text: "Cita de prueba" });
  const accepted = await h.json<{ draft: Draft & { providerId: string } }>("a", `/api/whatsapp/drafts/${draft.id}`);
  assert.equal(accepted.draft.status, "accepted");
  assert.equal(accepted.draft.providerId, "c1-provider-accepted");
  assert.equal((await h.json<{ drafts: Draft[] }>("b", "/api/whatsapp/drafts")).drafts.length, 0);
  ambiguous = true;
  const uncertain = await create("c1-wa-intent-002", "Segunda cita de prueba");
  const unknown = await send("a", uncertain);
  assert.equal(unknown.status, 200);
  assert.equal(((await unknown.json()) as Result).status, "outcome_unknown");
  assert.equal(calls.length, 2);
  const reconcilePath = `/api/whatsapp/drafts/${uncertain.id}/reconcile`;
  const evidence = { revision: uncertain.revision, result: "provider_accepted",
    providerId: "c1-confirmed", evidenceRef: "fixture-check:001", providerChecked: true };
  assert.equal((await h.pedir("b", reconcilePath, { method: "POST", body: evidence })).status, 404);
  assert.equal((await h.pedir("a", reconcilePath, { method: "POST", body: { ...evidence, providerChecked: false } })).status, 422);
  const resolved = await h.json<Result>("a", reconcilePath, { method: "POST", body: evidence });
  assert.equal(resolved.status, "accepted");
  assert.equal(resolved.reconciled, true);
  assert.equal(((await (await send("a", uncertain)).json()) as Result).status, "accepted");
  assert.equal(calls.length, 2, "reconciliation and replay must never resend");
  const op = await h.db.get<{ status: string; reconciliation: { actorId: string; evidenceRef: string } }>(
    `${EMPRESAS.a}:${h.ownerId}`, "whatsapp-outbound-operations", uncertain.id);
  assert.equal(op?.status, "accepted");
  assert.equal(op?.reconciliation.actorId, h.ownerId);
  assert.equal(op?.reconciliation.evidenceRef, evidence.evidenceRef);
});
