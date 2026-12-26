// ESTADO_INTELIGENCIA_V1 - verde solo con prueba, y lo que falta se dice con nombre.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mundo } from "./mundo.ts";
import { avisaFaltas, estadoInteligencia, faltas } from "../../apps/server/src/engine/cognition/v2/estado.ts";

const lista = { COGNITION_V2_PERSONA_TENANTS: "A", COGNITION_V2_EMBEDDED_WORKER: "true", SLOW_LLM_PROVIDER: "openrouter", SLOW_LLM_MODEL: "x", SLOW_LLM_API_KEY: "secreto-de-prueba" };

test("lo encendido a medias se dice al arrancar, sin enseñar claves", () => {
  assert.deepEqual(faltas({}), [], "todo apagado no es una falta");
  assert.deepEqual(faltas(lista), []);
  const dicho: string[] = [];
  avisaFaltas({ ...lista, SLOW_LLM_API_KEY: "", COGNITION_V2_EMBEDDED_WORKER: "false", JEV_TENANTS: "A", TRANSVERSAL_V3: "1", EMBEDDINGS_LLM_MODEL: "m" }, (line) => dicho.push(line));
  for (const que of [/slow: falta la clave/, /proceso: falta el proceso/, /jev: falta JEV_API_KEY/, /equipo: falta TRANSVERSAL_V3_TENANTS/, /documentos: falta EMBEDDINGS_LLM_API_KEY/]) assert.ok(dicho.some((l) => que.test(l)), String(que));
  assert.doesNotMatch(dicho.join(), /secreto/);
});

test("verde exige una prueba de que trabaja", async () => {
  const m = await mundo(() => ({ title: "Sol", body: "Sol abre los lunes." }));
  try {
    const mira = async (env: NodeJS.ProcessEnv = lista) => new Map((await estadoInteligencia(m.db, m.runtime, "A", env)).map((p) => [p.id, p]));
    const antes = await mira();
    assert.equal(antes.get("slow")!.color, "ambar"); assert.equal(antes.get("proceso")!.color, "rojo", "encendido y sin latido");
    assert.match(antes.get("proceso")!.motivo, /No responde: projection, slow/);
    await m.di("Sol abre los lunes"); await m.reposo();
    const despues = await mira();
    assert.equal(despues.get("slow")!.color, "verde"); assert.match(despues.get("slow")!.motivo, /^1 notas, la última hace 0 min/);
    assert.equal(despues.get("frases")!.color, "verde");
    const mal = (await mira({ ...lista, SLOW_LLM_API_KEY: "" })).get("slow")!;
    assert.deepEqual([mal.color, mal.motivo], ["rojo", "Encendida, pero falta la clave de Slow."]);
    assert.ok([...(await estadoInteligencia(m.db, m.runtime, "otra", {}))].every((p) => p.color !== "verde"), "otra empresa no hereda el verde");
  } finally { await m.close(); }
});
