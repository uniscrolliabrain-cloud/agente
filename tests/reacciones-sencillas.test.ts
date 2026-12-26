// REACCIONES_SENCILLAS_V1 - un cambio en la empresa propone el siguiente paso, una vez, y nadie trabaja hasta que la persona lo encarga.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/server/src/db.ts";
import { EventSubscriberRegistry } from "../apps/server/src/engine/events/subscriber.ts";
import { ReactionEngine, subscribeToBus } from "../apps/server/src/engine/reactions/engine.ts";
import { executeReactionActions } from "../apps/server/src/engine/reactions/executor.ts";
import { sucesos } from "../apps/server/src/engine/work-tools.ts";
import { pintaFichas } from "../apps/server/src/fichas-contexto.ts";
import type { Idea } from "../packages/domain/src/agent.ts";

test("cliente nuevo: una propuesta con su nombre, sin repetirse, sin crear trabajos y sin enseñar lo que no puede ver", async () => {
  const db = await createStore(), registry = new EventSubscriberRegistry(), hecho: string[] = [];
  const service = { db, nameOfRecord: async (who: { owner: string }) => (who.owner === "ana" ? "Hotel Sol" : undefined), createTask: async () => { hecho.push("trabajo"); }, notify: async () => { hecho.push("aviso"); } };
  const engine = new ReactionEngine(db, undefined, (ctx, actions, event) => executeReactionActions(service as never, {} as never, ctx, actions, event));
  const sub = subscribeToBus(registry, engine);
  const pasa = async (owner: string, payload: object, type = "ficha.changed") => { registry.publish({ id: Math.random().toString(), type, owner, tenantId: "A", payload } as never); await new Promise((go) => setTimeout(go, 60)); };
  const ideas = (owner: string) => db.list<Idea>(owner, "ideas");
  try {
    const sol = { modulo: "clientes", fichaId: "f1", version: 2, que: "cambiada", datos: [], estado: "Cliente" };
    await pasa("ana", { ...sol, estado: "En conversación" }); assert.deepEqual(await ideas("ana"), [], "aún no es cliente");
    await pasa("ana", sol); await pasa("ana", { ...sol, version: 3 }); await pasa("luis", sol);
    const [idea, ...mas] = await ideas("ana"); assert.equal(mas.length, 0, "una sola vez"); assert.equal(idea!.title, "Preparar el arranque de Hotel Sol"); assert.equal(idea!.status, "new"); assert.match(idea!.prompt, /no envíes, publiques ni pagues/);
    assert.deepEqual(await ideas("luis"), [], "quien no puede ver la ficha no recibe nada"); assert.deepEqual(hecho, [], "ningún trabajo creado");
    const dia = await sucesos(db, "ana"); assert.deepEqual(dia.propuestas, [{ que: "Preparar el arranque de Hotel Sol", porque: "Ya es cliente." }]);
    assert.match(pintaFichas({ directas: [], relacionadas: [], modulos: [], dia: { avisos: [], cambios: [], ...dia } })[2]!, /propuestas_sin_encargar[^\]]*Hotel Sol/);
    await engine.register("A", { id: "sencilla-cliente-nuevo", tenantId: "A", name: "apagada", enabled: false, trigger: { eventType: "ficha.changed", filter: {} }, actions: [{ kind: "notify", params: {} }], targets: [], createdAt: new Date().toISOString() });
    await pasa("ana", { ...sol, fichaId: "f2" }); assert.equal((await ideas("ana")).length, 1, "la empresa puede apagarla");
    sub.stop(); await pasa("ana", { ...sol, modulo: "contratos", estado: "Firmado" }); assert.equal((await ideas("ana")).length, 1);
  } finally { await db.close(); }
});
