// VISTAS_CHAT_V1 - dónde aparece una vista, cuánto enseña y que nada técnico llegue a la pantalla.
import assert from "node:assert/strict";
import { test } from "node:test";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { glance, pickWaiting, viewsAfter } from "../src/product/composition/chat-views-model.ts";
import { ago, cellText } from "../src/templates/format.ts";

const now = new Date(2026, 11, 25, 10);
const messages = [{ id: "u1", role: "user" }, { id: "a1", role: "assistant" }, { id: "a2", role: "assistant" }, { id: "u2", role: "user" }, { id: "a3", role: "assistant" }];

test("la vista va al final del turno que la pidió, una sola vez", () => {
  const views = [{ id: "v1", messageId: "u1" }, { id: "v2", messageId: "u2" }, { id: "v3", messageId: "otro" }];
  assert.deepEqual(messages.map((_, i) => viewsAfter(views, messages, i).map((v) => v.id)), [[], [], ["v1"], [], ["v2"]]);
  assert.deepEqual(viewsAfter(views, [{ id: "a", role: "assistant" }], 0), []);
});

test("de un vistazo caben pocas filas y se avisa si hay más", () => {
  const rows = Array.from({ length: 6 }, (_, i) => ({ id: `${i}` }));
  assert.deepEqual(glance({ kind: "table", title: "T", columns: [], rows }), { limit: 5, total: 6, more: true });
  assert.equal(glance({ kind: "table", title: "T", columns: [], rows: rows.slice(1) }).more, false);
  assert.equal(glance({ kind: "dashboard", title: "T", kpis: [] }).more, false);
});

test("los valores se leen como se dicen", () => {
  assert.equal(ago("2026-12-24T09:00:00", now), "ayer");
  assert.equal(ago("2026-12-13T09:00:00", now), "hace 12 días");
  assert.equal(ago("2025-12-13T09:00:00", now), "13 dic 2025");
  assert.equal(ago("sin fecha", now), "sin fecha");
  assert.deepEqual([null, "", { a: 1 }, true, 1234.5].map((v) => cellText(v)), ["—", "—", "—", "Sí", "1234,5"]);
});

test("las plantillas no enseñan estados, orígenes ni prioridades internas", async () => {
  (globalThis as { React?: unknown }).React = React;
  // Los estilos los pone Vite; aquí solo se mira el texto.
  const { registerHooks } = await import("node:module");
  registerHooks({ load: (url, context, next) => url.endsWith(".css") ? { format: "module", source: "", shortCircuit: true } : next(url, context) });
  const html = async (path: string, spec: unknown, props = {}) => renderToStaticMarkup(createElement((await import(path)).default, { spec, ...props }));
  const text = (s: string) => s.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
  const queue = text(await html("../src/templates/queue/QueueTemplate.tsx", { kind: "queue", title: "Cola", note: "Hoy", items: [{ id: "id-1", title: "Uno", status: "pending", actions: [] }, { id: "id-2", title: "Dos", status: "done", actions: [] }] }));
  assert.equal(queue, "|Cola|Hoy|Uno|Dos|Hecho|");
  const detail = text(await html("../src/templates/detail/DetailTemplate.tsx", { kind: "detail", title: "Rizos", relations: [], properties: [{ key: "a", label: "Zona", value: "Sur", provenance: "auto" }, { key: "b", label: "Web", value: null, provenance: "missing" }] }));
  assert.equal(detail, "|Rizos|Zona|Sur|Sin rellenar: web.|");
  const inbox = text(await html("../src/templates/inbox/InboxTemplate.tsx", { kind: "inbox", title: "Bandeja", items: [{ id: "1", title: "Uno", priority: "low", actions: [] }, { id: "2", title: "Dos", priority: "high", actions: [] }] }, { bare: true }));
  assert.equal(inbox, "|Uno|Dos|Urgente|");
  const board = text(await html("../src/templates/board/BoardTemplate.tsx", { kind: "board", title: "Trabajos", columns: [{ id: "c", label: "En marcha", status: "running" }], cards: [1, 2, 3].map((n) => ({ id: `${n}`, columnId: "c", title: `T${n}` })) }, { bare: true, limit: 2 }));
  assert.equal(board, "|En marcha|3|T1|T2|y 1 más|");
});

test("en la espera sale la que trata de lo que se habla, y nunca la misma dos veces", () => {
  const card = (id: string, people: string[], title: string) => ({ id, version: "1", people, lead: "Lo siguiente", title, detail: "" });
  const cards = [card("a", ["pedro"], "Informe de reservas"), card("b", ["marcos"], "Recuperar empresas"), card("c", ["ana"], "Escribir la propuesta")];
  const pick = (seen = {}, person = "laia", question = "hola") => pickWaiting(cards, seen, person, question)?.id;
  assert.equal(pick(), "a"); assert.equal(pick({}, "marcos"), "b");
  assert.equal(pick({}, "marcos", "¿Cómo va la PROPUÉSTA?"), "c");
  assert.equal(pick({ a: "1" }), "b"); assert.equal(pick({ a: "0" }), "a", "si ha cambiado, vuelve a valer");
  assert.equal(pick({ a: "1", b: "1", c: "1" }), undefined);
  const mine = [card("b", ["marcos"], "Recuperar empresas"), { ...card("d", ["carla"], "Aprobar el anuncio"), yours: true }];
  assert.equal(pickWaiting(mine, {}, "marcos", "hola")?.id, "d", "lo que espera a la persona va antes que la agenda");
  assert.equal(pickWaiting(mine, {}, "marcos", "¿Y las empresas?")?.id, "b", "salvo que pregunte por otra cosa");
});
