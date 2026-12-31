import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { getSchema } from "@tiptap/react";
import type { DriveItem, DriveList } from "../src/api/espacio";
import { MI_ESPACIO } from "../src/components/mi-espacio";
import { demoSpace } from "../src/demo/espacio";
import { isSpaceConnected } from "../src/lib/connected-spaces";
import { extensions, tidy, webLink } from "../src/workspaces/drive-v1/editor";
import { dayOf, freshName, lookOf, sizeOf, sorted, valeComoVersion } from "../src/workspaces/drive-v1/modelo";
import { fotoDe, NOMBRES, porTemas, temasDe } from "../src/workspaces/drive-v1/temas";
import { docSchema, fromMarkdown } from "../../server/src/espacio/documento";

test("los archivos se nombran, miden y ordenan como los contaría una persona", () => {
  assert.equal(sizeOf(0), "0 bytes"); assert.equal(sizeOf(1536), "2 KB"); assert.equal(sizeOf(5 * 1024 ** 3), "5 GB"); assert.equal(sizeOf(1.5 * 1024 ** 2), "1,5 MB");
  assert.equal(freshName("Plan", ["plan", "Plan 2"]), "Plan 3"); assert.equal(freshName("Plan", []), "Plan");
  const n = (name: string, kind = "archivo") => ({ name, kind } as DriveItem); assert.deepEqual(sorted([n("Foto 10"), n("Foto 2"), n("Zeta", "carpeta")]).map((x) => x.name), ["Zeta", "Foto 2", "Foto 10"]);
  assert.equal(lookOf({ kind: "archivo", mime: "image/svg+xml" }), "otro", "un SVG no se pinta"); assert.equal(lookOf({ kind: "archivo", mime: "text/html" }), "otro"); assert.equal(lookOf({ kind: "documento", mime: "" }), "documento");
  const now = new Date(2026, 11, 25, 12); assert.match(dayOf(new Date(2026, 11, 25, 9, 5).toISOString(), now), /^hoy, 0?9:05$/); assert.equal(dayOf(new Date(2026, 11, 24, 23).toISOString(), now), "ayer"); assert.match(dayOf(new Date(2025, 0, 2).toISOString(), now), /2025/);
});
test("los enlaces de un documento solo van a sitios normales", () => {
  assert.equal(webLink("agntia.example/a"), "https://agntia.example/a"); assert.equal(webLink("a@b.example"), "mailto:a@b.example"); assert.equal(webLink(" https://a.example "), "https://a.example");
  for (const bad of ["", "hola", "javascript:alert(1)", "data:text/html,x", "a b.example"]) assert.equal(webLink(bad), null, bad);
});
test("el editor y el servidor entienden el mismo documento", () => {
  const doc = fromMarkdown("# Uno\n\nTexto **fuerte** *suave* ~~no~~ `x` [web](https://a.example)\n\n> cita\n\n1. a\n   - b\n\n---\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```\ncódigo\n```"), schema = getSchema(extensions());
  const node = schema.nodeFromJSON(doc); node.check(); assert.deepEqual(docSchema.parse(tidy(node.toJSON())), doc);
});
test("las pantallas nuevas están conectadas y la demo no llama a la red", () => {
  assert.ok(isSpaceConnected("drive") && isSpaceConnected("perfil"));
  assert.deepEqual(MI_ESPACIO.map((x) => x.id), ["drive", "docs", "hojas", "pdf", "correo"]); for (const { id, label } of MI_ESPACIO) assert.ok(isSpaceConnected(id), label);
  const at = (path: string) => new URL(path, "http://demo.local"), list = demoSpace("GET", at("/api/drive"), {}) as DriveList; assert.equal(list.items.length, 3);
  const only = (vista: string) => (demoSpace("GET", at(`/api/drive?vista=${vista}`), {}) as DriveList).items.map((n) => n.name); assert.deepEqual(only("documentos"), ["Propuesta para Clínica Ruiz"], "aunque esté dentro de una carpeta"); assert.deepEqual(only("pdf"), ["Factura marzo.pdf"]);
  const made = demoSpace("POST", at("/api/drive/documentos"), { nombre: "Nuevo", carpeta: null }) as DriveItem; assert.equal((demoSpace("PUT", at(`/api/drive/${made.id}/documento`), { doc: { type: "doc", content: [] } }) as { versionDoc: number }).versionDoc, 2);
  demoSpace("PATCH", at(`/api/drive/${made.id}`), { papelera: true }); assert.equal((demoSpace("GET", at("/api/drive?vista=papelera"), {}) as DriveList).items[0]!.id, made.id);
  assert.throws(() => demoSpace("POST", at("/api/drive/pedir"), {}), /demo/);
});
test("una versión nueva es del mismo tipo y de hasta 100 MB", () => {
  const f = (name: string, size = 10) => ({ name, size });
  assert.equal(valeComoVersion("Foto.JPG", f("otra.jpeg")), ""); assert.equal(valeComoVersion("sin punto", f("tampoco")), "");
  assert.match(valeComoVersion("Foto.jpg", f("nota.pdf")), /mismo tipo: \.jpg/); assert.match(valeComoVersion("a.mp4", f("b.mp4", 101 * 1024 * 1024)), /100 MB/); assert.match(valeComoVersion("a.txt", f("a.txt", 0)), /vacío/);
});
test("cada archivo sin foto propia recibe una de su tema, siempre la misma", () => {
  const f = (name: string, mime = "application/pdf", kind: DriveItem["kind"] = "archivo") => ({ id: "a1", name, mime, kind });
  const tema = (name: string, mime?: string, kind?: DriveItem["kind"]) => temasDe(f(name, mime, kind))[0];
  assert.deepEqual(["Factura marzo.pdf", "Reunión del lunes.docx", "Diseño nuevo.pdf", "Contrato alquiler piso.pdf"].map((x) => tema(x)), ["facturas", "reuniones", "creatividad", "contratos"]);
  assert.equal(tema("abc.csv", "text/csv"), "datos"); assert.equal(tema("Capítulo", "", "documento"), "documentos"); assert.equal(tema("x.zip", "application/zip"), "archivos"); assert.equal(tema("x.mp3", "audio/mpeg"), "sonidos");
  assert.equal(tema("Actualizar.pdf"), "documentos", "«acta» solo si es la palabra entera");
  const hay = porTemas({ "./fotos/facturas-01.webp": "a", "./fotos/facturas-02.webp": "b", "./fotos/documentos-01.webp": "c", "./fotos/sin-numero.webp": "z" });
  assert.deepEqual(hay, { documentos: ["c"], facturas: ["a", "b"] }); assert.ok(["a", "b"].includes(fotoDe(f("Factura.pdf"), hay)!)); assert.equal(fotoDe(f("Factura.pdf"), hay), fotoDe(f("Factura.pdf"), hay));
  const fotos = Object.keys(porTemas(Object.fromEntries(readdirSync(new URL("../src/workspaces/drive-v1/fotos/", import.meta.url)).map((x) => [x, x])))); assert.deepEqual(fotos.filter((x) => !NOMBRES.includes(x)), [], "una foto de un tema que no existe no saldría nunca");
  assert.equal(fotoDe(f("Viaje.pdf"), hay), "c", "un tema aún sin fotos cae en lo general"); assert.equal(fotoDe(f("x.pdf"), {}), null);
});
