// Lo que se descarga para enviar o guardar: MP3 para el sonido y un MP4 ligero para el vídeo. Todo en el aparato.
// PODCAST_V1 - la toma y lo que va al editor siguen en su calidad original.
/** Bits por segundo de lo que se descarga. */
const VOZ = 128_000, IMAGEN = 1_500_000;

/** Cambia un archivo de formato. Null si este aparato no sabe hacerlo. */
async function pasa(entra: Blob, que: "mp3" | "mp4", avance: (parte: number) => void, corta?: AbortSignal): Promise<Blob | null> {
  // Pesa, así que solo se trae al descargar.
  const m = await import("mediabunny");
  if (que === "mp3" && !await m.canEncodeAudio("mp3")) (await import("@mediabunny/mp3-encoder")).registerMp3Encoder();
  const destino = new m.BufferTarget(), input = new m.Input({ source: new m.BlobSource(entra), formats: m.ALL_FORMATS }), output = new m.Output({ format: que === "mp3" ? new m.Mp3OutputFormat() : new m.Mp4OutputFormat(), target: destino });
  const c = await m.Conversion.init({ input, output, ...(que === "mp3" ? { video: { discard: true }, audio: { codec: "mp3", bitrate: VOZ } } : { video: { codec: "avc", bitrate: IMAGEN, forceTranscode: true }, ...(await m.canEncodeAudio("aac") ? { audio: { codec: "aac", bitrate: VOZ } } : {}) }) });
  if (!c.isValid || c.discardedTracks.some((t) => t.reason !== "discarded_by_user")) return null;
  c.onProgress = avance; const para = () => void c.cancel(); corta?.addEventListener("abort", para, { once: true });
  try { corta?.throwIfAborted(); await c.execute(); } finally { corta?.removeEventListener("abort", para); }
  return destino.buffer ? new Blob([destino.buffer], { type: que === "mp3" ? "audio/mpeg" : "video/mp4" }) : null;
}
export const aMp3 = async (wav: Blob, avance: (parte: number) => void, corta?: AbortSignal): Promise<Blob> => { const b = await pasa(wav, "mp3", avance, corta); if (!b) throw new Error("Este navegador no sabe hacer el MP3. Guarda el original."); return b; };
/** Si no se puede aligerar, o no se gana nada, sale el vídeo tal como se grabó. */
export async function ligero(video: Blob, avance: (parte: number) => void, corta?: AbortSignal): Promise<Blob> {
  const b = await pasa(video, "mp4", avance, corta).catch((e: unknown) => { if (corta?.aborted) throw e; return null; }); return b && b.size < video.size ? b : video;
}
