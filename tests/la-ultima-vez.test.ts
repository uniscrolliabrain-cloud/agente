// LA_ULTIMA_VEZ_V1 - antes de repetir un trabajo se ve qué falló.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/server/src/db.ts";
import { lastTimes, renderLastTimes } from "../apps/server/src/engine/learning/last-time.ts";

test("un trabajo repetido trae el fallo anterior y cómo salió después; uno distinto, nada", async () => {
  const db = await createStore();
  try {
    const pon = (id: string, prompt: string, status: string, dia: number, more = {}, kind = "agent") => db.put("ana", "tasks", { id, kind, title: prompt, prompt, input: {}, status, updatedAt: `2026-12-${dia}T10:00:00.000Z`, ...more });
    await pon("1", "Descarga las facturas de noviembre del banco", "failed", 10, { error: "El banco pidió otro código" });
    await pon("2", "Descarga las facturas de noviembre", "succeeded", 12, { result: "Se pidió el código antes de entrar" });
    await pon("3", "Escribe un poema sobre el mar", "failed", 20, { error: "Sin conexión" }); await pon("4", "Descarga las facturas de noviembre", "cancelled", 21);
    await pon("5", "x", "failed", 22, { input: { sopId: "informe" }, error: "Faltaba la hoja" }, "sop"); await pon("6", "x", "failed", 23, { input: { sopId: "otro" }, error: "Otra cosa" }, "sop");
    const veces = await lastTimes(db, "ana", { kind: "agent", prompt: "Descarga las facturas de diciembre del banco", input: {} });
    assert.deepEqual(veces.map((v) => v.fallo ?? v.resultado), ["El banco pidió otro código", "Se pidió el código antes de entrar"]);
    assert.match(renderLastTimes(veces), /otro código[\s\S]*antes de entrar/);
    assert.deepEqual((await lastTimes(db, "ana", { kind: "sop", prompt: "y", input: { sopId: "informe" } })).map((v) => v.fallo), ["Faltaba la hoja"], "el mismo proceso, no otro");
    assert.deepEqual(await lastTimes(db, "ana", { kind: "agent", prompt: "Llama a Marta", input: {} }), []); assert.deepEqual(await lastTimes(db, "berta", { kind: "agent", prompt: "Descarga las facturas de noviembre", input: {} }), []);
    assert.equal(renderLastTimes([{ cuando: "2026-12-12", trabajo: "x", resultado: "bien" }]), "");
  } finally { await db.close(); }
});
