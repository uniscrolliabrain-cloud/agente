// Comprueba el recorrido de la carta y los ciclos visibles del estanque y la bandada.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_SEED, worldQuestSchema } from "../../../packages/domain/src/world-doc.ts";
import { CARTA_DEL_ALAMO, COLORES_CARTA, PISTAS_CARTA } from "../src/workspaces/world-studio-v1/live/bosque-cartas.ts";
import { CLAROS_BOSQUE } from "../src/workspaces/world-studio-v1/live/bosque.ts";
import { ESTACIONES_BOSQUE, ESTACION_CARTA, pasoBandada, siguienteEstacion, type EstacionBosque } from "../src/workspaces/world-studio-v1/live/bosque-estaciones.ts";
import { advance, allQuests, currentStep, emptyProgress, startQuest } from "../src/workspaces/world-studio-v1/live/quests.ts";

test("la carta usa el registro de misiones y solo se entrega tras reunir las pistas", () => {
  const misiones = allQuests(BIG_SEED, [CARTA_DEL_ALAMO]);
  assert.ok(worldQuestSchema.safeParse(CARTA_DEL_ALAMO).success);
  assert.equal(misiones.filter(m => m.id === CARTA_DEL_ALAMO.id).length, 1);
  const vecinos = new Set(CLAROS_BOSQUE.flatMap(c => c.vecinos.map(v => v.nombre)));
  for (const pista of Object.values(PISTAS_CARTA)) assert.ok(vecinos.has(pista.vecino));
  let p = startQuest(emptyProgress(), misiones, CARTA_DEL_ALAMO.id);
  assert.equal(advance(p, misiones, {type:"talk", target:"Albo"}).changed, false);
  for (const target of ["Lena", "Miga", "Oriel"]) {
    const paso = advance(p, misiones, {type:"talk", target});
    assert.ok(paso.changed);
    p = paso.progress;
  }
  assert.equal(currentStep(p, misiones)?.step.id, "hebra");
  assert.equal(advance(p, misiones, {type:"answer", text: COLORES_CARTA[1]}).changed, false);
  p = advance(p, misiones, {type:"answer", text:" AMBAR "}).progress;
  const final = advance(p, misiones, {type:"talk", target:"Albo"});
  assert.equal(final.completed?.id, CARTA_DEL_ALAMO.id);
  assert.deepEqual(final.progress.done, [CARTA_DEL_ALAMO.id]);
  assert.equal(startQuest(emptyProgress(final.progress.done), misiones, CARTA_DEL_ALAMO.id).active, null);
});

test("el estanque recorre cuatro estaciones y la bandada se oculta entre dos pasadas", () => {
  const nombres: string[] = [];
  let estacion: EstacionBosque = 0;
  for (let i = 0; i < 4; i++) {
    nombres.push(ESTACIONES_BOSQUE[estacion].nombre);
    estacion = siguienteEstacion(estacion);
  }
  assert.deepEqual(nombres, ["Primavera", "Verano", "Otoño", "Invierno"]);
  assert.equal(estacion, 0);
  assert.equal(ESTACIONES_BOSQUE[ESTACION_CARTA].nombre, "Otoño");
  assert.equal(pasoBandada(0).visible, false);
  assert.ok(pasoBandada(3).visible && pasoBandada(17).visible);
  assert.ok(pasoBandada(17).x - pasoBandada(3).x > 85);
  assert.equal(pasoBandada(20).visible, false);
  assert.deepEqual(pasoBandada(41), pasoBandada(3));
});
