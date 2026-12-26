// PULGARES_QUE_ENSENAN_V1 - lo que la persona dice de una respuesta cambia las siguientes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cognitionV2Routes } from "../../apps/server/src/cognition-v2-routes.ts";
import { Hono } from "hono";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { mundo } from "./mundo.ts";

test("lo que falló, dicho por la persona, llega a cualquier agente; cambiar de opinión retira lo anterior", async () => {
  const m = await mundo();
  try {
    m.profesional("gonzo", "Gonzo"); const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string; actorId: string } } }>();
    app.use("*", async (c, next) => { const quien = c.req.header("quien") ?? "alicia"; c.set("owner", quien); c.set("ctx", { tenantId: "A", actorId: quien }); await runInTenantScope({ tenantId: "A", actorId: quien }, next); });
    app.route("/", cognitionV2Routes(m.runtime));
    await m.di("Hazme el resumen del proyecto Faro", "faro", undefined, "Aquí van cinco párrafos."); await m.reposo();
    const turnos = async () => (await (await app.request("/sources?thread=faro")).json() as { turns: { messageId: string; opinion?: { good: boolean; comment?: string } }[] }).turns;
    const [turno] = await turnos(); assert.ok(turno, "cada respuesta se puede valorar aunque no tenga fuentes"); assert.equal(turno.opinion, undefined);
    const opina = (body: unknown, quien = "alicia", id = turno.messageId) => app.request(`/turns/${id}/opinion`, { method: "PUT", headers: { "Content-Type": "application/json", quien }, body: JSON.stringify(body) });
    const lee = async () => (await m.pregunta("Resume el proyecto Faro", `h-${Math.random()}`, "gonzo")).contexto;

    assert.equal((await opina({ good: false, comment: "Los resúmenes del Faro, en tres líneas como mucho" })).status, 200); await m.reposo();
    const contexto = await lee(); assert.match(contexto, /tres líneas como mucho/); assert.doesNotMatch(contexto, /\\?"No le sirvió[^}]*cinco párrafos/, "la respuesta mala no se copia en la nota");
    assert.deepEqual((await turnos()).at(-1)!.opinion, { good: false, comment: "Los resúmenes del Faro, en tres líneas como mucho" });
    assert.equal((await opina({ good: false, comment: "Mejor en una tabla" })).status, 200); await m.reposo();
    const despues = await lee(); assert.match(despues, /Mejor en una tabla/); assert.doesNotMatch(despues, /tres líneas como mucho/); assert.match(despues, /proyecto Faro/, "su mensaje no se pierde");
    assert.equal((await opina({ good: true })).status, 200); await m.reposo(); assert.doesNotMatch(await lee(), /Mejor en una tabla/); assert.deepEqual((await turnos()).at(-1)!.opinion, { good: true });

    assert.equal((await opina({ good: false }, "berta")).status, 404, "nadie valora la respuesta de otra persona"); assert.equal((await opina({ good: false }, "alicia", "inventado")).status, 404);
  } finally { await m.close(); }
});
