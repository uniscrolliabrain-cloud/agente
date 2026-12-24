import assert from "node:assert/strict";
import { test } from "node:test";
import { GONZO, GONZO_ID, isGonzo, remembering, step, type Act, type Facts, type Memory } from "../src/workspaces/world-studio-v1/studio-chat.ts";
import { PEOPLE, professionalOf } from "../src/workspaces/agenda-v1/model.ts";

const LAIA = "agntia-laia";
/** Una aplicación mínima: aplica cada decisión hasta que no queda ninguna. */
function app(own: string | null = null, active = "a") {
  let memory: Memory = remembering(own), n = 0;
  const who: Record<string, string | undefined> = {}, chosen: Record<string, string | undefined> = {};
  const s = { studio: false, chatVisible: false, busy: false, settled: true, activeId: active as string | null,
    threads: [{ id: "a", title: "Ventas", messageCount: 4 }, ...(own ? [{ id: own, title: GONZO, messageCount: 2 }] : [])] };
  const log: Act[] = [];
  const run = (change: Partial<typeof s> = {}) => {
    Object.assign(s, change);
    for (let i = 0; ; i++) {
      assert.ok(i < 10, "no debe entrar en bucle");
      const id = s.activeId!, facts: Facts = { ...s, ready: true, confirmed: who[id], persona: chosen[id] ?? who[id] };
      const next = step(memory, facts); memory = next.memory;
      if (!next.act) return;
      log.push(next.act);
      if (next.act.do === "select") s.activeId = next.act.id;
      if (next.act.do === "persona") chosen[id] = GONZO_ID;
      if (next.act.do === "open") Object.assign(s, { studio: true, chatVisible: false });
      if (next.act.do === "close") Object.assign(s, { studio: false, chatVisible: true });
      if (next.act.do === "create") { const t = { id: `n${++n}`, title: next.act.own ? GONZO : "Nuevo chat", messageCount: 0 }; s.threads.unshift(t); s.activeId = t.id; if (next.act.own) memory = { ...memory, own: t.id }; }
    }
  };
  return { s, who, chosen, log, run, keep: () => { memory.keep = true; }, memory: () => memory };
}

test("entrar en Gaming abre el chat de Gonzo y salir devuelve el que había", () => {
  const t = app(); t.run();
  t.run({ studio: true });
  const own = t.s.activeId!;
  assert.notEqual(own, "a"); assert.equal(t.chosen[own], GONZO_ID);
  t.run({ studio: false });
  assert.equal(t.s.activeId, "a");
  t.run({ studio: true });
  assert.equal(t.s.activeId, own, "siempre la misma conversación");
  assert.equal(t.s.threads.length, 2);
});
test("si te pasan con Gonzo se abre Gaming con esa misma conversación, y LAIA no la hereda", () => {
  const t = app(); t.run({ chatVisible: true });
  t.who.a = GONZO_ID; t.run({ busy: true });
  assert.deepEqual([t.s.studio, t.s.activeId], [true, "a"]);
  t.run({ busy: false }); assert.equal(t.s.activeId, "a");
  t.run({ studio: false });
  assert.notEqual(t.s.activeId, "a"); assert.equal(isGonzo(t.who[t.s.activeId!]), false);
});
test("si Gonzo te pasa con otra persona sigues con ella en el chat completo", () => {
  const t = app("g"); t.who.g = GONZO_ID; t.run(); t.run({ studio: true });
  t.who.g = LAIA; t.run();
  assert.deepEqual([t.s.studio, t.s.chatVisible, t.s.activeId], [false, true, "g"]);
  t.run({ chatVisible: false }); assert.equal(t.s.activeId, "g");
});
test("abrir una conversación antigua de Gonzo no te lleva a Gaming", () => {
  const t = app("g"); t.who.g = GONZO_ID; t.run({ chatVisible: true, activeId: "g" });
  assert.deepEqual([t.s.studio, t.s.activeId], [false, "g"]);
  t.run({ chatVisible: false }); assert.notEqual(t.s.activeId, "g");
});
test("una respuesta en curso no se corta al entrar ni al salir", () => {
  const t = app("g"); t.who.g = GONZO_ID; t.run();
  t.run({ studio: true, busy: true }); assert.equal(t.s.activeId, "a");
  t.run({ busy: false }); assert.equal(t.s.activeId, "g");
  t.run({ studio: false, busy: true }); assert.equal(t.s.activeId, "g");
  t.run({ busy: false }); assert.equal(t.s.activeId, "a");
});
test("ampliar el chat desde Gaming conserva a Gonzo hasta salir del chat", () => {
  const t = app("g"); t.who.g = GONZO_ID; t.run(); t.run({ studio: true });
  t.keep(); t.run({ studio: false, chatVisible: true }); assert.equal(t.s.activeId, "g");
  t.run({ chatVisible: false }); assert.equal(t.s.activeId, "a");
});
test("al volver a abrir la aplicación fuera de Gaming no habla Gonzo", () => {
  const t = app("g", "g"); t.who.g = GONZO_ID; t.run();
  assert.notEqual(t.s.activeId, "g");
});
test("en otro dispositivo se reconoce la conversación por su título", () => {
  const t = app("g"); Object.assign(t.memory(), { own: null }); t.run({ studio: true });
  assert.equal(t.s.activeId, "g"); assert.equal(t.s.threads.length, 2);
});
test("Gonzo es la misma identidad de siempre", () => {
  assert.equal(professionalOf(GONZO_ID)?.name, GONZO);
  assert.equal(PEOPLE.filter((p) => p.name === "Lucas").length, 0);
});
