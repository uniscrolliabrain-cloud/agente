// EL_LIBRO_V1 - convierte una parte del libro en un ebook EPUB, para leerlo en cualquier lector. Sin dependencias: un EPUB es un zip con páginas web.
import { crc32, deflateRawSync } from "node:zlib";
import { PARTES, type PaginaLibro, type ParteId } from "../../../packages/domain/src/libro.ts";

const x = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Las marcas del libro, en web. `a` dice a dónde va un enlace, o nada si esa página no está en el ebook. */
export function enWeb(t: string, a: (id: string) => string | undefined): string {
  const fino = (s: string) => x(s).replace(/\[\[([^|\]]+)\|([^\]]*)\]\]/g, (_, id: string, n: string) => { const h = a(id.replace(/&amp;/g, "&").replace(/&quot;/g, '"')); return h ? `<a href="${h}">${n}</a>` : n; }).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const out: string[] = [], ls = t.split("\n");
  for (let i = 0; i < ls.length;) {
    const l = ls[i]!, junta = (re: RegExp) => { const q: string[] = []; while (i < ls.length && re.test(ls[i]!)) q.push(ls[i++]!); return q; };
    if (/^\s*```/.test(l)) { i++; const q: string[] = []; while (i < ls.length && !/^\s*```/.test(ls[i]!)) q.push(ls[i++]!); i++; out.push(`<pre>${x(q.join("\n"))}</pre>`); }
    else if (/^#{1,6}\s/.test(l)) { out.push(`<h4>${fino(l.replace(/^#+\s*/, ""))}</h4>`); i++; }
    else if (/^\s*[-*]\s/.test(l)) out.push(`<ul>${junta(/^\s*[-*]\s/).map((q) => `<li>${fino(q.replace(/^\s*[-*]\s+/, ""))}</li>`).join("")}</ul>`);
    else if (/^\s*\d+\.\s/.test(l)) out.push(`<ol>${junta(/^\s*\d+\.\s/).map((q) => `<li>${fino(q.replace(/^\s*\d+\.\s+/, ""))}</li>`).join("")}</ol>`);
    else if (/^\|/.test(l)) out.push(`<table>${junta(/^\|/).filter((q) => !/^\|[\s:|-]+\|?$/.test(q)).map((q, n) => `<tr>${q.replace(/^\||\|\s*$/g, "").split("|").map((c) => `<t${n ? "d" : "h"}>${fino(c.trim())}</t${n ? "d" : "h"}>`).join("")}</tr>`).join("")}</table>`);
    else if (/^>/.test(l)) out.push(`<blockquote><p>${fino(junta(/^>/).map((q) => q.replace(/^>\s?/, "")).join(" "))}</p></blockquote>`);
    else if (!l.trim()) i++;
    else { const q = [l]; i++; while (i < ls.length && ls[i]!.trim() && !/^(\s*```|#{1,6}\s|\s*[-*]\s|\s*\d+\.\s|\||>)/.test(ls[i]!)) q.push(ls[i++]!); out.push(`<p>${fino(q.join(" "))}</p>`); }
  }
  return out.join("\n");
}
function zip(archivos: { nombre: string; datos: Buffer; sinApretar?: boolean }[]): Buffer {
  const cuerpo: Buffer[] = [], indice: Buffer[] = []; let sitio = 0;
  for (const { nombre, datos, sinApretar } of archivos) {
    const n = Buffer.from(nombre), z = sinApretar ? datos : deflateRawSync(datos), c = Buffer.alloc(30), i = Buffer.alloc(46), modo = sinApretar ? 0 : 8, suma = crc32(datos) >>> 0;
    c.writeUInt32LE(0x04034b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(0x800, 6); c.writeUInt16LE(modo, 8); c.writeUInt16LE(0x5b9c, 12); c.writeUInt32LE(suma, 14); c.writeUInt32LE(z.length, 18); c.writeUInt32LE(datos.length, 22); c.writeUInt16LE(n.length, 26);
    i.writeUInt32LE(0x02014b50, 0); i.writeUInt16LE(20, 4); i.writeUInt16LE(20, 6); i.writeUInt16LE(0x800, 8); i.writeUInt16LE(modo, 10); i.writeUInt16LE(0x5b9c, 14); i.writeUInt32LE(suma, 16); i.writeUInt32LE(z.length, 20); i.writeUInt32LE(datos.length, 24); i.writeUInt16LE(n.length, 28); i.writeUInt32LE(sitio, 42);
    cuerpo.push(c, n, z); indice.push(i, n); sitio += 30 + n.length + z.length;
  }
  const fin = Buffer.alloc(22), largo = indice.reduce((s, b) => s + b.length, 0); fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(archivos.length, 8); fin.writeUInt16LE(archivos.length, 10); fin.writeUInt32LE(largo, 12); fin.writeUInt32LE(sitio, 16);
  return Buffer.concat([...cuerpo, ...indice, fin]);
}
/** Un capítulo por grupo; los grupos largos se parten para que un lector pequeño pueda con ellos. */
export function epub(paginas: readonly PaginaLibro[], parte: ParteId | "todo", hecho: string): Buffer {
  const nombre = parte === "todo" ? "El libro de Agntia" : `El libro de Agntia · ${PARTES.find((p) => p.id === parte)!.titulo}`, grupos = new Map<string, PaginaLibro[]>();
  for (const p of paginas) { const k = `${PARTES.find((q) => q.id === p.parte)!.titulo} · ${p.grupo}`; (grupos.get(k) ?? grupos.set(k, []).get(k)!).push(p); }
  const caps = [...grupos].flatMap(([titulo, ps]) => Array.from({ length: Math.ceil(ps.length / 40) }, (_, i) => ({ titulo: ps.length > 40 ? `${titulo} (${i + 1})` : titulo, ps: ps.slice(i * 40, i * 40 + 40) }))), sitio = new Map<string, string>();
  caps.forEach((c, i) => c.ps.forEach((p, j) => sitio.set(p.id, `c${i + 1}.xhtml#p${j + 1}`)));
  const hoja = (t: string, b: string) => Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="es" lang="es"><head><title>${x(t)}</title><link rel="stylesheet" type="text/css" href="e.css"/></head><body>${b}</body></html>`);
  const cuando = `${hecho.slice(0, 19)}Z`, partes = caps.map((_, i) => `c${i + 1}`);
  return zip([
    { nombre: "mimetype", datos: Buffer.from("application/epub+zip"), sinApretar: true },
    { nombre: "META-INF/container.xml", datos: Buffer.from(`<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="l/libro.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`) },
    { nombre: "l/libro.opf", datos: Buffer.from(`<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="es"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">agntia-libro-${parte}</dc:identifier><dc:title>${x(nombre)}</dc:title><dc:language>es</dc:language><dc:creator>AgntiaPro</dc:creator><meta property="dcterms:modified">${cuando}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="e" href="e.css" media-type="text/css"/><item id="p" href="portada.xhtml" media-type="application/xhtml+xml"/>${partes.map((c) => `<item id="${c}" href="${c}.xhtml" media-type="application/xhtml+xml"/>`).join("")}</manifest><spine><itemref idref="p"/><itemref idref="nav"/>${partes.map((c) => `<itemref idref="${c}"/>`).join("")}</spine></package>`) },
    { nombre: "l/e.css", datos: Buffer.from("body{font-family:sans-serif;line-height:1.5}h1,h2,h3{color:#5b25b5}section{page-break-before:always;break-before:page}pre{white-space:pre-wrap;font-size:.8em;background:#f6f3fb;padding:.6em}table{border-collapse:collapse;font-size:.85em}td,th{border:1px solid #dccdf0;padding:.3em;text-align:left}blockquote{border-left:4px solid #e9c08e;margin:1em 0;padding-left:.8em}.s{color:#666}") },
    { nombre: "l/portada.xhtml", datos: hoja(nombre, `<h1>${x(nombre)}</h1><p>${paginas.length.toLocaleString("es-ES")} páginas. Hecho el ${hecho.slice(0, 10).split("-").reverse().join("/")}.</p><p class="s">Para preguntar una duda, abre El libro dentro de la aplicación.</p>`) },
    { nombre: "l/nav.xhtml", datos: hoja("Índice", `<nav epub:type="toc"><h1>Índice</h1><ol>${caps.map((c, i) => `<li><a href="c${i + 1}.xhtml">${x(c.titulo)}</a><ol>${c.ps.map((p, j) => `<li><a href="c${i + 1}.xhtml#p${j + 1}">${x(p.titulo)}</a></li>`).join("")}</ol></li>`).join("")}</ol></nav>`) },
    ...caps.map((c, i) => ({ nombre: `l/c${i + 1}.xhtml`, datos: hoja(c.titulo, `<h1>${x(c.titulo)}</h1>${c.ps.map((p, j) => `<section id="p${j + 1}"><h2>${x(p.titulo)}</h2><p class="s">${x(p.resumen)}</p>${enWeb(p.tecnico ? `${p.cuerpo}\n\n${p.tecnico}` : p.cuerpo, (id) => sitio.get(id))}</section>`).join("")}`) })),
  ]);
}
