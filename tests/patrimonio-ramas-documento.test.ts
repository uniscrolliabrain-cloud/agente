// RAMAS_DOCUMENTOS_TEST_V1 - pruebas de las ramas de un documento: el formato y las fotos no se pierden al unir.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fromMarkdown, type Doc, type DocNode, type Mark } from "../apps/server/src/espacio/documento.ts";
import { aBloques, deBloques, deDoc, docDe, reponer } from "../apps/server/src/patrimonio/documentos.ts";
import { setup } from "./helpers/espacio.ts";

const t = (text: string, ...m: ("bold" | "underline")[]): DocNode => ({ type: "text", text, ...(m.length ? { marks: m.map((type) => ({ type }) as Mark) } : {}) }), p = (...content: DocNode[]): DocNode => ({ type: "paragraph", content });
const FOTO: DocNode = { type: "image", attrs: { src: "data:image/png;base64,iVBORw0KGgo=", alt: "Fachada" } };
const CELDA = (text: string, colspan = 1): DocNode => ({ type: "tableCell", attrs: { colspan, rowspan: 1 }, content: [p(t(text))] });
const RICO: Doc = { type: "doc", content: [{ type: "heading", attrs: { level: 1 }, content: [t("Contrato")] }, p(t("Precio: 100 euros.", "bold")), p(t("Firma en Madrid.")), p(t("Plazo: un mes.", "underline")), FOTO, { type: "table", content: [{ type: "tableRow", content: [CELDA("Total", 2)] }, { type: "tableRow", content: [CELDA("A"), CELDA("B")] }] }, { type: "paragraph" }, p(t("Fin."))] };
const cambia = (d: Doc, de: string, a: string): Doc => JSON.parse(JSON.stringify(d).replace(de, a)) as Doc;

test("un documento con subrayado, fotos y celdas unidas va y vuelve igual; uno sencillo se guarda solo como texto", () => {
  assert.deepEqual(docDe(deDoc(RICO)), RICO); assert.deepEqual(docDe(deBloques(aBloques(deDoc(RICO)))), RICO);
  const sencillo = fromMarkdown("# Hola\n\nUno **dos**\n\n- a\n- b"); assert.equal(deDoc(sencillo).doc, undefined); assert.deepEqual(docDe(deDoc(sencillo)), sencillo);
});
test("un texto nuevo sobre un documento con formato solo cambia lo que toca", () => {
  const nuevo = reponer(RICO, deDoc(RICO).texto.replace("100", "120").replace("Fin.", "Fin.\n\nPosdata."));
  assert.equal(JSON.stringify(nuevo).includes('"underline"'), true); assert.equal(nuevo.content.some((n) => n.type === "image"), true); assert.equal(JSON.stringify(nuevo).includes('"colspan":2'), true); assert.match(deDoc(nuevo).texto, /120 euros[\s\S]*Fin\.\n\nPosdata\.$/);
});
test("al unir ramas en un documento con subrayado, foto y tabla no se pierde nada, y otra persona no las ve", async (ctx) => {
  const s = await setup(ctx), { boss, eva } = s, op = async (que: string, d: object, who = boss, status = 200) => { const r = await s.call(who, "POST", `/api/patrimonio/hacer/${que}`, d); assert.equal(r.status, status, `${que}: ${JSON.stringify(r.json)}`); return r.json; };
  const n = (await s.call(boss, "POST", "/api/drive/documentos", { nombre: "Contrato", carpeta: null, doc: RICO })).json, clave = `archivo:drive:${n.id}`, lee = async () => (await s.call(boss, "GET", `/api/drive/${n.id}/documento`)).json.doc;
  const { repo } = await op("borrador", { nombre: "Contrato", nudos: [clave] }), escribe = async (rama: string, de: string, a: string) => { await op("rama_abrir", { repo, nombre: rama }); const c = (await op("rama_leer", { repo, rama })).cosas[0].contenido; assert.equal(c.doc, undefined); await op("rama_escribir", { repo, rama, clave, nombre: "Contrato", texto: c.texto.replace(de, a) }); };
  await escribe("precio", "100", "120"); await escribe("plazo", "un mes", "dos meses"); assert.deepEqual(await lee(), RICO, "escribir en una rama no toca el original");
  const aprueba = async (rama: string) => { const { propuesta } = await op("proponer", { repo, rama, titulo: rama }), v = await op("propuesta", { id: propuesta }), r = await s.call(boss, "POST", `/api/patrimonio/propuestas/${encodeURIComponent(propuesta)}/decision`, { decision: "aprobar", revision: v.revision }); assert.equal(r.json.estado, "fusionada", JSON.stringify(r.json)); };
  const conPrecio = cambia(RICO, "100", "120"); await aprueba("precio"); assert.deepEqual(await lee(), conPrecio);
  await aprueba("plazo"); const fin = await lee(); assert.deepEqual(fin.content.filter((_: unknown, i: number) => i !== 3), conPrecio.content.filter((_, i) => i !== 3), "lo que no se tocó sigue igual"); assert.match(JSON.stringify(fin.content[3]), /dos meses/);
  await op("rama_leer", { repo, rama: "precio" }, eva, 404);
});
