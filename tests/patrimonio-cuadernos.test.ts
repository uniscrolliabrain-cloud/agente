// CUADERNOS_V1 - pruebas de exportar conversaciones (Markdown, JSON y HTML), convertirlas en proyectos o trozos para un departamento, sacar lo importante con citas, partir archivos en cuadernos por trozos y reorganizar lo de un cliente como wiki y mapa.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { revisaVigias } from "../apps/server/src/patrimonio/vigias.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { setup } from "./helpers/espacio.ts";

async function charlaDe(s: Awaited<ReturnType<typeof setup>>, who: { id: string }, titulo: string) {
  const creado = await s.call(who, "POST", "/api/threads", { title: titulo });
  assert.equal(creado.status, 201, JSON.stringify(creado.json));
  const id = (creado.json as { id: string }).id;
  const puesto = await s.call(who, "PUT", `/api/threads/${id}`, {
    messages: [
      { id: "m1", role: "user", content: "Hola, hablamos del cliente Mayor." },
      { id: "m2", role: "assistant", content: "La propuesta cuesta 1200 euros al mes." },
      { id: "m3", role: "user", content: "Decidimos presentarla el viernes." },
    ],
  });
  assert.equal(puesto.status, 200, JSON.stringify(puesto.json));
  return id;
}
const charla = (s: Awaited<ReturnType<typeof setup>>, titulo: string) => charlaDe(s, s.boss, titulo);

test("exportar un chat y llevar un trozo a un proyecto de un departamento", async (t) => {
  const s = await setup(t), id = await charla(s, "Cliente Mayor");
  // Exportar entero, en Markdown y en JSON.
  const md = await s.call(s.boss, "GET", `/api/threads/${id}/export`);
  assert.equal(md.status, 200, JSON.stringify(md.json));
  const exp = md.json as { nombre: string; texto: string; mensajes: number };
  assert.equal(exp.mensajes, 3);
  assert.match(exp.nombre, /\.md$/);
  assert.match(exp.texto, /# Cliente Mayor/);
  assert.match(exp.texto, /1200 euros/);
  const json = await s.call(s.boss, "GET", `/api/threads/${id}/export?formato=json`);
  assert.equal(json.status, 200, JSON.stringify(json.json));
  assert.equal((JSON.parse((json.json as { texto: string }).texto) as { mensajes: unknown[] }).mensajes.length, 3);
  // Solo un trozo y en HTML, como página que abre el navegador.
  const html = await s.call(s.boss, "GET", `/api/threads/${id}/export?formato=html&mensajes=m2,m3`);
  assert.equal(html.status, 200, JSON.stringify(html.json));
  const pag = html.json as { nombre: string; texto: string; mensajes: number };
  assert.match(pag.nombre, /\.html$/);
  assert.equal(pag.mensajes, 2);
  assert.match(pag.texto, /^<!doctype html>/);
  assert.match(pag.texto, /1200 euros/);
  assert.match(pag.texto, /viernes/);
  assert.doesNotMatch(pag.texto, /Hola, hablamos/);
  const faltaMsg = await s.call(s.boss, "GET", `/api/threads/${id}/export?mensajes=no-existe`);
  assert.equal(faltaMsg.status, 422);
  // Un departamento con Eva dentro.
  const dep = await s.call(s.boss, "POST", "/api/patrimonio/hacer/departamento", { nombre: "Ventas", personas: [s.eva.id] });
  assert.equal(dep.status, 200, JSON.stringify(dep.json));
  const depId = (dep.json as { id: string }).id;
  // Solo el trozo m2 y m3, al proyecto compartido con Ventas.
  const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/chat_a_proyecto", { chat: `chat:${id}`, nombre: "Cliente Mayor", mensajes: ["m2", "m3"], ambito: { tipo: "departamento", departamento: depId } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const out = r.json as { proyecto: { id: string; nombre: string }; trozo?: { id: string }; puestos: string[] };
  assert.equal(out.proyecto.nombre, "Cliente Mayor");
  assert.ok(out.trozo, "el trozo se guarda como pieza propia");
  assert.ok(out.puestos.includes(`pieza:${out.trozo!.id}`));
  // Eva, de Ventas, ve el proyecto y el trozo; solo lo elegido.
  const evaVe = await s.call(s.eva, "POST", "/api/patrimonio/hacer/idea", { id: out.proyecto.id });
  assert.equal(evaVe.status, 200, JSON.stringify(evaVe.json));
  const evaTrozo = await s.call(s.eva, "POST", "/api/patrimonio/hacer/idea", { id: out.trozo!.id });
  assert.equal(evaTrozo.status, 200, JSON.stringify(evaTrozo.json));
  const trozo = (evaTrozo.json as { pieza: { texto: string; ambito: { tipo: string } } }).pieza;
  assert.match(trozo.texto, /1200 euros/);
  assert.match(trozo.texto, /viernes/);
  assert.doesNotMatch(trozo.texto, /Hola, hablamos/);
  assert.equal(trozo.ambito.tipo, "departamento");
  // Tom no está en Ventas: no lo ve.
  const tom = await s.call(s.tom, "POST", "/api/patrimonio/hacer/idea", { id: out.proyecto.id });
  assert.equal(tom.status, 404);
});

test("conversación entera a proyecto, sacar lo importante con citas y exportar la pieza", async (t) => {
  const s = await setup(t), id = await charla(s, "Cliente Mayor");
  // Entera y personal: se guarda la dirección del chat, no una copia.
  const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/chat_a_proyecto", { chat: `chat:${id}`, nombre: "Hilo entero" });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const out = r.json as { proyecto: { id: string }; trozo?: unknown; puestos: string[] };
  assert.ok(out.puestos.includes(`chat:${id}`));
  assert.equal(out.trozo, undefined);
  // Sacar lo importante: el modelo falso cita una frase que está en el chat.
  s.ai.answer = JSON.stringify({ cosas: [{ clave: "c1", clase: "decision", nombre: "Presentar la propuesta el viernes", texto: "Se presentará el viernes.", cita: "Decidimos presentarla el viernes.", definicion: "", alias: [], responsable: "", fecha: "", motivo: "", alternativas: [] }], uniones: [] });
  const r2 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/chat_a_proyecto", { chat: `chat:${id}`, nombre: "Hilo entero", sacar: true });
  assert.equal(r2.status, 200, JSON.stringify(r2.json));
  const out2 = r2.json as { propuestas: { id: string; clase: string }[]; proyecto: { id: string } };
  assert.equal(out2.propuestas.length, 1);
  assert.equal(out2.propuestas[0]!.clase, "decision");
  // Exportar por la operación del patrimonio: chat y proyecto en Markdown.
  const exp = await s.call(s.boss, "POST", "/api/patrimonio/hacer/exportar", { nudo: `chat:${id}` });
  assert.equal(exp.status, 200, JSON.stringify(exp.json));
  assert.match((exp.json as { texto: string }).texto, /Cliente Mayor/);
  const piezaMd = await s.call(s.boss, "POST", "/api/patrimonio/hacer/exportar", { nudo: `pieza:${out2.proyecto.id}` });
  assert.equal(piezaMd.status, 200, JSON.stringify(piezaMd.json));
  assert.match((piezaMd.json as { texto: string }).texto, /# Hilo entero/);
  const piezaHtml = await s.call(s.boss, "POST", "/api/patrimonio/hacer/exportar", { nudo: `pieza:${out2.proyecto.id}`, formato: "html" });
  assert.equal(piezaHtml.status, 200, JSON.stringify(piezaHtml.json));
  assert.match((piezaHtml.json as { nombre: string }).nombre, /\.html$/);
  assert.match((piezaHtml.json as { texto: string }).texto, /<h1>Hilo entero<\/h1>/);
  // Un trozo no puede usar como prueba una frase de otro mensaje que no se eligió.
  s.ai.answer = JSON.stringify({ cosas: [{ clave: "c1", clase: "decision", nombre: "Otra decisión que no está en el trozo", texto: "x", cita: "La propuesta cuesta 1200 euros al mes.", definicion: "", alias: [], responsable: "", fecha: "", motivo: "", alternativas: [] }], uniones: [] });
  const r3 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/chat_a_proyecto", { chat: `chat:${id}`, nombre: "Trozo pequeño", mensajes: ["m3"], sacar: true });
  assert.equal(r3.status, 200, JSON.stringify(r3.json));
  const out3 = r3.json as { propuestas: unknown[]; sin_prueba: number };
  assert.equal(out3.propuestas.length, 0);
  assert.equal(out3.sin_prueba, 1);
});

test("partir un archivo en trozos como cuaderno y exportarlo en Markdown", async (t) => {
  const s = await setup(t);
  const par = (texto: string) => ({ type: "paragraph", content: [{ type: "text", text: texto }] }), titulo = (texto: string) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: texto }] });
  const f = await s.call(s.boss, "POST", "/api/drive/documentos", { nombre: "Contrato Mayor", doc: { type: "doc", content: [titulo("Primero"), par("Primer apartado con la idea principal del contrato."), titulo("Segundo"), par("Segundo apartado con las condiciones de pago y los plazos."), titulo("Tercero"), par("Tercer apartado con lo que falta por firma.")] } });
  assert.equal(f.status, 201, JSON.stringify(f.json));
  const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/cuaderno", { archivo: `archivo:drive:${(f.json as { id: string }).id}`, nombre: "Contrato Mayor" });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const out = r.json as { cuaderno: { id: string; nombre: string }; trozos: number; guardados: number };
  assert.equal(out.trozos, 3, "un trozo por apartado");
  assert.equal(out.guardados, out.trozos);
  const idea = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: out.cuaderno.id });
  assert.equal(idea.status, 200, JSON.stringify(idea.json));
  const detalle = idea.json as { pieza: { clase: string; datos: { perspectiva?: string } }; secciones: { titulo: string; dice?: string }[] };
  assert.equal(detalle.pieza.clase, "expediente");
  assert.equal(detalle.pieza.datos.perspectiva, "cuaderno");
  assert.equal(detalle.secciones[0]!.titulo, "Original");
  assert.deepEqual(detalle.secciones.slice(1).map((x) => x.titulo), ["Apartado 1", "Apartado 2", "Apartado 3"]);
  assert.ok(detalle.secciones.slice(1).some((x) => (x.dice ?? "").includes("condiciones de pago")));
  const md = await s.call(s.boss, "POST", "/api/patrimonio/hacer/exportar", { nudo: `pieza:${out.cuaderno.id}` });
  assert.equal(md.status, 200, JSON.stringify(md.json));
  const exp = md.json as { texto: string; nombre: string };
  assert.match(exp.texto, /# Contrato Mayor/);
  assert.match(exp.texto, /condiciones de pago/);
  assert.match(exp.nombre, /\.md$/);
});

test("reorganizar: wiki en apartados y mapa sobre un cliente, sin copiar nada", async (t) => {
  const s = await setup(t), id = await charla(s, "Cliente Mayor");
  const dep = await s.call(s.boss, "POST", "/api/patrimonio/hacer/departamento", { nombre: "Ventas", personas: [s.eva.id] });
  assert.equal(dep.status, 200, JSON.stringify(dep.json));
  const depId = (dep.json as { id: string }).id;
  // Lo de un cliente (departamento): wiki de apartados y mapa, compartido con Ventas.
  const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Cliente Mayor", sobre: `departamento:${depId}`, pedido: "Cliente Mayor", forma: "dossier", ambito: { tipo: "departamento", departamento: depId } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const out = r.json as { wiki: { id: string } | null; mapa: { id: string } | null; nudos: number; perspectiva: string };
  assert.ok(out.wiki && out.mapa, "crea la wiki y el mapa");
  assert.equal(out.perspectiva, "dossier");
  assert.ok(out.nudos >= 2, "apunta al chat y al mapa");
  // La wiki es un expediente con apartados: el del mapa y el del chat, por dirección.
  const idea = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: out.wiki!.id });
  assert.equal(idea.status, 200, JSON.stringify(idea.json));
  type Apartado = { titulo: string; cosas: { nudo: string }[]; secciones: Apartado[] };
  const det = idea.json as { pieza: { clase: string; ambito: { tipo: string } }; secciones: Apartado[] };
  assert.equal(det.pieza.clase, "expediente");
  assert.equal(det.pieza.ambito.tipo, "departamento");
  const todos = (ss: Apartado[]): { nudo: string }[] => ss.flatMap((x) => [...x.cosas, ...todos(x.secciones ?? [])]);
  assert.ok(todos(det.secciones).some((c) => c.nudo === `chat:${id}`), "apunta al chat");
  assert.ok(todos(det.secciones).some((c) => c.nudo === `pieza:${out.mapa!.id}`), "el mapa es un apartado");
  // El mapa enseña el chat como algo que está dentro; no lo copia.
  const mapa = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: out.mapa!.id });
  assert.equal(mapa.status, 200, JSON.stringify(mapa.json));
  const nodos = (mapa.json as { pieza: { datos: { mapa?: { nodos: { clase: string; dice: string }[] } } } }).pieza.datos.mapa!.nodos;
  assert.ok(nodos.some((n) => n.clase === "activo" && n.dice === `chat:${id}`));
  // Repetir la misma orden no crea otra wiki ni otro mapa.
  const r2 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Cliente Mayor", sobre: `departamento:${depId}`, pedido: "Cliente Mayor", forma: "dossier", ambito: { tipo: "departamento", departamento: depId } });
  assert.equal(r2.status, 200, JSON.stringify(r2.json));
  assert.equal((r2.json as { wiki: { id: string } }).wiki.id, out.wiki!.id);
  assert.equal((r2.json as { mapa: { id: string } }).mapa.id, out.mapa!.id);
  // Eva, de Ventas, la ve; Tom no.
  const eva = await s.call(s.eva, "POST", "/api/patrimonio/hacer/idea", { id: out.wiki!.id });
  assert.equal(eva.status, 200, JSON.stringify(eva.json));
  const tom = await s.call(s.tom, "POST", "/api/patrimonio/hacer/idea", { id: out.wiki!.id });
  assert.equal(tom.status, 404);
  // Sin nada que juntar, no guarda nada.
  const vacio = await s.call(s.boss, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Nada", pedido: "zzzzqqqq" });
  assert.equal(vacio.status, 422, JSON.stringify(vacio.json));
});

test("exportar un trozo con mensajes sin identificador usa el número del servidor", async (t) => {
  const s = await setup(t);
  const creado = await s.call(s.boss, "POST", "/api/threads", { title: "Sin números" });
  assert.equal(creado.status, 201, JSON.stringify(creado.json));
  const id = (creado.json as { id: string }).id;
  const puesto = await s.call(s.boss, "PUT", `/api/threads/${id}`, {
    messages: [
      { role: "system", content: "No se exporta" },
      { role: "user", content: "Hola sin número" },
      { role: "assistant", content: "Respuesta sin número" },
    ],
  });
  assert.equal(puesto.status, 200, JSON.stringify(puesto.json));
  const r = await s.call(s.boss, "GET", `/api/threads/${id}/export?mensajes=n1,n2`);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const out = r.json as { mensajes: number; texto: string };
  assert.equal(out.mensajes, 2);
  assert.match(out.texto, /Hola sin número/);
  assert.match(out.texto, /Respuesta sin número/);
  assert.doesNotMatch(out.texto, /No se exporta/);
  const mal = await s.call(s.boss, "GET", `/api/threads/${id}/export?mensajes=n0`);
  assert.equal(mal.status, 422);
});

test("reorganizar: se busca por su texto, se rehace con lo nuevo, guarda lo puesto a mano y despierta al vigía", async (t) => {
  const s = await setup(t), id = await charla(s, "Cliente Mayor");
  // Una wiki que resume un chat sin pedido: su texto dice qué hay dentro y se encuentra al buscar.
  const res = await s.call(s.boss, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Resumen", sobre: `chat:${id}`, forma: "dossier" });
  assert.equal(res.status, 200, JSON.stringify(res.json));
  const resWiki = (res.json as { wiki: { id: string } }).wiki;
  const w0 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: resWiki.id });
  assert.match((w0.json as { pieza: { texto: string } }).pieza.texto, /Cliente Mayor/);
  const busq = await s.call(s.boss, "POST", "/api/patrimonio/hacer/buscar", { texto: "Mayor" });
  assert.equal(busq.status, 200, JSON.stringify(busq.json));
  assert.ok((busq.json as { hay: { nudo: string }[] }).hay.some((h) => h.nudo === `pieza:${resWiki.id}`));
  // Una wiki con pedido: queda vigilada.
  const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Cliente Mayor", pedido: "Cliente Mayor", forma: "dossier" });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const out = r.json as { wiki: { id: string; version: number }; mapa: { id: string; version: number }; rehecha: boolean };
  assert.equal(out.rehecha, true);
  // Un nudo puesto a mano en la wiki: se queda al rehacer.
  const mano = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Nota a mano", texto: "Esto lo puse yo", estado: "aceptada" });
  assert.equal(mano.status, 200, JSON.stringify(mano.json));
  const manoId = (mano.json as { id: string }).id;
  const col = await s.call(s.boss, "POST", "/api/patrimonio/hacer/colocar", { pieza: out.wiki.id, nudo: `pieza:${manoId}`, seccion: "Puesto a mano" });
  assert.equal(col.status, 200, JSON.stringify(col.json));
  // Algo nuevo sobre el cliente: el vigía lo ve y rehace la wiki y el mapa.
  const nuevo = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "decision", nombre: "Renovar a Cliente Mayor", texto: "Cliente Mayor renueva el contrato en enero.", estado: "aceptada" });
  assert.equal(nuevo.status, 200, JSON.stringify(nuevo.json));
  const nuevoId = (nuevo.json as { id: string }).id;
  const mirar = (ahora: number) => runInTenantScope({ tenantId: CANONICAL_TENANT_ID, actorId: "prueba" }, () => revisaVigias(s.server.patrimonio, CANONICAL_TENANT_ID, ahora, 12));
  const rv = await mirar(Date.now());
  assert.equal(rv.rehechas, 1, JSON.stringify(rv));
  type Apartado = { titulo: string; cosas: { nudo: string }[]; secciones: Apartado[] };
  const det = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: out.wiki.id });
  const pint = det.json as { pieza: { version: number }; secciones: Apartado[] };
  const nudos = (ss: Apartado[]): string[] => ss.flatMap((x) => [...x.cosas.map((c) => c.nudo), ...nudos(x.secciones ?? [])]);
  assert.ok(pint.pieza.version > out.wiki.version, "la wiki sube de versión");
  assert.ok(nudos(pint.secciones).includes(`pieza:${nuevoId}`), "entra lo nuevo");
  assert.ok(nudos(pint.secciones).includes(`pieza:${manoId}`), "sigue lo puesto a mano");
  assert.ok(pint.secciones.some((x) => x.titulo === "Mapa"), "sigue el apartado del mapa");
  const mapa = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: out.mapa.id });
  const mp = mapa.json as { pieza: { version: number; datos: { mapa?: { nodos: { clase: string; dice: string }[] } } } };
  assert.ok(mp.pieza.version > out.mapa.version, "el mapa sube de versión");
  assert.ok(mp.pieza.datos.mapa!.nodos.some((n) => n.clase === "activo" && n.dice === `pieza:${nuevoId}`), "el mapa enseña lo nuevo");
  // Sin nada nuevo no cambia; pasadas las horas, lo repasa.
  const rv2 = await mirar(Date.now());
  assert.equal(rv2.rehechas, 0, JSON.stringify(rv2));
  assert.equal(rv2.quietas, 2, JSON.stringify(rv2));
  const rv3 = await mirar(Date.now() + 13 * 3_600_000);
  assert.equal(rv3.rehechas, 0, JSON.stringify(rv3));
  assert.equal(rv3.revisadas, 2, JSON.stringify(rv3));
  const det2 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: out.wiki.id });
  assert.equal((det2.json as { pieza: { version: number } }).pieza.version, pint.pieza.version, "sin cambios no sube la versión");
  // En la papelera el vigía no la rehace.
  const tirar = await s.call(s.boss, "POST", "/api/patrimonio/hacer/papelera", { id: out.wiki.id });
  assert.equal(tirar.status, 200, JSON.stringify(tirar.json));
  const rv4 = await mirar(Date.now() + 26 * 3_600_000);
  assert.equal(rv4.rehechas, 0, JSON.stringify(rv4));
  assert.equal(rv4.revisadas, 1, JSON.stringify(rv4));
  assert.equal(rv4.quietas, 1, JSON.stringify(rv4));
});

test("reorganizar: sin permiso para compartir no crea nada", async (t) => {
  const s = await setup(t), id = await charlaDe(s, s.eva, "Cliente Menor");
  assert.ok(id);
  const dep = await s.call(s.boss, "POST", "/api/patrimonio/hacer/departamento", { nombre: "Ventas", personas: [s.eva.id] });
  assert.equal(dep.status, 200, JSON.stringify(dep.json));
  const depId = (dep.json as { id: string }).id;
  // Eva está en Ventas pero no dirige: no puede hacer oficial la wiki para el departamento.
  const r = await s.call(s.eva, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Cliente Menor", pedido: "Cliente Menor", ambito: { tipo: "departamento", departamento: depId } });
  assert.equal(r.status, 403, JSON.stringify(r.json));
  const lista = await s.call(s.eva, "POST", "/api/patrimonio/hacer/ideas", { clases: ["expediente", "mapa"] });
  assert.equal(lista.status, 200, JSON.stringify(lista.json));
  assert.equal((lista.json as { piezas: unknown[] }).piezas.length, 0, "no queda nada a medias");
});
