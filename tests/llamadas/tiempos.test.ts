// TIEMPOS_LLAMADA_V1 - los tramos suman lo que la persona espera de verdad.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CallClock, middle, reportText, serverTimes, stages } from "../../apps/web/src/lib/call-timing.ts";
import { SpeechGate } from "../../apps/web/src/lib/call-audio.ts";
import { parseCallTiming } from "../../packages/domain/src/call-timing.ts";

function clock() {
  let at = 1000;
  const times = new CallClock("voice", () => {}, () => at);
  return { times, pass(ms: number) { at += ms; } };
}
function answer({ times, pass }: ReturnType<typeof clock>) {
  const turn = times.said(700);
  pass(1200); turn.hearServer = { subir: 300, proveedor: 800 }; times.heard(turn);
  pass(50); times.sent();
  pass(3000); times.text(); times.text();
  pass(400); assert.equal(times.asked(), turn); assert.equal(times.asked(), null, "solo cuenta la primera frase");
  pass(500); times.sound(200); pass(900); times.sound(0);
  times.server({ dispatchMs: 1000, laiaMs: 800, firstTokenMs: 2900 });
}

test("los tramos suman el total, desde que se calla hasta que se oye", () => {
  const room = clock();
  answer(room);
  const [turn] = room.times.report.turns;
  assert.equal(turn!.audible, 700 + 1200 + 50 + 3000 + 400 + 500 + 200);
  assert.equal(stages(turn!).reduce((sum, stage) => sum + stage.ms, 0), turn!.audible);
  assert.match(reportText(room.times.report), /Total 6,1 s[\s\S]*Pensar: 3,0 s \(preparar 1,0 s · preparar LAIA 0,8 s · modelo 1,1 s\)/);
});

test("un ruido no cuenta, y lo que llega tarde es de la respuesta que lo pidió", () => {
  const room = clock();
  answer(room);
  room.times.said(700);
  room.times.sent();
  assert.equal(room.times.report.turns.length, 1);
  room.times.heard(room.times.said(700));
  room.times.server({ totalMs: 9000 });
  assert.equal(room.times.report.turns[0]!.server!.totalMs, 9000);
  room.pass(100); room.times.sent();
  assert.equal(room.times.report.turns[1]!.server, undefined);
  assert.equal(middle(room.times.report), 6050, "una respuesta sin terminar no altera lo normal");
});

test("el silencio esperado es el del micrófono, y del servidor solo se aceptan milisegundos", () => {
  const gate = new SpeechGate();
  let end = null;
  for (let i = 0; i < 10; i += 1) gate.feed(0.2, 64, false);
  while (end !== "end") end = gate.feed(0, 64, false);
  assert.ok(gate.waited >= 700 && gate.waited < 800);
  assert.deepEqual(parseCallTiming({ dispatchMs: 12.4, totalMs: "9", texto: "hola", firstTokenMs: -1 }), { dispatchMs: 12 });
  assert.deepEqual(serverTimes("subir;dur=12.5, proveedor;dur=400, otro"), { subir: 12.5, proveedor: 400 });
  assert.deepEqual(serverTimes("Subir;dur=12.5, x-y;dur=7, mal;dur=-1, vacio;dur=abc"), { subir: 12.5, "x-y": 7 }, "acepta mayúsculas y guiones sin inventar valores");
  assert.deepEqual(serverTimes(null), {});
});
