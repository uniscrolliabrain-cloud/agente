// RESPUESTA_ADELANTADA_V1 - con LAIA y el equipo en la misma conversación.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { company } from "./adelanto-mundo.ts";

test("con LAIA y la conversación compartida: LAIA contesta adelantada; al cambiar de persona, lo suyo no sirve", { timeout: 120000 }, async (t) => {
  const { asked, think, say } = await company(t, true), thread = "t-" + randomUUID(), laia = { personaId: undefined };
  await (await think(thread, "")).text();
  assert.equal(await (await think(thread, "Hoy me he levantado con ganas")).text(), "Van muy bien las ventas de hoy.");
  const events = await say(thread, "Hoy me he levantado con ganas", laia);
  assert.match(events, /Van muy bien /); assert.match(events, /"aheadMs"/); assert.match(asked[0]!.prompt, /LAIA/); assert.equal(asked.length, 1);
  await (await think(thread, "¿Cómo van los encargos?")).text();
  assert.doesNotMatch(await say(thread, "¿Cómo van los encargos?", laia), /Van muy bien/, "el estado de los encargos sale de lo registrado");
  await (await think(thread, "Pásame con Marcos")).text();
  assert.doesNotMatch(await say(thread, "Pásame con Marcos", laia), /Van muy bien/, "un cambio de persona lo hace el turno de verdad");
  await (await think(thread, "¿Y tú qué opinas?")).text(); assert.match(asked.at(-1)!.prompt, /Marcos/);
  assert.match(await say(thread, "¿Y tú qué opinas?", laia), /"aheadMs"/, "Marcos también, con lo hablado antes");
});
