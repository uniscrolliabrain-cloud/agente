// Comprueba que al entrar en el juego se abre siempre el gran mundo, aunque el servidor falle un rato.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_SEED, type AnyWorldDoc, type BigDoc } from "../../../packages/domain/src/world-doc";
import { emptyWorld } from "./mundo-viejo";
import { apuntaUltimo, entraEnMundo, ultimoMundo } from "../src/workspaces/world-studio-v1/live/entrada";
import type { Worlds } from "../src/workspaces/world-studio-v1/live/worlds";

const viejo = emptyWorld("Viejo"), grande = (name: string): BigDoc => ({ v: 2, name, seed: BIG_SEED, settings: viejo.settings, built: [], cut: [] });
const caido = (status?: number) => Object.assign(new Error("fallo"), status ? { status } : {});
function servidor(docs: Record<string, AnyWorldDoc>, fallos: Partial<Record<"list" | "open" | "create", (Error | null)[]>> = {}) {
  const pasa = (que: "list" | "open" | "create") => { const e = fallos[que]?.shift(); if (e) throw e; }, hecho: string[] = [];
  const de = (id: string, doc: AnyWorldDoc) => ({ id, name: doc.name, mine: true, shared: false, version: 1, updatedAt: `2026-12-0${id}` });
  const api: Worlds = {
    list: async () => { pasa("list"); return Object.entries(docs).map(([id, d]) => de(id, d)); },
    open: async (id) => { pasa("open"); return { ...de(id, docs[id]!), doc: docs[id]! }; },
    create: async (doc) => { hecho.push("create"); pasa("create"); return de("9", doc); },
    save: async (id, version, doc) => { hecho.push(`save ${id}`); return { ...de(id, doc), version: version + 1 }; },
    share: async () => { throw new Error("no"); }, remove: async () => undefined,
  };
  return { api, hecho };
}
const yo = () => grande("Nuevo"), sinEsperar = async () => undefined;

test("un corte corto del servidor se espera y se abre el mundo de siempre", async () => {
  const s = servidor({ 1: grande("Mío") }, { list: [caido(502), caido(), null], open: [caido(503), null] });
  const e = await entraEnMundo(s.api, null, yo, sinEsperar);
  assert.equal(e.doc.name, "Mío"); assert.deepEqual(s.hecho, []);
});
test("si el servidor no vuelve, se avisa y no se crea ni se guarda nada", async () => {
  const s = servidor({ 1: grande("Mío") }, { open: Array.from({ length: 20 }, () => caido(500)) });
  await assert.rejects(entraEnMundo(s.api, null, yo, sinEsperar)); assert.deepEqual(s.hecho, []);
});
test("un permiso denegado no se repite", async () => {
  const lista = [caido(403), null], s = servidor({}, { list: lista });
  await assert.rejects(entraEnMundo(s.api, null, yo, sinEsperar)); assert.equal(lista.length, 1); assert.deepEqual(s.hecho, []);
});
test("un mundo que ya no está no impide abrir otro", async () => {
  const s = servidor({ 1: grande("Uno"), 2: grande("Dos") }, { open: [caido(404), null] });
  assert.equal((await entraEnMundo(s.api, "2", yo, sinEsperar)).doc.name, "Uno"); assert.deepEqual(s.hecho, []);
});
test("se abre el último jugado; un mundo antiguo se trae al gran mundo; sin mundos se crea uno", async () => {
  assert.equal((await entraEnMundo(servidor({ 1: grande("Uno"), 2: grande("Dos") }).api, "1", yo, sinEsperar)).doc.name, "Uno");
  const a = servidor({ 1: viejo }), e = await entraEnMundo(a.api, null, yo, sinEsperar);
  assert.equal(e.doc.v, 2); assert.equal(e.summary.version, 2); assert.deepEqual(a.hecho, ["save 1"]);
  const n = servidor({}); assert.equal((await entraEnMundo(n.api, null, yo, sinEsperar)).doc.name, "Nuevo"); assert.deepEqual(n.hecho, ["create"]);
});
test("crear un mundo no se repite aunque se pierda la respuesta", async () => {
  const s = servidor({}, { create: [caido(502)] });
  await assert.rejects(entraEnMundo(s.api, null, yo, sinEsperar)); assert.deepEqual(s.hecho, ["create"]);
});

test("se recuerda el último mundo abierto y se olvida el dato viejo que ya nadie escribía", () => {
  const caja = new Map([["agntia.mundo.ultimo", "plaza-vieja"]]), antes = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => caja.get(k) ?? null, setItem: (k: string, v: string) => void caja.set(k, v), removeItem: (k: string) => void caja.delete(k) } });
  try { assert.equal(ultimoMundo(), null); assert.equal(caja.size, 0); apuntaUltimo("mi-mundo"); assert.equal(ultimoMundo(), "mi-mundo"); }
  finally { if (antes) Object.defineProperty(globalThis, "localStorage", antes); else delete (globalThis as { localStorage?: unknown }).localStorage; }
});
