// DIRECTORIO_VIVO_V1 - quién sabe de qué, en qué está y qué ha terminado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { currentTenantScope } from "../apps/server/src/tenant-scope.ts";
import { teamToolset } from "../apps/server/src/engine/agents/personas/team-tool.ts";

const now = () => new Date(2026, 11, 27, 9, 5);
const fichas: Record<string, unknown> = { marcos: { id: "marcos", day: "2026-12-27", agenda: [{ hora: "08:00", tarea: "Llamar a hoteles", marcada_hecha: false }], procedures: [{ nombre: "Revisar oportunidades", activo: true }, { nombre: "Apagado", activo: false }],
  work: [{ trabajo: "Lista de hoteles", estado: "terminó", cuando: "2026-12-26T18:00:00.000Z" }], plan: { start: "2026-12-26", sprints: [{ day: 2, time: "08:00", title: "Sprint antiguo sin fecha de agenda" }, { day: 1, time: "08:00", title: "Lo de ayer" }] } } };
const registry = (hay: string[]) => ({ get: (_t: string, id: string) => (hay.includes(id) ? { persona: { role: `Oficio de ${id}`, metadata: { identityId: id } } } : null), canStartWork: () => ({ allowed: true }) }) as never;
const db = { get: async (_o: string, _k: string, id: string) => { assert.equal(currentTenantScope()?.tenantId, "A"); return fichas[id] ?? null; } } as never;
const pide = (hay: string[], actorId = "ana") => teamToolset(db, registry(hay), { tenantId: "A", actorId }, "ana", new AbortController().signal, "agntia-laia", now);

test("dice de qué sabe cada uno, lo previsto hoy y lo terminado, sin dar por hecho lo previsto", async () => {
  const set = await pide(["agntia-laia", "agntia-marcos"]), out = await set!.tools[0]!.execute({}) as { equipo: Record<string, unknown>[]; di: string };
  assert.deepEqual(out.equipo.map((p) => p.nombre), ["LAIA", "Marcos"]); assert.equal(out.equipo[0]!.eres_tu, true);
  const marcos = out.equipo[1]!; assert.equal(marcos.se_ocupa_de, "Oficio de agntia-marcos"); assert.deepEqual(marcos.sabe_hacer, ["Revisar oportunidades"]);
  assert.deepEqual(marcos.previsto_hoy, ["08:00 Llamar a hoteles"]); assert.match(JSON.stringify(marcos.trabajos_registrados), /Lista de hoteles/); assert.doesNotMatch(JSON.stringify(marcos), /ayer|Sprint antiguo/); assert.match(out.di, /Lo previsto no está hecho/);
});
test("solo salen aquellos con quienes puede hablar, y nadie lo pide en nombre de otro", async () => {
  assert.equal(await pide(["agntia-laia"]), null); assert.equal(await pide(["agntia-laia", "agntia-marcos"], "berta"), null);
});
