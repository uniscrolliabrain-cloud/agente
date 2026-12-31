// RAMAS_DOCUMENTOS_V1 - un documento dentro de una rama: conserva su formato y sus fotos, y se une por bloques.
//
// Los agentes escriben en Markdown, que no sabe de subrayados ni de fotos. Por eso, además del texto, se guarda el árbol
// del editor cuando el texto solo no basta para volver a hacerlo igual.
import { docSchema, fromMarkdown, toMarkdown, type Doc, type DocNode } from "../espacio/documento.ts";
import type { Contenido } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { trozos } from "../../../../packages/domain/src/patrimonio/historia.ts";

type Documento = Extract<Contenido, { que: "documento" }>;
/** Los campos siempre en el mismo orden: el mismo contenido da siempre la misma huella. */
export const fijo = (v: unknown): unknown => Array.isArray(v) ? v.map(fijo) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, fijo(x)])) : v;
const igual = (n: DocNode) => JSON.stringify(fijo(n));
const md = (n: DocNode) => toMarkdown({ type: "doc", content: [n] });

/** Lo que se guarda de un documento. Si el texto basta, solo el texto. */
export function deDoc(doc: Doc): Documento { const texto = toMarkdown(doc), solo = fromMarkdown(texto); return JSON.stringify(fijo(solo)) === JSON.stringify(fijo(doc)) ? { que: "documento", texto } : { que: "documento", texto, doc }; }
/** El árbol, tal como lo guarda el editor. */
export const docDe = (c: Documento): Doc => c.doc ? docSchema.parse(c.doc) : fromMarkdown(c.texto || " ");
/** Un texto nuevo sobre un documento que ya había: los bloques que nadie ha tocado se quedan como estaban, con su formato y sus fotos. */
export function reponer(antes: Doc, texto: string): Doc {
  // Cada bloque se compara como lo leería el texto (una tabla con celdas unidas no se escribe igual), y los párrafos vacíos van con el bloque de encima.
  const leido = (n: DocNode) => fromMarkdown(md(n)).content.map(md).join("\n\n"), viejo: { n: DocNode; huecos: DocNode[] }[] = [], cabeza: DocNode[] = [];
  for (const n of antes.content) if (md(n)) viejo.push({ n, huecos: [] }); else (viejo.at(-1)?.huecos ?? cabeza).push(n);
  const nuevo = fromMarkdown(texto || " ").content, out = [...cabeza]; let i = 0, j = 0; const deja = (x: (typeof viejo)[number]) => out.push(x.n, ...x.huecos);
  for (const t of trozos(viejo.map((x) => leido(x.n)), nuevo.map(md))) { while (i < t.desde) { deja(viejo[i++]!); j++; } out.push(...nuevo.slice(j, j + t.pone.length), ...viejo.slice(i, t.hasta).flatMap((x) => x.huecos)); j += t.pone.length; i = t.hasta; }
  viejo.slice(i).forEach(deja); return { type: "doc", content: out.length ? out : [{ type: "paragraph" }] };
}
/** Un bloque por párrafo del texto que se une: así la unión de siempre junta bloques enteros, no letras. */
export const aBloques = (c: Documento): string => docDe(c).content.map(igual).join("\n\n");
export const deBloques = (t: string): Documento => deDoc(docSchema.parse({ type: "doc", content: t.split("\n\n").filter(Boolean).map((x) => JSON.parse(x) as unknown) }));
