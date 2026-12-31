// Copiar un mensaje, una conversación entera o un dibujo del espacio de juegos, y guardar el dibujo en Drive.
//
// COPIAR_JUEGO_V1 - lo guardado va a la carpeta «Descargas» del Drive de quien toca; no hay otro sitio de archivos.
import { Check, Copy, Download, HardDrive } from "lucide-react";
import { useState, type ReactNode } from "react";
import { createFolder, listDrive, uploadToDrive } from "../api/espacio";

export const CARPETA = "Descargas";
export interface Dicho { role?: string | undefined; texto: string }
/** La conversación en texto, con quién dice cada cosa, lista para pegar en otro sitio. */
export function conversacion(mensajes: readonly Dicho[], yo: string, agente: string): string {
  return mensajes.flatMap((m) => (m.role === "user" || m.role === "assistant") && m.texto.trim() ? [`${m.role === "user" ? yo : agente}:\n${m.texto.trim()}`] : []).join("\n\n");
}

const baja = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error("No se ha podido abrir el dibujo. Vuelve a entrar en el chat."); return r.blob(); };
/** El portapapeles solo admite PNG en todos los navegadores. */
async function enPng(foto: Blob): Promise<Blob> {
  if (foto.type === "image/png") return foto;
  const mapa = await createImageBitmap(foto), lienzo = document.createElement("canvas");
  lienzo.width = mapa.width; lienzo.height = mapa.height; lienzo.getContext("2d")!.drawImage(mapa, 0, 0); mapa.close();
  return new Promise((bien, mal) => lienzo.toBlob((b) => b ? bien(b) : mal(new Error("No se ha podido copiar.")), "image/png"));
}
// La foto se da como promesa: Safari solo deja copiar si se pide en el mismo toque.
const copiaFoto = (url: string) => navigator.clipboard.write([new ClipboardItem({ "image/png": baja(url).then(enPng) })]);
async function guarda(url: string, nombre: string) {
  const foto = await baja(url), esta = (await listDrive({ carpeta: null })).items.find((n) => n.kind === "carpeta" && n.mio && n.name === CARPETA);
  await uploadToDrive(foto, nombre, { carpeta: (esta ?? await createFolder(CARPETA, null)).id });
}

/** Un botón que dice si ha salido. Con `unaVez`, no se repite después de salir bien. */
function Boton({ hace, hecho, icono, unaVez, children }: { hace: () => Promise<unknown>; hecho: string; icono: ReactNode; unaVez?: boolean; children: string }) {
  const [va, setVa] = useState<"" | "marcha" | "bien" | "mal">("");
  const toca = async () => { setVa("marcha"); try { await hace(); setVa("bien"); } catch { setVa("mal"); } if (!unaVez) setTimeout(() => setVa(""), 2500); };
  return <button type="button" className="jg-copia" disabled={va === "marcha" || (unaVez && va === "bien")} onClick={() => void toca()}>{va === "bien" ? <Check size={16} aria-hidden="true" /> : icono}<span aria-live="polite">{va === "bien" ? hecho : va === "mal" ? "No ha salido. Prueba otra vez" : va === "marcha" && unaVez ? "Guardando…" : children}</span></button>;
}
export function Copiar({ texto, children = "Copiar" }: { texto: string; children?: string }) {
  return <Boton hace={async () => navigator.clipboard.writeText(texto)} hecho="Copiado" icono={<Copy size={16} aria-hidden="true" />}>{children}</Boton>;
}
export function DibujoAcciones({ url, nombre }: { url: string; nombre: string }) {
  return <div className="jg-copias">
    <Boton hace={async () => copiaFoto(url)} hecho="Copiado" icono={<Copy size={16} aria-hidden="true" />}>Copiar</Boton>
    <a className="jg-copia" href={url} download={nombre}><Download size={16} aria-hidden="true" />Descargar</a>
    <Boton unaVez hace={() => guarda(url, nombre)} hecho={`En Drive, en «${CARPETA}»`} icono={<HardDrive size={16} aria-hidden="true" />}>Guardar en Drive</Boton>
  </div>;
}
