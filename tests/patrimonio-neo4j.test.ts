// La copia del patrimonio en Neo4j: sin variables no hace nada, rehacer quita lo que ya no está y respeta lo de los demás, y el camino se lee tal cual.
// Todo va con un transporte falso: no se ha probado contra un Neo4j real.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Neo4j, neo4jDelEntorno } from "../apps/server/src/patrimonio/neo4j.ts";

const cfg = { url: "http://127.0.0.1:7474", user: "neo4j", password: "clave", database: "neo4j" };
const contesta = (values: unknown[][]) => (async () => new Response(JSON.stringify({ data: { values } }), { status: 202 })) as unknown as typeof fetch;

test("neo4j: sin las variables no hace nada, y una dirección pública sin cifrar se rechaza", () => {
  assert.equal(neo4jDelEntorno({}, () => false), undefined);
  assert.equal(neo4jDelEntorno({ NEO4J_URL: "http://grafo.example:7474", NEO4J_USER: "u", NEO4J_PASSWORD: "p" }, () => false), undefined);
  assert.equal(neo4jDelEntorno({ NEO4J_URL: "http://127.0.0.1:7474", NEO4J_USER: "u", NEO4J_PASSWORD: "p", NEO4J_DATABASE: "mal nombre" }, () => false), undefined);
  assert.equal(neo4jDelEntorno({ NEO4J_URL: "http://127.0.0.1:7474", NEO4J_USER: "u", NEO4J_PASSWORD: "p" }, () => false)?.url, "http://127.0.0.1:7474");
  assert.equal(neo4jDelEntorno({ NEO4J_URL: "https://grafo.example", NEO4J_USER: "u", NEO4J_PASSWORD: "p" }, () => false)?.database, "neo4j");
});

test("neo4j: rehace pone lo que ve, quita lo que ya no está y no borra lo de los demás", async () => {
  const dichas: { s: string; p: Record<string, unknown> }[] = [];
  const transport = (async (_url: string | URL | Request, init?: RequestInit) => {
    const b = JSON.parse(String(init?.body)) as { statement: string; parameters: Record<string, unknown> };
    dichas.push({ s: b.statement, p: b.parameters });
    return new Response(JSON.stringify({ data: { values: [] } }), { status: 202 });
  }) as unknown as typeof fetch;
  const n = new Neo4j(cfg, transport);
  const r = await n.rehace("empresa-a",
    [{ nudo: "pieza:p1", clase: "pieza", nombre: "Uno" }],
    [{ id: "r1", de: "pieza:p1", clase: "parte_de", a: "tema:t1", por: "x", estado: "confirmada", confianza: 1 } as never],
    ["pieza:ajena"]);
  assert.deepEqual(r, { nudos: 1, uniones: 1 });
  assert.ok(dichas.some((d) => d.s.startsWith("CREATE CONSTRAINT")), "prepara la restricción antes de escribir");
  assert.ok(dichas.some((d) => d.s.includes("MERGE (n:Nudo") && (d.p.xs as { nudo: string }[])[0]!.nudo === "pieza:p1"), "pone el nudo");
  assert.ok(dichas.some((d) => d.s.includes("MERGE (a)-[r:UNE")), "pone la unión");
  const borraRel = dichas.find((d) => d.s.includes("DELETE r"));
  assert.ok(borraRel, "quita las uniones que ya no están");
  assert.deepEqual(borraRel.p.vivas, ["pieza:p1|parte_de|tema:t1"]);
  assert.deepEqual(borraRel.p.conserva, ["pieza:ajena"]);
  const borraNudo = dichas.find((d) => d.s.includes("DETACH DELETE n"));
  assert.ok(borraNudo, "quita los nudos que ya no están");
  assert.deepEqual(borraNudo.p.vivos, ["pieza:p1"]);
  assert.deepEqual(borraNudo.p.conserva, ["pieza:ajena"]);
});

test("neo4j: el camino devuelve los pasos y, si la respuesta no vale, lo dice", async () => {
  const n = new Neo4j(cfg, contesta([[["pieza:p1|parte_de|tema:t1"]]]));
  assert.deepEqual(await n.camino("empresa-a", "pieza:p1", "tema:t1", ["pieza:p1", "tema:t1"]), ["pieza:p1|parte_de|tema:t1"]);
  const raro = new Neo4j(cfg, contesta([[[1]]]));
  assert.equal(await raro.camino("empresa-a", "pieza:p1", "tema:t1", []), null);
  const muerto = new Neo4j(cfg, (async () => new Response("no", { status: 500 })) as unknown as typeof fetch);
  assert.equal(await muerto.vive(), false);
  assert.equal(await new Neo4j(cfg, contesta([[1]])).vive(), true);
});
