// La imagen que acompaña a un mensaje a Maya o a Gonzo: prepararla para enviarla y enseñarla en la charla.
import { txt } from "../i18n";
import { useEffect, useState } from "react";
import { leeAdjunto } from "../api/juego";
import type { ChatMessage } from "../types/api";

/** Lo que se pide al selector de fotos del aparato. Sin HEIC, el iPhone las da ya en JPG. */
export const ADMITE = "image/jpeg,image/png,image/webp,image/gif,image/avif";
/** El modelo admite fotos de hasta 3,7 MB: se manda en JPG y a un tamaño que siempre cabe. */
export async function paraChat(foto: Blob, lado = 1280): Promise<File> {
  const m = await createImageBitmap(foto).catch(() => { throw new Error(txt("Esa imagen no se ha podido abrir.", undefined, "juego")); }), k = Math.min(1, lado / Math.max(m.width, m.height)), l = document.createElement("canvas");
  l.width = Math.max(1, Math.round(m.width * k)); l.height = Math.max(1, Math.round(m.height * k));
  const g = l.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, l.width, l.height); g.drawImage(m, 0, 0, l.width, l.height); m.close();
  const b = await new Promise<Blob | null>((bien) => l.toBlob(bien, "image/jpeg", .88)); if (!b) throw new Error(txt("Esa imagen no se ha podido abrir.", undefined, "juego"));
  return new File([b], "imagen.jpg", { type: "image/jpeg" });
}
const MARCA = /(?:\n\n)?\[Adjunto: [^\n]*, id: ([0-9a-f]{8}-[0-9a-f-]{27})\]\s*$/;
/** El texto sin la marca del archivo y el id de la imagen. Vale recién enviado y al volver a abrir el chat. */
export function parteAdjunto(m: Pick<ChatMessage, "content" | "attachment">): { texto: string; id: string | null } {
  const marca = MARCA.exec(m.content), id = m.attachment?.id ?? marca?.[1] ?? null, texto = marca ? m.content.slice(0, marca.index) : m.content;
  return { id, texto: id && (texto === "(sin texto)" || texto === `Adjunto: ${m.attachment?.name}`) ? "" : texto };
}
export function FotoDicha({ id }: { id: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => { let vivo = true; leeAdjunto(id).then((r) => { if (vivo) setUrl(r.url); }, () => undefined); return () => { vivo = false; }; }, [id]);
  return url ? <img className="jg-dicha" src={url} alt={txt("La imagen que va con tu mensaje", undefined, "juego")} /> : null;
}
