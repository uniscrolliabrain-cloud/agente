// INT-5 e INT-6: una sola respuesta a «¿se hizo?», y la misma frase en la memoria.
import assert from "node:assert/strict";
import { test } from "node:test";
import { effectStage, openClaims, outcomeEffect, saidOf, type EffectClaim, type EffectStage } from "../../apps/server/src/engine/authority/effects.ts";
import { receiptMemoryKinds, toldAs } from "../../apps/server/src/engine/cognition/v2/receipt-kinds.ts";
import type { SystemEvent } from "../../apps/server/src/engine/events/types.ts";

const si = { status: "accepted" }, c = (status: string, outcome?: string, id = "r"): EffectClaim => ({ id, status, outcome: outcome ?? null });
const hecho = c("done", "confirmed"), fin = (steps: object[], status = "succeeded") => ({ status, attempts: 1, state: { operationOutcome: { steps } } });
const paso = { status: "confirmed", claimId: "r" };

test("tabla completa: decisión, tarea y pruebas dan un único estado", () => {
  const casos: [string, EffectStage, ...Parameters<typeof effectStage>][] = [
    ["no se permitió", "denied", { status: "denied" }, null, []],
    ["espera el sí", "pending_approval", { status: "pending_approval" }, null, []],
    ["sí dado, tarea sin soltar", "approved", { ...si, releasedAt: null }, null, []],
    ["en cola", "approved", si, { status: "queued", attempts: 0 }, []],
    ["en marcha", "started", si, { status: "running", attempts: 1 }, []],
    ["llamando ahora", "started", si, { status: "running", attempts: 1 }, [c("claimed")]],
    ["confirmado", "confirmed", si, fin([paso]), [hecho]],
    ["solo aceptado", "accepted_unconfirmed", si, { status: "failed", attempts: 1 }, [c("accepted", "accepted")]],
    ["una parte sí y otra falló sin efecto", "partial", si, { status: "failed", attempts: 1 }, [hecho, c("failed", "rejected_before_dispatch", "r2")]],
    ["un paso se saltó", "partial", si, fin([paso, { status: "skipped" }]), [hecho]],
    ["todo se saltó", "no_effect", si, fin([{ status: "skipped" }]), []],
    ["falló antes de salir", "no_effect", si, { status: "failed", attempts: 1 }, [c("failed", "rejected_before_dispatch")]],
    ["cancelada en cola", "no_effect", si, { status: "cancelled" }, []],
    ["no contestó", "uncertain", si, { status: "failed", attempts: 1 }, [c("outcome_unknown", "unknown")]],
    ["la tarea se perdió", "uncertain", si, null, []],
    ["hay que mirarlo", "uncertain", si, { status: "failed", state: { reconciliationRequired: true } }, []],
    ["comprobado que sí", "reconciled_executed", si, { status: "failed" }, [c("outcome_unknown")], { id: "x", outcome: "executed", by: "ana", at: "" }],
    ["comprobado que no", "reconciled_not_executed", si, { status: "failed" }, [c("outcome_unknown")], { id: "x", outcome: "not_executed", by: "ana", at: "" }],
  ];
  for (const [name, stage, ...args] of casos) assert.equal(effectStage(...args), stage, name);
  assert.equal(new Set(casos.map((x) => x[1])).size, 11, "salen todos los estados");
});
test("pruebas que se contradicen nunca dan «hecho»", () => {
  assert.equal(effectStage(si, fin([paso]), []), "uncertain", "dice hecho sin reserva");
  assert.equal(effectStage(si, fin([paso]), [c("done", "confirmed", "otra")]), "uncertain", "la reserva es de otro paso");
  assert.equal(effectStage(si, fin([paso]), [hecho, c("outcome_unknown", "unknown", "r2")]), "uncertain", "una sí y otra no se sabe");
  assert.equal(effectStage(si, fin([paso]), [c("done", "accepted")]), "uncertain", "acabado, pero solo aceptado");
  assert.equal(effectStage(si, { status: "succeeded" }, []), "uncertain", "una tarea antigua sin pruebas");
  assert.equal(effectStage(si, { status: "failed", attempts: 1 }, [c("claimed")]), "uncertain", "acabó con una llamada a medias");
  assert.deepEqual(openClaims([hecho, c("failed", "rejected_before_dispatch", "no"), c("outcome_unknown", "unknown", "duda"), c("accepted", "accepted", "ok")]).map((x) => x.id), ["duda", "ok"]);
});

const evento = (type: string, payload: object): SystemEvent => ({ id: "e", tenantId: "A", owner: "ana", type, schemaVersion: "1.0", emittedAt: "2026-12-29T10:00:00.000Z",
  source: type.startsWith("kernel") ? { kind: "kernel", id: "d" } : { kind: "task", id: "t" }, payload }) as SystemEvent;
const decision = (event: string, extra: object = {}) => evento("kernel.operation.decided", { event, decisionId: "d", receiptId: "d", principal: "ana", title: "Enviar el pedido", ...extra });
test("«¿lo hiciste?» tiene una frase para cada momento, y ninguna promete de más", () => {
  const frases = {
    aprobado: decision("kernel.operation.approved"), rechazado: decision("kernel.operation.denied", { reason: "REVIEW_REJECTED" }),
    aceptado: evento("task.failed", { title: "Enviar el pedido", effect: "accepted" }), duda: evento("task.failed", { title: "Enviar el pedido", effect: "unknown" }),
    hecho: evento("task.completed", { title: "Enviar el pedido", effect: "confirmed" }), fallo: evento("task.failed", { title: "Enviar el pedido" }),
    sin_pruebas: evento("task.completed", { title: "Enviar el pedido" }), comprobado: decision("kernel.operation.reconciled", { outcome: "executed" }), comprobado_no: decision("kernel.operation.reconciled", { outcome: "not_executed" }) };
  const said = Object.fromEntries(Object.entries(frases).map(([k, e]) => { assert.deepEqual(receiptMemoryKinds(e), ["episodic"], k); return [k, toldAs(e)!.said]; }));
  assert.equal(new Set(Object.values(said)).size, 9, "son recuerdos distintos");
  assert.match(said.aprobado!, /aprobado no quiere decir que esté hecho/); assert.match(said.aceptado!, /falta que lo confirmen/); assert.match(said.duda!, /No se sabe/);
  assert.match(said.hecho!, /consta la confirmación/); for (const k of ["aprobado", "aceptado", "duda", "fallo", "sin_pruebas"]) assert.doesNotMatch(said[k]!, /consta la confirmación|entregado/, k);
  assert.deepEqual(receiptMemoryKinds(decision("kernel.operation.review_opened")), [], "lo que aún espera no es un recuerdo");
  assert.deepEqual(receiptMemoryKinds({ ...decision("kernel.operation.approved"), owner: "otra" } as SystemEvent), [], "ni lo de otra persona");
});
test("lo que viaja en el aviso sale de las pruebas, no de lo que alguien aclare después", () => {
  assert.deepEqual((["confirmed", "accepted_unconfirmed", "uncertain", "no_effect", "reconciled_executed"] as EffectStage[]).map(outcomeEffect), ["confirmed", "accepted", "unknown", undefined, undefined]);
  assert.match(saidOf("uncertain"), /antes de repetirlo/);
});
