// Prepara un archivo o un documento de Drive para mandarlo a un agente, a redes o a la mediateca.
import type { JSONContent } from "@tiptap/react";
import { openDoc, openItem, type DriveItem } from "../../api/espacio";
import { deDireccion, type Envio } from "../piel-v1/envio";
import { txt } from "../../i18n";

/** El texto de un documento, párrafo a párrafo. */
export function escritoDe(n: JSONContent): string {
  if (n.type === "text") return n.text ?? "";
  if (n.type === "hardBreak") return "\n";
  const dentro = (n.content ?? []).map(escritoDe).join("");
  return n.type === "doc" || !["paragraph", "heading", "codeBlock"].includes(n.type ?? "") ? dentro : `${dentro}\n`;
}
export async function envioDe(n: DriveItem): Promise<Envio> {
  if (n.kind === "carpeta") return { titulo: n.name, texto: txt("Es una carpeta de mi Drive: «{nombre}».", { nombre: n.name }) };
  if (n.kind === "documento") return { titulo: n.name, texto: escritoDe((await openDoc(n)).doc).trim() };
  const { enlace } = await openItem(n);
  return { titulo: n.name, texto: txt("Está en mi Drive: «{nombre}».", { nombre: n.name }), mime: n.mime, ...(enlace ? { archivo: deDireccion(enlace, n.name, n.mime) } : {}) };
}
