// La cara que entrevista. Hoy es Nuance; para cambiarla basta otra función que devuelva lo mismo.
// PODCAST_V1 - la cara conversa sola. En cada turno se le pasan los apuntes de Fast mientras la persona aún habla.
import { createNuanceConversation } from "@nuancelabs/js-sdk";
import { apiFetch } from "../../api/client";

export interface Encargo { titulo: string; briefing: string; texto: string; minutos: number; agntia: boolean }
export interface Cara { /** Su imagen y su voz, para grabarlas. */ stream: MediaStream; /** Que empiece a hablar. */ saluda(): Promise<void>; cuelga(): void }
export type AbreCara = (encargo: Encargo, donde: { video: HTMLVideoElement; audio: HTMLAudioElement }, avisa: { fin(): void; escribe(quien: "tu" | "ella", texto: string): void }, corta: AbortSignal) => Promise<Cara>;

const PAUSA_MS = 250, ESPERA_MS = 45_000;
const zona = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
export const estado = () => apiFetch<{ listo: boolean; quedan: number }>("/api/podcast");

export const abreNuance: AbreCara = async (encargo, donde, avisa, corta) => {
  const live = createNuanceConversation({
    token: async () => (await apiFetch<{ token: string }>("/api/podcast/entrevista", { method: "POST", body: { ...encargo, timeZone: zona() } })).token,
    maxSessionSeconds: encargo.minutos * 60, visitorId: false,
  });
  let viva = true, dicho = "", reloj = 0, turno = 0; const contado = new Set<string>();
  const cuelga = () => { if (!viva) return; viva = false; window.clearTimeout(reloj); void live.disconnect().catch(() => undefined); };
  /** Fast mira lo dicho hasta ahora; si la persona ya ha dicho algo más, lo viejo no se manda. */
  const apuntes = async () => {
    const mio = ++turno, ahora = dicho.trim(); if (!ahora || !encargo.agntia) return;
    const { apuntes: lineas } = await apiFetch<{ apuntes: string[] }>("/api/podcast/turno", { method: "POST", body: { dicho: ahora.slice(-4000), agntia: true, timeZone: zona() } });
    for (const linea of lineas) { if (!viva || mio !== turno) return; if (contado.has(linea)) continue; await live.append("thinking", `[Context] ${linea}`); contado.add(linea); }
  };
  live.onInterfaceEvent((e) => {
    if (e.type === "session.input_transcript.delta" && typeof e.delta === "string") { dicho += e.delta; avisa.escribe("tu", e.delta); window.clearTimeout(reloj); reloj = window.setTimeout(() => void apuntes().catch(() => undefined), PAUSA_MS); }
    // Ya contesta: lo siguiente que se diga es otro turno.
    if (e.type === "session.input_transcript.done") dicho = "";
    if (e.type === "session.output_transcript.delta" && typeof e.delta === "string") avisa.escribe("ella", e.delta);
  });
  const lista = new Promise<void>((ok, no) => {
    const tarde = window.setTimeout(() => no(new Error("La cara tarda demasiado. Prueba otra vez.")), ESPERA_MS);
    corta.addEventListener("abort", () => { window.clearTimeout(tarde); no(new DOMException("Cancelado", "AbortError")); }, { once: true });
    live.onChange((e) => {
      if (e.type === "tracks-changed") { live.avatar.videoTrack?.attach(donde.video); live.avatar.audioTrack?.attach(donde.audio); }
      if (e.type === "avatar-presented") { window.clearTimeout(tarde); ok(); }
      if (e.type === "session-ended" || (e.type === "state-changed" && e.state === "disconnected")) { window.clearTimeout(tarde); no(new Error("La entrevista se ha cortado antes de empezar.")); if (viva) { viva = false; window.clearTimeout(reloj); avisa.fin(); } }
    });
  });
  try {
    // Si falla la conexión, nadie espera ya a la cara.
    lista.catch(() => undefined); await live.connect(); await lista;
    const stream = new MediaStream(), imagen = donde.video.srcObject instanceof MediaStream ? donde.video.srcObject.getVideoTracks()[0] : undefined, voz = live.avatar.audioTrack?.mediaStreamTrack;
    if (imagen) stream.addTrack(imagen); if (voz) stream.addTrack(voz);
    if (!voz) throw new Error("No llega su voz. Prueba otra vez.");
    return { stream, saluda: () => live.sendInterfaceEvent({ type: "response.create" }), cuelga };
  } catch (e) { cuelga(); throw e; }
};
