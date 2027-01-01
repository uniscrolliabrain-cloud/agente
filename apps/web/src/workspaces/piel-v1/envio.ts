// Lo que se puede enviar y a dónde: redes, zonas de la mediateca y el texto que recibe un agente. Sin pantalla.
import { txt } from "../../i18n";
import { COLLECTIONS, type Collection } from "../../api/mediateca";

export interface Envio {
  titulo: string;
  /** Lo que se cuenta con palabras. */
  texto: string;
  enlace?: string | undefined;
  mime?: string | undefined;
  /** El archivo de verdad, si lo hay. Se pide solo al hacer falta. */
  archivo?: (() => Promise<File>) | undefined;
}
export const REDES = [["whatsapp", "WhatsApp"], ["telegram", "Telegram"], ["x", "X"], ["linkedin", "LinkedIn"], ["facebook", "Facebook"]] as const;
export type Red = (typeof REDES)[number][0];
/** Una dirección muy larga no se abre: el texto se recorta. */
const TOPE = 1500;
export const dicho = (e: Envio) => [e.titulo, e.texto === e.titulo ? "" : e.texto].filter(Boolean).join("\n\n").trim();
export function enlaceRed(red: Red, e: Envio): string {
  const todo = dicho(e), corto = Array.from(todo), texto = encodeURIComponent(corto.length > TOPE ? `${corto.slice(0, TOPE - 1).join("")}…` : todo), web = encodeURIComponent(e.enlace ?? "https://agntiapro.com");
  switch (red) {
    case "whatsapp": return `https://wa.me/?text=${texto}`;
    case "telegram": return `https://t.me/share/url?url=${web}&text=${texto}`;
    case "x": return `https://x.com/intent/post?text=${texto}`;
    case "linkedin": return `https://www.linkedin.com/feed/?shareActive=true&text=${texto}`;
    case "facebook": return `https://www.facebook.com/sharer/sharer.php?u=${web}&quote=${texto}`;
  }
}
/** Las zonas donde encaja: una foto no va a Audio. */
export function zonas(mime = "text/plain"): readonly { id: Collection; label: string }[] {
  const van: readonly Collection[] = mime.startsWith("image/") ? ["fotos", "marca", "otros"] : mime.startsWith("video/") ? ["videos", "reels", "marca", "otros"] : mime.startsWith("audio/") ? ["audio", "otros"] : ["documentos", "marca", "otros"];
  return van.map((id) => COLLECTIONS.find((c) => c.id === id)!);
}
export const paraAgente = (e: Envio) => `Te paso «${e.titulo}».${e.texto && e.texto !== e.titulo ? `\n\n${Array.from(e.texto).slice(0, 6000).join("")}` : ""}\n\n`;
export async function comoArchivo(e: Envio): Promise<File> {
  if (e.archivo) return e.archivo();
  const limpio = e.titulo.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 100) || "Nota";
  return new File([dicho(e)], `${limpio}.txt`, { type: "text/plain" });
}
/** Baja un archivo ya abierto para poder mandarlo a otro sitio. */
export const deDireccion = (url: string, nombre: string, mime?: string) => async (): Promise<File> => {
  const r = await fetch(url); if (!r.ok) throw new Error(txt("No he podido abrir el archivo."));
  const b = await r.blob(); return new File([b], nombre, { type: mime || b.type || "application/octet-stream" });
};
