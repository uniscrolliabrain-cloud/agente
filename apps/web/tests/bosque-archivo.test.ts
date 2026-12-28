// Comprueba el acceso, la lectura de las tres tallas y el cierre del Archivo de lo olvidado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_SEED, worldQuestSchema } from "../../../packages/domain/src/world-doc.ts";
import { EXCURSION_ARCHIVO, GLIFOS_ARCHIVO, MISION_ARCHIVO, TALLAS_ARCHIVO } from "../src/workspaces/world-studio-v1/live/bosque-archivo.ts";
import { dentroExcursion, EXCURSIONES_BOSQUE, paradaCercana } from "../src/workspaces/world-studio-v1/live/bosque-excursiones.ts";
import { advance, allQuests, currentStep, emptyProgress, startQuest } from "../src/workspaces/world-studio-v1/live/quests.ts";
import { heightAt, WATER_Y } from "../src/workspaces/world-studio-v1/live/worldgen.ts";

test("las tres tallas tienen parada propia y un recorrido seco distinto del tronco", () => {
  const salida = EXCURSIONES_BOSQUE.find(e => e.id === "tronco")!.paradas[2];
  assert.equal(dentroExcursion(EXCURSION_ARCHIVO, salida.x, salida.z), false);
  assert.equal(TALLAS_ARCHIVO.length, EXCURSION_ARCHIVO.paradas.length);
  for (const parada of EXCURSION_ARCHIVO.paradas) {
    assert.equal(paradaCercana(EXCURSION_ARCHIVO, parada.x, parada.z), parada);
    for (const semilla of [BIG_SEED, 1, 21, 65, 9921]) assert.ok(heightAt(semilla, parada.x, parada.z) > WATER_Y + 2);
  }
  assert.deepEqual(new Set(TALLAS_ARCHIVO.flatMap(t => t.relacion)), new Set(GLIFOS_ARCHIVO.map(g => g.id)));
});

test("el archivo requiere tres tallas y rechaza el orden invertido sin completar", () => {
  assert.ok(worldQuestSchema.safeParse(MISION_ARCHIVO).success);
  const quests = allQuests(BIG_SEED, [MISION_ARCHIVO]);
  assert.equal(quests.filter(q => q.id === MISION_ARCHIVO.id).length, 1);
  let progress = startQuest(emptyProgress(), quests, MISION_ARCHIVO.id);
  const aplicar = (kind: string) => advance(progress, quests, {type:"pick", kind});
  assert.equal(aplicar("archivo-anillo").changed, false);
  assert.equal(advance(progress, quests, {type:"answer", text:"raiz hoja anillo"}).changed, false);
  for (const talla of TALLAS_ARCHIVO) {
    const resultado = aplicar(`archivo-${talla.id}`);
    assert.ok(resultado.changed);
    progress = resultado.progress;
  }
  assert.equal(currentStep(progress, quests)?.step.id, "orden");
  assert.equal(advance(progress, quests, {type:"answer", text:"anillo hoja raiz"}).changed, false);
  const resultado = advance(progress, quests, {type:"answer", text:"raíz hoja anillo"});
  assert.equal(resultado.completed?.id, MISION_ARCHIVO.id);
  assert.ok(resultado.progress.done.includes(MISION_ARCHIVO.id));
});
