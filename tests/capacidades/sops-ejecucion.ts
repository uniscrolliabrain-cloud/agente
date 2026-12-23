// SOP_EJECUCION_CATALOGO_V1 - ejecuta recetas reales por HTTP con el motor y
// los calculos reales, y solo el modelo simulado en el borde.
import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar } from "./harness.ts";

export type CasoReceta = { id: string; input: Record<string, unknown> };

type Detalle = {
  task: AgentTask & { error?: string };
  artifacts: { title: string; data: Record<string, unknown> }[];
};

const ESTADOS_VALIDOS = new Set(["succeeded", "waiting_approval"]);

/** Devuelve el artefacto (data) de cada receta ejecutada, indexado por id. */
export async function ejecutarRecetas(t: TestContext, casos: CasoReceta[], sopsDisponibles: SOP[] = agencySops, preparar?: (h: Awaited<ReturnType<typeof arrancar>>) => Promise<void>) {
  await modelFixture(t, () => ({ chunks: ["Texto de prueba con DECISIÓN DEL FUNDADOR."] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  await preparar?.(h);
  const porId = new Map(sopsDisponibles.map((sop) => [sop.id, sop]));
  for (const caso of casos) {
    const sop = porId.get(caso.id);
    assert.ok(sop, `la receta ${caso.id} existe en el catálogo`);
    await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
  }
  const data = new Map<string, Record<string, unknown>>();
  for (const caso of casos) {
    const task = await h.json<AgentTask>("a", `/api/sops/${caso.id}/run`, {
      method: "POST",
      body: { input: caso.input, idempotencyKey: `catalogo:${caso.id}` },
    });
    await h.server.agent.worker.tick();
    const detalle = await h.json<Detalle>("a", `/api/agent/tasks/${task.id}`);
    assert.ok(
      ESTADOS_VALIDOS.has(detalle.task.status),
      `${caso.id} terminó en ${detalle.task.status}: ${detalle.task.error ?? ""}`,
    );
    assert.equal(detalle.artifacts.length, 1, `${caso.id} deja un artefacto`);
    const artefacto = detalle.artifacts[0]!;
    assert.ok(artefacto.title.trim().length > 0, `${caso.id} titula el artefacto`);
    assert.ok("falta" in artefacto.data, `${caso.id} dice lo que falta`);
    assert.ok("decision" in artefacto.data, `${caso.id} dice la decisión`);
    data.set(caso.id, artefacto.data);
  }
  return { h, data };
}
