import assert from "node:assert/strict";
import { test } from "node:test";
import { CALL_SECOND_TRY_MS, openStream, SECOND_TRY_MS } from "../apps/server/src/engine/cognition/v2/open-stream.ts";

type Reply = { stream: ReadableStream<unknown>; name: string };
const reply = (name: string, cancelled: string[] = []): Reply => ({ name, stream: new ReadableStream({ cancel: () => { cancelled.push(name); } }) });
const stuck = (signal: AbortSignal) => new Promise<Reply>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
const never = () => new AbortController().signal;

test("si empieza a tiempo no se pide dos veces", async () => {
  let asked = 0;
  assert.equal((await openStream(async () => { asked += 1; return reply("una"); }, never(), 20)).name, "una");
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(asked, 1);
});
test("si se queda en cola se pide otra vez, vale la que abre y la otra se corta", async () => {
  const signals: AbortSignal[] = [];
  const got = await openStream((signal) => { signals.push(signal); return signals.length === 1 ? stuck(signal) : Promise.resolve(reply("segunda")); }, never(), 10);
  assert.equal(got.name, "segunda");
  assert.deepEqual(signals.map((s) => s.aborted), [true, false]);
});
test("la primera también puede ganar; la que llega después se cierra", async () => {
  const cancelled: string[] = [], late: ((r: Reply) => void)[] = [];
  const pending = openStream(() => new Promise<Reply>((r) => { late.push(r); }), never(), 5);
  while (late.length < 2) await new Promise((r) => setTimeout(r, 2));
  late[0]!(reply("primera")); assert.equal((await pending).name, "primera");
  late[1]!(reply("segunda", cancelled)); await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(cancelled, ["segunda"]);
});
test("un error inmediato no espera ni repite; si fallan las dos, sale el primer error", async () => {
  let asked = 0;
  await assert.rejects(openStream(async () => { asked += 1; throw Error("CLAVE"); }, never(), 5000), /CLAVE/);
  assert.equal(asked, 1);
  let n = 0;
  await assert.rejects(openStream(async () => { const i = ++n; await new Promise((r) => setTimeout(r, 30)); throw Error(`FALLO_${i}`); }, never(), 5), /FALLO_1/);
});
test("si la persona interrumpe, se cortan las dos", async () => {
  const cut = new AbortController(), signals: AbortSignal[] = [];
  const pending = openStream((signal) => { signals.push(signal); return stuck(signal); }, cut.signal, 5);
  while (signals.length < 2) await new Promise((r) => setTimeout(r, 2));
  cut.abort(Error("INTERRUMPIDA"));
  await assert.rejects(pending, /INTERRUMPIDA/);
  assert.ok(signals.every((s) => s.aborted));
});

test("en una llamada se insiste antes que por escrito", () => { assert.ok(CALL_SECOND_TRY_MS >= 1000 && CALL_SECOND_TRY_MS <= SECOND_TRY_MS / 2); });
