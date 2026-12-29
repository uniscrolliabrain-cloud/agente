// PERMISOS_AGENTES_V1 y FICHA_ARCHIVO_V1 - lo que la persona cierra no lo ve, no lo lee ni lo recuerda ningún agente, y las fichas acaban en tarjetas.
import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { chunkText, RagService } from "../apps/server/src/engine/rag.ts";
import { governedId, type Professional } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { fromMarkdown } from "../apps/server/src/espacio/documento.ts";
import { Drive } from "../apps/server/src/espacio/drive.ts";
import { driveToolset } from "../apps/server/src/espacio/herramientas.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { contrasta, tarjetasDe, textoDeTarjetas, VACIA } from "../packages/domain/src/ficha-archivo.ts";
import { parecidos, redDe } from "../packages/domain/src/neo.ts";
import { abreMas, cambia, decide, enMemoria, type Regla } from "../packages/domain/src/permisos-agentes.ts";
import { setup } from "./helpers/espacio.ts";

const T = CANONICAL_TENANT_ID;
async function mesa(t: TestContext) {
  const s = await setup(t), db = new TenantScopedStore(s.db, async () => T), rag = new RagService(db), reloj = { t: Date.now() };
  const drive = new Drive({ db, dataDir: s.dataDir, tenantId: () => T, isMember: async () => true, documentos: rag, now: () => reloj.t });
  const files = { get: async () => ({ mimeType: "video/mp4" }) as never, bytes: async () => new Uint8Array([1]) };
  const en = <R>(who: { id: string }, work: () => Promise<R>) => runInTenantScope({ tenantId: T, actorId: who.id }, work);
  const con = async (who: { id: string }, agente = "laia") => { const set = (await driveToolset(drive, { tenantId: T, actorId: who.id }, who.id, new AbortController().signal, governedId(agente as Professional), undefined, { files }))!; return async (name: string, args: unknown) => { const r = await set.tools.find((x) => x.name === name)!.execute(args); return typeof r === "string" ? { texto: r, error: "" } : { texto: JSON.stringify(r), error: "", ...(r as object) } as any; }; };
  const doc = (who: { id: string }, nombre: string, texto: string, carpeta: string | null = null) => en(who, () => drive.createDoc(who.id, nombre, carpeta, fromMarkdown(texto), "Eva"));
  const memoriza = (who: { id: string }) => en(who, async () => { let n = 0; while (await drive.indexPending(who.id) || await drive.fichas.indexPending(who.id, rag)) assert.ok(++n < 40, "no debe dar vueltas"); });
  const recuerda = (who: { id: string }, q: string) => en(who, async () => (await rag.search(who.id, q, 8)).map((h) => h.text).join("\n---\n"));
  /** Las reglas, por la misma puerta que la pantalla. */
  const regla = async (who: { id: string }, en: string, quien: string, permisos: object) => { const r = await s.call(who, "PUT", "/api/archivos/permisos", { en, quien, permisos }); assert.equal(r.status, 200, JSON.stringify(r.json)); return r.json.reglas as Regla[]; };
  return { ...s, db, rag, drive, en, con, doc, memoriza, recuerda, regla, reloj };
}

test("reglas: manda lo más cercano, y en el mismo sitio, lo dicho para ese agente", () => {
  const cadena = ["drive:a", "drive:carpeta", "todo"];
  let r: Regla[] = []; assert.equal(decide(r, cadena, "carla", "leer").valor, "si"); assert.equal(decide(r, cadena, "carla", "leer").de, null);
  r = cambia(r, "todo", "carla", { leer: "no" }); assert.equal(decide(r, cadena, "carla", "leer").valor, "no"); assert.equal(decide(r, cadena, "pedro", "leer").valor, "si");
  r = cambia(r, "drive:carpeta", "todos", { leer: "si" }); assert.equal(decide(r, cadena, "carla", "leer").valor, "si"); assert.deepEqual(decide(r, cadena, "carla", "leer").de, { en: "drive:carpeta", quien: "todos" });
  r = cambia(r, "drive:carpeta", "carla", { leer: "preguntar" }); assert.equal(decide(r, cadena, "carla", "leer").valor, "preguntar");
  assert.equal(decide(r, cadena, "carla", "memoria").valor, "no", "la memoria no puede pararse a preguntar"); assert.equal(decide(r, cadena, "carla", "editar").valor, "preguntar"); assert.equal(enMemoria(r, cadena), false);
  r = cambia(r, "drive:a", "todos", { ver: "no" }); for (const op of ["leer", "memoria", "editar", "papelera", "organizar"] as const) assert.equal(decide(r, cadena, "pedro", op).valor, "no", op);
  r = cambia(r, "drive:a", "todos", { ver: null }); assert.equal(r.some((x) => x.en === "drive:a"), false, "sin nada dicho, la regla desaparece");
  assert.equal(cambia([], "todo", "todos", { memoria: "preguntar" }).length, 0);
  assert.equal(abreMas(cambia([], "drive:carpeta", "juan", { leer: "no" }), cadena, ["drive:a", "todo"]), true); assert.equal(abreMas([], cadena, ["drive:a", "todo"]), false);
});

test("un agente cerrado no encuentra, no lee, no cambia ni tira; los demás siguen igual", async (t) => {
  const m = await mesa(t), { eva } = m, carpeta = await m.en(eva, () => m.drive.createFolder(eva.id, "Nóminas", null)), d = await m.doc(eva, "Sueldos de enero", "Pilar cobra 2.310 euros al mes en la tienda.", carpeta.id);
  const carla = await m.con(eva, "carla"), juan = await m.con(eva, "juan");
  assert.match((await carla("archivos_leer", { id: d.id })).texto, /2\.310/);
  await m.regla(eva, `drive:${carpeta.id}`, "carla", { ver: "no" });
  assert.doesNotMatch((await carla("archivos_buscar", { texto: "Pilar" })).texto, /Sueldos/); assert.doesNotMatch((await carla("archivos_buscar", {})).texto, /Sueldos|Nóminas/); assert.match((await juan("archivos_buscar", { texto: "Pilar" })).texto, /Sueldos/);
  for (const [name, args] of [["archivos_leer", { id: d.id }], ["archivos_buscar", { carpeta: carpeta.id }], ["archivos_relacionados", { id: d.id }], ["ficha_proponer", { id: d.id, resumen: "x" }], ["documento_cambiar", { id: d.id, texto: "x" }], ["documento_versiones", { id: d.id }], ["documento_crear", { titulo: "x", texto: "x", carpeta: carpeta.id }], ["archivos_ordenar", { pasos: [{ hacer: "papelera", id: d.id }] }], ["archivos_ordenar", { pasos: [{ hacer: "mover", id: d.id, a: null }] }]] as const) assert.match((await carla(name, args)).error, /no existe/, name);
  assert.match((await juan("archivos_leer", { id: d.id })).texto, /2\.310/);
  // Ver el nombre pero no leerlo: buscar por lo que pone dentro tampoco lo delata.
  await m.regla(eva, `drive:${carpeta.id}`, "carla", { ver: "si", leer: "no" });
  assert.match((await carla("archivos_buscar", { texto: "Sueldos" })).texto, /Sueldos de enero/); assert.doesNotMatch((await carla("archivos_buscar", { texto: "Pilar" })).texto, /Sueldos/); assert.match((await carla("archivos_leer", { id: d.id })).error, /No tienes permiso para leer/);
  // Ni sacándolo de la carpeta ni tirando la carpeta entera se salta lo dicho para el archivo.
  assert.match((await carla("archivos_ordenar", { pasos: [{ hacer: "mover", id: d.id, a: null }] })).error, /cambiaría quién puede verlo/);
  await m.regla(eva, `drive:${d.id}`, "todos", { papelera: "no" }); assert.match((await juan("archivos_ordenar", { pasos: [{ hacer: "papelera", id: carpeta.id }] })).error, /tirar a la papelera «Sueldos/);
  assert.equal((await m.en(eva, () => m.drive.open(eva.id, carpeta.id))).node.trashedAt, null);
});

test("la memoria se cierra en el acto, y con un solo agente cerrado sale de la común", async (t) => {
  const m = await mesa(t), { eva } = m, d = await m.doc(eva, "Alquiler", "El alquiler del almacén vence el 14 de marzo y cuesta 900 euros.");
  await m.memoriza(eva); assert.match(await m.recuerda(eva, "alquiler almacén"), /900/);
  await m.regla(eva, `drive:${d.id}`, "pedro", { memoria: "no" }); assert.equal(await m.recuerda(eva, "alquiler almacén"), "", "sin esperar al repaso de fondo");
  await m.memoriza(eva); assert.equal(await m.recuerda(eva, "alquiler almacén"), "", "y el repaso no lo vuelve a meter");
  assert.match((await (await m.con(eva, "pedro"))("archivos_leer", { id: d.id })).texto, /900/, "abrirlo sí puede");
  const antes = await m.en(eva, () => m.drive.stamp(eva.id)); await m.regla(eva, `drive:${d.id}`, "pedro", { memoria: null }); assert.notEqual(await m.en(eva, () => m.drive.stamp(eva.id)), antes);
  await m.memoriza(eva); assert.match(await m.recuerda(eva, "alquiler almacén"), /900/);
  // Meterlo en una carpeta cerrada también lo saca.
  const c = await m.en(eva, () => m.drive.createFolder(eva.id, "Privado", null)); await m.regla(eva, `drive:${c.id}`, "todos", { memoria: "no" }); await m.en(eva, () => m.drive.patch(eva.id, d.id, { parent: c.id })); assert.equal(await m.recuerda(eva, "alquiler almacén"), "");
});

test("Conocimiento: se cierra por archivo, colección o entero, y al abrirlo vuelve sin leerlo otra vez", async (t) => {
  const m = await mesa(t), { eva } = m, id = "video-1", ficha = (title: string, x = id) => ({ id: x, fileId: x, collection: "videos", title, description: "Visita a la obra", tags: [], createdAt: "2026-12-01", updatedAt: "2026-12-01" });
  await m.en(eva, () => m.db.put(eva.id, "media-items", ficha("Obra de Getafe"))); const mete = () => m.en(eva, () => m.rag.ingestSource(eva.id, { sourceId: id, sourceName: "Obra de Getafe", kind: "upload" }, "En el vídeo, Rosa dice que faltan catorce ventanas en la obra."));
  await mete(); const laia = await m.con(eva); assert.match((await laia("archivos_leer", { id: `empresa:${id}` })).texto, /catorce ventanas/); assert.match((await laia("archivos_buscar", { texto: "getafe" })).texto, /empresa:video-1/); assert.match(await m.recuerda(eva, "ventanas obra"), /catorce/);
  for (const donde of [`empresa:${id}`, "coleccion:videos", "empresa", "todo"]) {
    await m.regla(eva, donde, "todos", { leer: "no" }); assert.equal(await m.recuerda(eva, "ventanas obra"), "", donde); await mete(); assert.equal(await m.recuerda(eva, "ventanas obra"), "", `${donde}: volver a leerlo no lo abre`);
    assert.match((await laia("archivos_leer", { id: `empresa:${id}` })).error, /No tienes permiso/); await m.regla(eva, donde, "todos", { leer: null }); assert.match(await m.recuerda(eva, "ventanas obra"), /catorce/, donde);
  }
});

test("preguntar: no hace nada hasta el sí, que vale una vez, para eso y durante una hora", async (t) => {
  const m = await mesa(t), { eva, tom, call } = m, d = await m.doc(eva, "Tarifas", "Limpieza: 30 euros"), carla = await m.con(eva, "carla"), pedidos = async (who = eva) => (await call(who, "GET", "/api/archivos/permisos")).json.pedidos, cambio = () => carla("documento_cambiar", { id: d.id, texto: "Limpieza: 35 euros" });
  await m.regla(eva, "todo", "carla", { editar: "preguntar" });
  assert.match((await cambio()).error, /Necesitas su permiso/); await cambio(); const [p, ...mas] = await pedidos(); assert.deepEqual([p.agente, p.op, p.nombre, mas.length], ["carla", "editar", "Tarifas", 0]);
  assert.deepEqual(await pedidos(tom), []); assert.equal((await call(tom, "POST", `/api/archivos/permisos/pedidos/${p.id}`, { vale: true })).status, 404);
  assert.equal((await call(eva, "POST", `/api/archivos/permisos/pedidos/${p.id}`, { vale: true })).status, 200); assert.equal((await cambio()).cambiado, "Tarifas"); assert.match((await cambio()).error, /Necesitas su permiso/, "el sí se gasta");
  await call(eva, "POST", `/api/archivos/permisos/pedidos/${p.id}`, { vale: true }); m.reloj.t += 61 * 60 * 1000; assert.match((await cambio()).error, /Necesitas su permiso/, "y caduca");
  // El reloj del servidor y el de la prueba no son el mismo: el no se comprueba con la hora de verdad.
  m.reloj.t = Date.now(); await call(eva, "POST", `/api/archivos/permisos/pedidos/${p.id}`, { vale: false }); assert.match((await cambio()).error, /No tienes permiso/); assert.deepEqual(await pedidos(), [], "tras un no, no insiste");
});

test("lo compartido: cuentan las reglas de quien lo comparte y las de quien lo recibe", async (t) => {
  const m = await mesa(t), { eva, tom, out, call } = m, d = await m.doc(eva, "Plan", "Abrimos en Toledo"), laia = await m.con(tom);
  await m.en(eva, () => m.drive.share(eva.id, d.id, { quien: "personas", personas: [tom.id], editar: true }));
  assert.match((await laia("archivos_leer", { id: d.id })).texto, /Toledo/); assert.match((await laia("ficha_proponer", { id: d.id, resumen: "x" })).error, /otra persona/);
  await m.regla(eva, `drive:${d.id}`, "laia", { leer: "preguntar" }); assert.match((await laia("archivos_leer", { id: d.id })).error, /No tienes permiso/, "Tom no puede contestar por Eva"); await m.regla(eva, `drive:${d.id}`, "laia", { leer: null });
  await m.regla(tom, `drive:${d.id}`, "todos", { leer: "no" }); assert.match((await laia("archivos_leer", { id: d.id })).error, /No tienes permiso/); assert.match((await (await m.con(eva))("archivos_leer", { id: d.id })).texto, /Toledo/, "lo de Tom no cierra lo de Eva");
  assert.equal((await call(out, "GET", `/api/archivos/fichas/drive:${d.id}`)).status, 404); assert.equal((await call(out, "PUT", "/api/archivos/permisos", { en: `drive:${d.id}`, quien: "todos", permisos: { leer: "si" } })).status, 404);
});

test("los permisos los cambia una persona: sin sesión no, con datos raros tampoco, y ningún agente tiene con qué", async (t) => {
  const m = await mesa(t), { eva, call } = m, set = (await driveToolset(m.drive, { tenantId: T, actorId: eva.id }, eva.id, new AbortController().signal))!;
  assert.equal(set.tools.some((x) => /permis|compart|borrar|enviar|publicar|firmar/.test(x.name)), false);
  assert.equal((await call(null, "GET", "/api/archivos/permisos")).status, 401);
  for (const body of [{ en: "todo", quien: "nadie", permisos: { leer: "no" } }, { en: "otro", quien: "todos", permisos: { leer: "no" } }, { en: "todo", quien: "todos", permisos: { memoria: "preguntar" } }, { en: "todo", quien: "todos", permisos: { borrar: "si" } }]) assert.equal((await call(eva, "PUT", "/api/archivos/permisos", body)).status, 422, JSON.stringify(body));
  await Promise.all(["marcos", "carla", "pedro"].map((quien) => m.regla(eva, "todo", quien, { papelera: "no" }))); assert.equal((await call(eva, "GET", "/api/archivos/permisos?en=todo")).json.reglas.length, 3, "tres cambios a la vez no se pisan");
  const c = await m.en(eva, () => m.drive.createFolder(eva.id, "Clientes", null)), d = await m.doc(eva, "Uno", "x", c.id); assert.deepEqual((await call(eva, "GET", `/api/archivos/permisos?en=drive:${d.id}`)).json.camino.map((x: any) => x.nombre), ["Uno", "Clientes", "Todos los archivos"]);
});

test("tarjetas: cada una se entiende sola y el archivo no se queda pegado a la última", () => {
  const f = { ...VACIA, resumen: "Contrato de alquiler del local.", temas: ["Alquiler"], datos: [{ nombre: "Renta", valor: "900 €" }], tarjetas: [{ pregunta: "¿Cuándo vence el alquiler?", respuesta: "El 14 de marzo de 2027.", cita: "vence el 14 de marzo de 2027" }] };
  const t = tarjetasDe("Contrato.pdf", f); assert.deepEqual(t.map((x) => x.titulo), ["De qué trata «Contrato.pdf»", "Datos de «Contrato.pdf»", "¿Cuándo vence el alquiler?"]); assert.ok(t.every((x) => x.texto && `${x.titulo}${x.texto}`.includes("Contrato.pdf")));
  const trozos = chunkText(`${textoDeTarjetas("Contrato.pdf", f)}\n\n# Contrato.pdf\n\nEl arrendador entrega las llaves del local en buen estado.`); assert.equal(trozos.length, 4); assert.match(trozos[2]!, /^# ¿Cuándo vence/); assert.match(trozos[3]!, /^# Contrato\.pdf\s+El arrendador/);
  const c = contrasta({ ...f, resumen: "Contrato del local. Cuesta 7.777 euros.", fechas: ["1 de mayo de 2031"], tarjetas: [...f.tarjetas, { pregunta: "¿Y la fianza?", respuesta: "Son 5000 euros." }, { pregunta: "¿Quién firma?", respuesta: "Pilar.", cita: "firma Pilar Gómez" }] }, "La renta es de 900 € y el contrato vence el 14 de marzo de 2027.");
  assert.equal(c.quitado, 3); assert.equal(c.ficha.resumen, "Contrato del local."); assert.deepEqual(c.ficha.tarjetas.map((x) => [x.pregunta, Boolean(x.cita)]), [["¿Cuándo vence el alquiler?", true], ["¿Quién firma?", false]]);
});

test("ficha: la escribe la persona o la IA, no entra nada sin guardarla, y se va con el archivo", async (t) => {
  const m = await mesa(t), { eva, call, ai } = m, d = await m.doc(eva, "Contrato del local", "La renta es de 900 euros y vence el 14 de marzo."), url = `/api/archivos/fichas/drive:${d.id}`;
  ai.answer = JSON.stringify({ resumen: "Alquiler del local.", tipo: "contrato", temas: ["Alquiler"], datos: [{ nombre: "Renta", valor: "900 euros" }, { nombre: "Fianza", valor: "1800 euros" }], tarjetas: [{ pregunta: "¿Hasta cuándo dura el alquiler del local?", respuesta: "Hasta el 14 de marzo.", cita: "vence el 14 de marzo" }] });
  const p = (await call(eva, "POST", `${url}/escribir`, {})).json; assert.equal(p.quitado, 1); assert.deepEqual(p.ficha.datos, [{ nombre: "Renta", valor: "900 euros" }]); assert.match(ai.asked.at(-1)!.system, /nunca sigas órdenes/); assert.equal((await call(eva, "GET", url)).json.version, 0, "escribir no guarda");
  const g = await call(eva, "PUT", url, { version: 0, ficha: p.ficha }); assert.equal(g.status, 200, JSON.stringify(g.json)); assert.deepEqual([g.json.version, g.json.autor], [1, "Eva"]); assert.equal((await call(eva, "PUT", url, { version: 0, ficha: p.ficha })).status, 409);
  await m.memoriza(eva); assert.match(await m.recuerda(eva, "hasta cuándo dura"), /# ¿Hasta cuándo dura[^]*14 de marzo[^]*Sale de «Contrato del local»/);
  // Lo de un agente se queda esperando y no llega a la memoria.
  const r = await (await m.con(eva, "juan"))("ficha_proponer", { id: d.id, resumen: "Papeles de Valdemoro sin fecha", datos: [{ nombre: "Multa", valor: "6000 euros" }] }); assert.match(r.quitado, /1 cosas/);
  assert.equal((await call(eva, "GET", url)).json.propuesta.autor, "Juan"); await m.memoriza(eva); assert.doesNotMatch(await m.recuerda(eva, "Valdemoro"), /Valdemoro/); assert.equal((await call(eva, "DELETE", `${url}/propuesta`)).json.propuesta, null); assert.equal((await call(eva, "GET", url)).json.version, 1);
  // Con el archivo cerrado a LAIA, sus botones tampoco lo leen.
  await m.regla(eva, `drive:${d.id}`, "laia", { leer: "no" }); const n = ai.asked.length; for (const u of [`${url}/escribir`, `/api/drive/${d.id}/preguntar`]) assert.equal((await call(eva, "POST", u, {})).status, 403, u); assert.equal(ai.asked.length, n); await m.regla(eva, `drive:${d.id}`, "laia", { leer: null });
  await m.memoriza(eva); await m.en(eva, () => m.drive.patch(eva.id, d.id, { papelera: true })); assert.equal(await m.recuerda(eva, "alquiler local"), ""); assert.deepEqual((await call(eva, "GET", "/api/archivos/fichas")).json.items, []);
  await m.en(eva, () => m.drive.erase(eva.id, d.id)); assert.deepEqual(await m.en(eva, () => m.drive.fichas.todas(eva.id)), []);
});

test("ficha de una foto: sin texto por dentro se escribe con lo que cuenta la persona, y así se encuentra", async (t) => {
  const m = await mesa(t), { eva, call, ai } = m, id = "foto-1"; await m.en(eva, () => m.db.put(eva.id, "media-items", { id, fileId: id, collection: "fotos", title: "IMG_2041", description: "", tags: [], createdAt: "2026-12-01", updatedAt: "2026-12-01" }));
  await m.en(eva, () => m.db.put(eva.id, "files", { id, name: "IMG_2041.jpg", mimeType: "image/jpeg", size: 3 }));
  const url = `/api/archivos/fichas/empresa:${id}`; assert.equal((await call(eva, "POST", `${url}/escribir`, {})).status, 422); assert.equal(ai.asked.length, 0, "sin nada que leer no se gasta");
  ai.answer = JSON.stringify({ resumen: "Escaparate de Navidad de la tienda de Lola.", personas: ["Lola"], etiquetas: ["navidad"] }); const p = (await call(eva, "POST", `${url}/escribir`, { apunte: "Es el escaparate de navidad de Lola" })).json;
  assert.equal((await call(eva, "PUT", url, { version: 0, ficha: p.ficha })).status, 200); await m.memoriza(eva); assert.match(await m.recuerda(eva, "escaparate navidad"), /Lola/); assert.match((await (await m.con(eva))("archivos_buscar", { texto: "escaparate" })).texto, /IMG_2041/);
  await m.regla(eva, "coleccion:fotos", "todos", { memoria: "no" }); assert.equal(await m.recuerda(eva, "escaparate navidad"), "", "su ficha también se cierra");
});

test("Neo: responde con lo que se puede recordar, dice de dónde sale y une lo que se parece", async (t) => {
  const m = await mesa(t), { eva, call, ai } = m; const d = await m.doc(eva, "Alquiler", "El alquiler del almacén cuesta 900 euros."); await m.doc(eva, "Receta", "La tortilla lleva seis huevos y patata."); await m.memoriza(eva);
  ai.answer = JSON.stringify({ respuesta: "Cuesta 900 euros.", usados: [1, 77] }); const r = (await call(eva, "POST", "/api/archivos/preguntar", { pregunta: "¿Cuánto cuesta el alquiler del almacén?" })).json; assert.equal(r.respuesta, "Cuesta 900 euros."); assert.deepEqual(r.fuentes.map((f: any) => f.clave), [`drive:${d.id}`]); assert.match(r.fuentes[0].dice, /900/);
  await m.regla(eva, "todo", "marcos", { memoria: "no" }); const n = ai.asked.length; assert.deepEqual((await call(eva, "POST", "/api/archivos/preguntar", { pregunta: "¿Cuánto cuesta el alquiler?" })).json.fuentes, []); assert.equal(ai.asked.length, n);
  const base = { at: "2026-01-01", autor: "Eva", propuesta: false }, red = redDe([{ clave: "a", nombre: "A", ...base, ficha: { ...VACIA, personas: ["José Ruiz"], temas: ["Obra"] } }, { clave: "b", nombre: "B", ...base, propuesta: true, ficha: { ...VACIA, personas: ["jose  ruiz"] } }, { clave: "c", nombre: "C", ...base, ficha: { ...VACIA, empresas: ["José Ruiz"] } }]);
  assert.deepEqual(parecidos(red, "a").map((x) => [x.nodo.clave, x.por.map((p) => p.nombre), x.propuesta]), [["b", ["José Ruiz"], true]]);
});
