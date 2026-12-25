// DOCUMENTO_V1 - qué sabe hacer el editor (Tiptap, MIT). Es lo mismo que el servidor acepta guardar.
import type { Extensions, JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";

const SAFE = /^(?:https?:\/\/|mailto:|tel:)/i;
/** Solo fotos guardadas dentro del documento: una de fuera avisaría a otra web cada vez que se abre. */
const Foto = Image.extend({ parseHTML() { return ["png", "jpeg", "webp"].map((k) => ({ tag: `img[src^="data:image/${k};base64,"]` })); } });
export const extensions = (): Extensions => [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true, defaultProtocol: "https", isAllowedUri: (url) => SAFE.test(url ?? "") } }),
  Foto.configure({ allowBase64: true, inline: false }),
  TableKit.configure({ table: { resizable: false } }),
];
/** Quita lo que el editor añade y no se guarda, para saber si de verdad ha cambiado algo. */
export function tidy(n: JSONContent): JSONContent {
  const attrs = n.attrs && Object.fromEntries(Object.entries(n.attrs).filter(([k, v]) => v !== null && v !== undefined && ["level", "start", "colspan", "rowspan", "src", "alt"].includes(k)));
  return { ...(n.type ? { type: n.type } : {}), ...(n.text !== undefined ? { text: n.text } : {}), ...(attrs && Object.keys(attrs).length ? { attrs } : {}), ...(n.marks ? { marks: n.marks.map((m) => m.type === "link" ? { type: "link", attrs: { href: String(m.attrs?.href ?? "") } } : { type: m.type }) } : {}), ...(n.content ? { content: n.content.map(tidy) } : {}) };
}
export const webLink = (text: string): string | null => { const t = text.trim(); if (!t) return null; if (SAFE.test(t)) return t; if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(t)) return `mailto:${t}`; return /^[^\s/:]+\.[a-z]{2,}(?:[/?#]\S*)?$/i.test(t) ? `https://${t}` : null; };
