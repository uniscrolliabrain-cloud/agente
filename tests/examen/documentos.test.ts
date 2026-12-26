// EXAMEN_MEMORIA_V1 - los documentos: trozos que se entienden sueltos, palabras como se habla y significado con el permiso de siempre.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../apps/server/src/db.ts";
import { chunkText, RagService } from "../../apps/server/src/engine/rag.ts";
import { embeddingId } from "../../apps/server/src/engine/embeddings.ts";
import { PreparedRagContext } from "../../apps/server/src/engine/cognition/v2/rag.ts";
import { askedWith } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { answersFrom, restsOn, turnSources } from "../../apps/server/src/engine/cognition/v2/sources.ts";
import { mundo } from "./mundo.ts";

const VECES = Array.from({ length: 12 }, (_, i) => `Frase ${i} con bastante texto para llenar el apartado y obligar a cortarlo.`).join("\n\n");

test("cada trozo lleva el título de su apartado y las tablas repiten su cabecera", () => {
  const trozos = chunkText(`# Tarifas\n\n${VECES}\n\n## Devoluciones\n\nSe aceptan durante treinta días con el ticket.`, 300, 40);
  assert.ok(trozos.length > 3); assert.ok(trozos.slice(0, -1).every((t) => t.startsWith("# Tarifas\n\n")), trozos.join("\n---\n"));
  assert.equal(trozos.at(-1), "## Devoluciones\n\nSe aceptan durante treinta días con el ticket.");
  assert.ok(trozos.every((t) => t.length <= 300));
  const filas = Array.from({ length: 30 }, (_, i) => `| Servicio ${i} | ${i * 10} € |`), tabla = chunkText(["| Qué | Precio |", "|---|---|", ...filas].join("\n"), 300, 40);
  assert.ok(tabla.length > 2); assert.ok(tabla.every((t) => t.startsWith("| Qué | Precio |\n|---|---|\n")));
  assert.equal(tabla.join("\n").match(/\| Servicio \d+ /g)!.length, 30, "no se pierde ni se repite ninguna fila");
  assert.equal(chunkText("palabra ".repeat(200), 300, 40).join(" ").includes("palabra"), true);
});

test("sin vectores se encuentra igual con plurales y sin tildes, y un párrafo repetido gasta un sitio", async () => {
  const db = await createStore();
  try {
    const rag = new RagService(db);
    for (const id of ["a", "b"]) await rag.ingestSource("ana", { sourceId: id, sourceName: `${id}.md`, kind: "upload" }, "Las devoluciones se aceptan durante treinta días con el ticket.");
    await rag.ingestSource("ana", { sourceId: "c", sourceName: "c.md", kind: "upload" }, "El horario de la tienda es de nueve a dos por la mañana.");
    const { hits, degraded } = await rag.searchReport("ana", "¿como hago una DEVOLUCIÓN?");
    assert.equal(hits.length, 1); assert.match(hits[0]!.text, /devoluciones/); assert.equal(degraded, true, "se avisa de que solo hubo palabras");
  } finally { await db.close(); }
});

test("una pregunta que sigue el hilo se busca con lo anterior; un tema nuevo, no", () => {
  assert.match(askedWith("¿Y cuánto cuesta?", "Háblame del plan de Sol"), /Sol/);
  assert.equal(askedWith("Háblame de la reunión con Marta", "Háblame del plan de Sol"), "Háblame de la reunión con Marta");
  assert.equal(askedWith("vale", "Háblame del plan de Sol"), "vale");
});

test("el significado solo ordena: sirve lo suyo aunque no comparta palabras, y nada de otro ni retirado", async () => {
  const m = await mundo();
  try {
    const rag = new RagService(m.db), identity = await m.identity();
    m.runtime.preparedRag = new PreparedRagContext(m.runtime.context, m.runtime.sink, rag);
    const guarda = async (id: string, text: string) => { const source = await rag.ingestSource("alicia", { sourceId: id, sourceName: `${id}.pdf`, kind: "upload" }, text); await m.runtime.preparedRag!.prepareSource(identity, source, 0, 10); };
    await guarda("normas", "Los clientes pueden devolver el producto durante los treinta días posteriores a la compra."); await guarda("pan", "La receta lleva harina, agua y levadura.");
    while (await m.runtime.projector.tick("A"));
    let pistas = [{ sourceId: "normas", text: "Los clientes pueden devolver el producto durante los treinta días posteriores a la compra.", score: .7 }], preguntado = "";
    m.runtime.context.documentMeaning = async (_identity, query) => { preguntado = query; return pistas; };
    const contexto = async () => (await m.pregunta("¿Cuánto tengo para que me reembolsen?", crypto.randomUUID())).contexto;
    assert.match(await contexto(), /treinta días posteriores/); assert.equal(preguntado, "¿Cuánto tengo para que me reembolsen?");
    assert.doesNotMatch(await contexto(), /levadura/);
    pistas = [{ sourceId: "ajeno", text: "Nómina de Berta: 9.999", score: .99 }];
    assert.doesNotMatch(await contexto(), /Nómina|treinta días/, "una pista ajena no trae nada");
    m.runtime.context.documentMeaning = async () => { throw Error("sin red"); };
    assert.doesNotMatch(await contexto(), /treinta días/, "si el buscador falla se contesta igual");
    m.runtime.context.documentMeaning = async () => [{ sourceId: "normas", text: "Los clientes pueden devolver el producto durante los treinta días posteriores a la compra.", score: .7 }];
    await rag.removeSource("alicia", "normas");
    assert.doesNotMatch(await contexto(), /treinta días/, "lo retirado no se sirve");
  } finally { await m.close(); }
});

test("cada respuesta dice de dónde sale, y no lo dice de lo que no usó ni de lo retirado", async () => {
  assert.equal(restsOn("Hola, ¿qué tal estás?", "La tarifa anual son 1.650 euros"), false);
  assert.equal(restsOn("Son 1.650 € al año.", "La tarifa anual son 1.650 euros"), true);
  assert.equal(restsOn("La web cuesta 1.650 euros, confirmado el 26 de diciembre de 2026.", "Marcos contó el 23 de diciembre de 2026 qué le apasiona de su trabajo"), false, "compartir la fecha no es apoyarse");
  assert.equal(restsOn("La entrega es el 14 de marzo.", "La entrega de la web queda para el 14 de marzo de 2027"), true, "la fecha sí cuenta si se habla de lo mismo");
  const normas = { title: "Normas de devolución.md", body: "Las devoluciones se aceptan durante treinta días desde la compra, con el ticket." }, personal = { title: "Personal.md", body: "Las vacaciones se piden a Lucía con un mes de antelación." };
  assert.equal(answersFrom("¿Cuántos días hay para hacer una devolución?", "30 días.", normas), true);
  assert.equal(answersFrom("¿A quién se piden las vacaciones?", "A Lucía. Lo pone en Personal.md.", personal), true);
  assert.equal(answersFrom("¿Cuántos días hay para hacer una devolución?", "30 días.", personal), false, "otro documento no");
  assert.equal(answersFrom("¿A quién se piden las vacaciones?", "No lo sé.", personal), false, "no saber no se apoya en nada");
  const m = await mundo();
  try {
    const rag = new RagService(m.db), identity = await m.identity(), hilo = "hilo-fuentes";
    m.runtime.preparedRag = new PreparedRagContext(m.runtime.context, m.runtime.sink, rag);
    const source = await rag.ingestSource("alicia", { sourceId: "propio:abc", sourceName: "Tarifas.pdf", kind: "upload" }, "La tarifa anual de mantenimiento son 1.650 euros con las visitas incluidas.");
    await m.runtime.preparedRag.prepareSource(identity, source, 0, 10); while (await m.runtime.projector.tick("A"));
    await m.di("¿Cuál es la tarifa anual de mantenimiento?", hilo, undefined, "La tarifa anual son 1.650 euros."); await m.di("¿Y qué tal la tarifa?", hilo, undefined, "Muy bien, gracias.");
    const conFuente = async () => (await turnSources(m.runtime, identity, hilo)).filter((turn) => turn.sources.length), turns = await conFuente();
    assert.equal((await turnSources(m.runtime, identity, hilo)).length, 2, "salen todas las respuestas, para poder valorarlas");
    assert.equal(turns.length, 1); assert.equal(turns[0]!.sources[0]!.title, "Tarifas.pdf"); assert.equal(turns[0]!.sources[0]!.drive, "abc");
    assert.deepEqual(await turnSources(m.runtime, identity, "otro"), []);
    await rag.removeSource("alicia", "propio:abc"); assert.deepEqual(await conFuente(), []);
  } finally { await m.close(); }
});

// Con pgvector de verdad: RAG_TEST_DATABASE_URL apunta a una base vacía y desechable.
test("con pgvector: la columna se escribe, se repara, no mezcla modelos y se busca por significado y por palabras", { skip: !process.env.RAG_TEST_DATABASE_URL }, async (t) => {
  const db = await createStore({ databaseUrl: process.env.RAG_TEST_DATABASE_URL! }), before = { fetch: globalThis.fetch, key: process.env.EMBEDDINGS_LLM_API_KEY };
  const temas: [RegExp, number][] = [[/devol|reembols/i, 0], [/vacacion|descanso/i, 1], [/harina|pan\b/i, 2]];
  let red = true, llamadas = 0;
  process.env.EMBEDDINGS_LLM_API_KEY = "de-prueba";
  globalThis.fetch = (async (_url: string, init: { body: string }) => {
    llamadas++;
    if (!red) return new Response("", { status: 503 });
    const text = JSON.parse(init.body).content.parts[0].text as string, values = Array.from({ length: 768 }, () => .001);
    values[temas.find(([re]) => re.test(text))?.[1] ?? 9] = 1;
    return Response.json({ embedding: { values } });
  }) as unknown as typeof fetch;
  t.after(async () => { globalThis.fetch = before.fetch; if (before.key === undefined) delete process.env.EMBEDDINGS_LLM_API_KEY; else process.env.EMBEDDINGS_LLM_API_KEY = before.key; await db.close(); });
  assert.equal(db.pgvectorReady, true);
  const rag = new RagService(db), owner = `ana-${crypto.randomUUID()}`, sin = async () => Number((await db.rawQuery<{ n: string }>("SELECT count(*)::text AS n FROM records WHERE owner=$1 AND kind='rag-chunks' AND embedding IS NULL", [owner]))[0]!.n);
  await rag.ingestSource(owner, { sourceId: "normas", sourceName: "normas", kind: "upload" }, "Se puede devolver el producto durante treinta días con el ticket.");
  await rag.ingestSource(owner, { sourceId: "personal", sourceName: "personal", kind: "upload" }, "Cada empleado tiene veintitrés días de descanso al año, referencia ZX-81.");
  assert.equal(await sin(), 0, "la columna se escribe al indexar");
  assert.equal((await rag.search(owner, "quiero un reembolso", 1))[0]!.sourceId, "normas", "por significado");
  assert.equal((await rag.search(owner, "ZX-81", 1))[0]!.sourceId, "personal", "por palabra exacta");
  assert.deepEqual((await rag.meaning(owner, "quiero un reembolso", 5, 500)).map((h) => h.sourceId), ["normas"], "solo lo que se parece de verdad");
  assert.deepEqual(await rag.meaning("otra", "quiero un reembolso", 5, 500), []);
  await db.rawQuery("UPDATE records SET embedding=NULL WHERE owner=$1 AND kind='rag-chunks'", [owner]);
  llamadas = 0; assert.equal(await rag.repair(owner), true); assert.equal(await sin(), 0); assert.equal(llamadas, 0, "copiar lo ya calculado no gasta");
  assert.equal(await rag.repair(owner), false, "y termina");
  red = false; await rag.ingestSource(owner, { sourceId: "pan", sourceName: "pan", kind: "upload" }, "La masa lleva harina, agua, sal y un poco de levadura fresca.");
  assert.equal(await sin(), 1); assert.equal(await rag.repair(owner), false, "sin red no da vueltas");
  red = true; assert.equal(await rag.repair(owner), true); assert.equal(await sin(), 0); assert.equal((await rag.source(owner, "pan"))!.embedded, 1);
  await db.rawQuery("UPDATE records SET data=data||'{\"model\":\"viejo@768\"}' WHERE owner=$1 AND kind='rag-chunks' AND data->>'sourceId'='normas'", [owner]);
  assert.deepEqual(await rag.meaning(owner, "quiero un reembolso", 5, 500), [], "un vector de otro modelo no se compara");
  assert.equal(await rag.repair(owner), true); assert.equal((await rag.meaning(owner, "quiero un reembolso", 5, 500)).length, 1);
  const [chunk] = await db.rawQuery<{ model: string }>("SELECT data->>'model' AS model FROM records WHERE owner=$1 AND kind='rag-chunks' LIMIT 1", [owner]); assert.equal(chunk!.model, embeddingId());
  // El índice se usa de verdad cuando hay muchos trozos.
  await db.rawQuery(`INSERT INTO records(owner,kind,id,data,embedding) SELECT 'relleno','rag-chunks',i::text,'{}'::jsonb,(SELECT array_agg(random())::vector(768) FROM generate_series(1,768) WHERE i=i) FROM generate_series(1,3000) i ON CONFLICT DO NOTHING`);
  await db.rawQuery("ANALYZE records");
  const plan = await db.rawQuery<Record<string, string>>(`EXPLAIN SELECT id FROM records c WHERE c.embedding IS NOT NULL ORDER BY c.embedding <=> (SELECT embedding FROM records WHERE owner=$1 AND embedding IS NOT NULL LIMIT 1) LIMIT 40`, [owner]);
  assert.match(JSON.stringify(plan), /records_embedding_idx/);
  assert.equal((await rag.search(owner, "quiero un reembolso", 1))[0]!.sourceId, "normas", "lo de otros no tapa lo suyo");
});
