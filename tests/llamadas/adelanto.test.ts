// RESPUESTA_ADELANTADA_V1 - se piensa mientras la persona habla, pero solo contesta el turno de verdad.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { AheadReply, sameWords } from "../../apps/server/src/engine/cognition/v2/anticipation.ts";
import { CallAhead, type AheadVerdict } from "../../apps/web/src/lib/call-ahead.ts";
import { patience } from "../../apps/web/src/lib/call-listen.ts";
import { CallVoice, type Speaker } from "../../apps/web/src/lib/call-voice.ts";
import { company, TENANT, tick } from "./adelanto-mundo.ts";

test("una llamada con la respuesta adelantada", { timeout: 120000 }, async (t) => {
  const { asked, think, say, counts, db, owner, tenants, server, answer, back } = await company(t, false);
  const thread = "t-" + randomUUID();

  await t.test("lo adelantado no deja rastro, y el turno con las mismas palabras contesta con ello sin volver a preguntar", async () => {
    assert.equal((await think(thread, "")).status, 204, "al descolgar solo prepara"); assert.equal(asked.length, 0);
    const before = await counts(), response = await think(thread, "Cómo van las ventas");
    assert.equal(await response.text(), "Van muy bien las ventas de hoy.");
    assert.deepEqual(await counts(), before, "ni turno, ni recibo, ni memoria");
    assert.deepEqual([asked.length, asked[0]!.early, asked[0]!.tools], [1, true, 0]);
    const events = await say(thread, "¿Cómo van las ventas?");
    assert.match(events, /Por el camino de siempre/, "una pregunta no es lo mismo que una afirmación");
    await (await think(thread, "¿Y mañana?")).text(); const calls = asked.length;
    const next = await say(thread, "¿Y mañana?");
    assert.match(next, /Van muy bien /); assert.match(next, /"aheadMs":\d+/); assert.match(next, /RUN_FINISHED/); assert.equal(asked.length, calls, "no se piensa dos veces");
    // Queda como un turno normal, y lo que se guarda es lo que de verdad se envió al modelo.
    const [prompt] = await db.rawQuery<{ data: { text: string } }>(`SELECT data FROM cognition_v2_prompts WHERE tenant=$1 AND lane='fast' ORDER BY created_at DESC LIMIT 1`, [TENANT]);
    assert.equal(prompt!.data.text, asked.at(-1)!.prompt);
    assert.match(await say(thread, "¿Y mañana?"), /camino de siempre/, "se usa una sola vez");
    const last = asked.length; await (await think(thread, "¿Qué has dicho?")).text();
    assert.ok(asked.length === last + 1);
  });
  await t.test("si dice otra cosa, si hace falta mirar o si la idea está a medias, contesta el camino de siempre", async () => {
    await (await think(thread, "Quiero que")).text();
    assert.match(await say(thread, "Quiero que me cuentes algo"), /camino de siempre/);
    answer(async (emit) => { emit("[[MI"); emit("RAR]]"); });
    assert.deepEqual(await (await think(thread, "Mándale un correo a Ana")).json(), { verdict: "mirar" });
    assert.match(await say(thread, "Mándale un correo a Ana"), /camino de siempre/);
    answer(async (emit) => { emit("[[SIGUE]]"); });
    assert.deepEqual(await (await think(thread, "Y lo de")).json(), { verdict: "sigue" });
    answer(async () => { throw Error("caído"); });
    assert.deepEqual(await (await think(thread, "¿Qué tal?")).json(), { verdict: "nada" });
    assert.match(await say(thread, "¿Qué tal?"), /camino de siempre/);
  });
  await t.test("si sigue hablando, el modelo se para; y una frase nueva anula la anterior", async () => {
    answer((emit, signal) => new Promise((_, reject) => { signal.addEventListener("abort", () => reject(Error("cortado")), { once: true }); }));
    const abort = new AbortController(), first = think(thread, "Oye una cosa", abort.signal);
    const until = async (ready: () => boolean) => { for (let i = 0; i < 200 && !ready(); i += 1) await tick(10); assert.ok(ready()); };
    await until(() => asked.at(-1)!.said === "Oye una cosa"); const cut = asked.at(-1)!;
    abort.abort(); await Promise.resolve(first).catch(() => null); await until(() => cut.cut);
    const second = think(thread, "Oye otra cosa"); await until(() => asked.at(-1)!.said === "Oye otra cosa"); const other = asked.at(-1)!;
    answer(async (emit) => { emit("Dime qué quieres saber."); });
    await (await think(thread, "Oye otra cosa distinta")).text(); assert.ok(other.cut); assert.deepEqual(await (await second).json(), { verdict: "nada" });
  });
  await t.test("otro profesional, otra conversación o el chat escrito no usan lo adelantado", async () => {
    await (await think(thread, "Hola qué tal")).text();
    assert.match(await say("t-" + randomUUID(), "Hola qué tal"), /camino de siempre/);
    assert.match(await say(thread, "Hola qué tal", { personaId: "agntia-lucas" }), /camino de siempre/);
    await (await think(thread, "Hola de nuevo")).text();
    assert.match(await say(thread, "Hola de nuevo", { call: false }), /camino de siempre/);
  });
  await t.test("apagado no piensa nada por adelantado", async () => {
    process.env.CALLS_AHEAD = "0"; const calls = asked.length;
    assert.equal((await think(thread, "Hola")).status, 204); assert.equal(asked.length, calls); delete process.env.CALLS_AHEAD;
  });
  await t.test("si pierde el permiso después de adelantarla, no sale ni una palabra", async () => {
    await (await think(thread, "¿Sigues ahí?")).text();
    const runtime = server.agent.cognitionV2!, record = runtime.prompts.record.bind(runtime.prompts);
    runtime.prompts.record = async (...a) => { const prompt = await record(...a); await tenants.removeMembership(owner.id, TENANT); return prompt; };
    const events = await say(thread, "¿Sigues ahí?"); runtime.prompts.record = record;
    assert.match(events, /RUN_ERROR/); assert.doesNotMatch(events, /Dime qué/);
    await back();
  });
});

test("las mismas palabras, y una marca a medio escribir nunca se oye", async () => {
  assert.ok(sameWords("Vale, dime.", "vale dime")); assert.ok(!sameWords("Lo tienes", "¿Lo tienes?")); assert.ok(!sameWords("", "."));
  const reply = new AheadReply("x", Date.now), out: string[] = [];
  reply.push("Claro que sí, mira: "); assert.ok(reply.adopt());
  const all = reply.watch((d) => out.push(d), new AbortController().signal);
  reply.push("[[MIR"); await tick(); reply.push("AR]]"); reply.finish();
  assert.equal(await all, "Claro que sí, mira: "); assert.deepEqual(out, ["Claro que sí, mira: "]);
});

test("en el navegador: piensa en la pausa, lo tira si sigue y sabe si la idea estaba terminada", async () => {
  const log: string[] = []; let end!: (v: AheadVerdict) => void, text!: (d: string) => void, signal!: AbortSignal;
  const next = new CallAhead({ think: (words, s, onText) => { log.push(words); signal = s; text = onText; return new Promise((r) => { end = r; }); }, expect: (said) => log.push(`voz:${said}`), forget: () => {} });
  next.pause("Cómo van las ventas", 100, false); assert.deepEqual(log, []);
  next.pause("Cómo van las ventas", 240, false); next.pause("cómo van las ventas.", 300, false); assert.equal(log.length, 1);
  assert.equal(next.meant("Cómo van las ventas"), null); text("Muy bien. Han "); text("subido.");
  assert.deepEqual(log.slice(1), ["voz:Muy bien."]); assert.equal(patience("Cómo van las ventas", next.meant("Cómo van las ventas")), 350);
  next.drop(); assert.ok(signal.aborted); text("tarde. "); end("speaking"); await tick(); assert.equal(log.length, 2);
  next.pause("Quiero que", 300, true); assert.equal(log.length, 2, "en el aire espera más"); next.pause("Quiero que", 640, true); end("sigue"); await tick();
  assert.equal(patience("Quiero que", next.meant("Quiero que")), 1600);
  next.pause("a b", 300, false); next.pause("a b c", 300, false); next.pause("a b c d", 300, false); assert.equal(log.length, 5, "con un tope por frase");
});

test("la voz pedida por adelantado no suena sola, se usa si se dice esa frase y se corta si no", async () => {
  const sounds: string[] = [], asks: string[] = [], cut: string[] = []; let taken = 0;
  const sound: Speaker = { push: (pcm) => sounds.push(new TextDecoder().decode(pcm).trim()), end() {}, stop() {}, close() {}, level() {}, remaining: () => 0 };
  const voice = new CallVoice({ sound, onSpeaker() {}, onTalking() {}, onCaption() {}, onProblem() {}, onReadyVoice: () => { taken += 1; },
    speech: async (_key, text, signal) => { asks.push(text); signal.addEventListener("abort", () => cut.push(text)); return new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(new TextEncoder().encode(text).length % 2 ? `${text} ` : text)); c.close(); } }); } });
  voice.speaker("laia"); voice.expect("Muy bien."); await tick(20); assert.deepEqual([asks, sounds], [["Muy bien."], []]);
  voice.text("Muy bien. Han subido. "); voice.flush(); await tick(30);
  assert.deepEqual([asks, sounds, taken], [["Muy bien.", "Han subido."], ["Muy bien.", "Han subido."], 1]);
  voice.expect("Otra cosa."); voice.forget(); assert.deepEqual(cut, ["Otra cosa."]);
  voice.expect("No se dirá."); voice.text("Esto sí. "); voice.flush(); await tick(30); assert.equal(sounds.at(-1), "Esto sí."); voice.close(); assert.ok(cut.includes("No se dirá."));
});
