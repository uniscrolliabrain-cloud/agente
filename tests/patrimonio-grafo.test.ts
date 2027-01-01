// La copia viva en Neo4j: se pone al día sola con lo que cambia, quita lo que ya no está y ayuda a buscar por cómo se unen las cosas.
// Todo va con transportes falsos: no se ha probado contra un Neo4j real.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Neo4j } from "../apps/server/src/patrimonio/neo4j.ts";
import { Grafo } from "../apps/server/src/patrimonio/grafo.ts";
import { Red } from "../apps/server/src/patrimonio/red.ts";
import { Busca } from "../apps/server/src/patrimonio/busca.ts";
import type { Quien } from "../apps/server/src/patrimonio/nucleo.ts";
import type { Panorama } from "../apps/server/src/patrimonio/red.ts";
import type { Relacion } from "../packages/domain/src/patrimonio/relaciones.ts";
import type { ClaseNudo, Tarjeta } from "../packages/domain/src/patrimonio/tipos.ts";

const cfg = { url: "http://127.0.0.1:7474", user: "neo4j", password: "clave", database: "neo4j" };
const q: Quien = { owner: "u1", tenantId: "empresa-a", nombre: "Ana", dirige: false };
const t = (nudo: string, clase: ClaseNudo, nombre: string, dice = ""): Tarjeta => ({ nudo, clase, que: clase, nombre, dice });
const r = (de: string, clase: Relacion["clase"], a: string): Relacion => ({ id: `${de}|${clase}|${a}`, de, clase, a, por: "x", autor: { id: "sistema", nombre: "Agntia", clase: "sistema" }, pruebas: [], confianza: 1, estado: "confirmada", at: "" });
const panorama = (tarjetas: Tarjeta[], uniones: Relacion[] = []): Panorama => ({ tarjetas: new Map(tarjetas.map((x) => [x.nudo, x])), uniones, archivos: new Map(), lee: new Set(), fichas: new Map(), piezas: new Map() });

test("grafo: se pone al día solo cuando cambia, quita lo que ya no está y si Neo4j falla no rompe nada", async () => {
  const dichas: { s: string; p: Record<string, unknown> }[] = [];
  const transport = (async (_url: string | URL | Request, init?: RequestInit) => {
    const b = JSON.parse(String(init?.body)) as { statement: string; parameters: Record<string, unknown> };
    dichas.push({ s: b.statement, p: b.parameters });
    return new Response(JSON.stringify({ data: { values: [] } }), { status: 202 });
  }) as unknown as typeof fetch;
  const grafo = new Grafo(new Neo4j(cfg, transport));
  const p1 = panorama([t("archivo:drive:f1", "archivo", "Contrato"), t("chat:c1", "chat", "Hilo")], [r("archivo:drive:f1", "parte_de", "archivo:drive:f2")]);
  await grafo.alDia(q, p1);
  assert.ok(dichas.some((d) => d.s.startsWith("CREATE CONSTRAINT")), "prepara la restricción");
  const pone = dichas.find((d) => d.s.includes("MERGE (n:Nudo"));
  assert.ok(pone, "pone los nudos vistos");
  assert.deepEqual((pone.p.xs as { nudo: string }[]).map((x) => x.nudo).sort(), ["archivo:drive:f1", "chat:c1"]);
  assert.ok(dichas.some((d) => d.s.includes("MERGE (a)-[r:UNE")), "pone las uniones");
  // Repetir la misma vista no pregunta otra vez a Neo4j.
  const veces = dichas.length;
  await grafo.alDia(q, p1);
  assert.equal(dichas.length, veces);
  // Si un archivo desaparece de la vista, se quita de la copia.
  await grafo.alDia(q, panorama([t("chat:c1", "chat", "Hilo")]));
  const borra = dichas.find((d) => d.s.includes("DETACH DELETE n"));
  assert.ok(borra, "quita el nudo que ya no está");
  assert.equal(borra.p.nudo, "archivo:drive:f1");
  // Un Neo4j caído no rompe la lectura: lo guardado sigue en PostgreSQL.
  const muerto = new Grafo(new Neo4j(cfg, (async () => new Response("no", { status: 500 })) as unknown as typeof fetch));
  await muerto.alDia(q, panorama([t("chat:c2", "chat", "Otro")]));
});

test("grafo: vecinos devuelve solo lo que esa persona ve y no sale de dos saltos", async () => {
  let dicha = "";
  let params: Record<string, unknown> = {};
  const transport = (async (_url: string | URL | Request, init?: RequestInit) => {
    const b = JSON.parse(String(init?.body)) as { statement: string; parameters: Record<string, unknown> };
    dicha = b.statement; params = b.parameters;
    return new Response(JSON.stringify({ data: { values: [["tema:b"], ["archivo:oculto"], ["tema:b"], [7]] } }), { status: 202 });
  }) as unknown as typeof fetch;
  const n = new Neo4j(cfg, transport);
  const ids = await n.vecinos("empresa-a", ["pieza:a"], ["pieza:a", "tema:b"]);
  assert.deepEqual(ids, ["tema:b"]);
  assert.match(dicha, /\*1\.\.2/);
  assert.deepEqual(params.nudos, ["pieza:a"]);
  assert.deepEqual(params.visibles, ["pieza:a", "tema:b"]);
  await n.vecinos("empresa-a", ["pieza:a"], ["pieza:a"], 9);
  assert.match(dicha, /\*1\.\.3/, "no pasa de tres saltos");
  assert.deepEqual(await n.vecinos("empresa-a", [], ["pieza:a"]), []);
});

test("red.cerca: devuelve lo unido por el grafo solo si está en la vista y la unión existe de verdad", async () => {
  const u = r("pieza:a", "habla_de", "tema:b");
  const p = panorama([t("pieza:a", "pieza", "Presupuesto anual"), t("tema:b", "tema", "Impuestos")], [u, r("pieza:a", "se_parece", "tema:c")]);
  let pedido: { nudos: readonly string[]; visibles: readonly string[]; saltos: number } | undefined;
  const ne = { vecinos: async (_e: string, nudos: readonly string[], visibles: readonly string[], saltos: number) => { pedido = { nudos, visibles, saltos }; return ["tema:b", "archivo:oculto", "pieza:a"]; } };
  const red = new Red({ neo4j: ne } as never);
  const salida = await red.cerca(q, ["pieza:a"], p);
  assert.deepEqual(pedido?.nudos, ["pieza:a"]);
  assert.ok(pedido?.visibles.includes("tema:b"));
  assert.equal(pedido?.saltos, 2);
  assert.deepEqual(salida.nudos, ["tema:b"], "lo que no está en la vista no se devuelve");
  assert.deepEqual(salida.uniones.map((x) => x.id), [u.id]);
  assert.deepEqual(await new Red({} as never).cerca(q, ["pieza:a"], p), { nudos: [], uniones: [] });
});

test("buscar: el grafo añade resultados unidos y enseña cómo se unen", async () => {
  const u = r("pieza:a", "habla_de", "tema:b");
  const p = panorama([t("pieza:a", "pieza", "Presupuesto anual", "Lo que se gasta"), t("tema:b", "tema", "Impuestos")], [u]);
  let semilla: readonly string[] = [];
  const red = { panorama: async () => p, cerca: async (_q: Quien, nudos: readonly string[]) => { semilla = nudos; return { nudos: ["tema:b", "archivo:oculto"], uniones: [u] }; } };
  const busca = new Busca({ red: red as never, evidencia: {} as never, rag: { searchReport: async () => ({ hits: [] }) } as never, chats: async () => ({ mensajes: [] }), complete: (async () => { throw new Error("no se llama al modelo para buscar"); }) as never, lleno: async () => false });
  const res = await busca.busca(q, { texto: "presupuesto" });
  assert.deepEqual(semilla, ["pieza:a"], "busca lo unido a los mejores resultados");
  const extra = res.hay.find((h) => h.nudo === "tema:b");
  assert.ok(extra, "el nudo unido por el grafo entra en los resultados");
  assert.equal(extra.por, "Por cómo se une");
  assert.equal(res.hay.some((h) => h.nudo === "archivo:oculto"), false, "lo que no está en la vista no entra");
  assert.ok(res.uniones.some((x) => x.de.nudo === "pieza:a" && x.a.nudo === "tema:b"), "la unión sale en los resultados");
  assert.equal(typeof res.significado, "boolean");
});
