// CALLS_V1 - la cara de quien habla, con Anam. Recibe la voz ya hecha y mueve los labios con ella.
// Se carga solo al abrir una videollamada.
import { AnamEvent, createClient } from "@anam-ai/js-sdk";
import { txt } from "../i18n";
import type { Speaker } from "./call-voice";
import { FACE_RATE } from "./call-face-rate";

/** Lo que tarda en verse y oírse el sonido enviado. */
const DELAY_MS = 500;

export async function openFace(token: string, video: HTMLVideoElement, signal: AbortSignal, onLost: () => void): Promise<Speaker> {
  signal.throwIfAborted();
  // El micrófono es de la llamada: Anam ni escucha ni piensa.
  const client = createClient(token, { disableInputAudio: true });
  let until = 0, closed = false;
  const close = () => { if (closed) return; closed = true; until = 0; video.srcObject = null; void client.stopStreaming().catch(() => {}); };
  try {
    await new Promise<void>((resolve, reject) => {
      const late = setTimeout(() => reject(new Error(txt("Su cara tarda demasiado. Sigue con la voz."))), 15_000);
      const settle = (work: () => void) => { clearTimeout(late); signal.removeEventListener("abort", stopped); work(); };
      const stopped = () => settle(() => reject(new DOMException("Cancelado", "AbortError")));
      signal.addEventListener("abort", stopped, { once: true });
      client.addListener(AnamEvent.SESSION_READY, () => settle(resolve));
      client.addListener(AnamEvent.CONNECTION_CLOSED, () => {
        settle(() => reject(new Error(txt("No se pudo abrir su cara. Sigue con la voz."))));
        if (!closed) { closed = true; until = 0; video.srcObject = null; onLost(); }
      });
      client.streamToVideoElement(video.id).catch(() => settle(() => reject(new Error(txt("No se pudo abrir su cara. Sigue con la voz.")))));
    });
  } catch (error) { close(); throw error; }
  let input = client.createAgentAudioInputStream({ encoding: "pcm_s16le", sampleRate: FACE_RATE, channels: 1 });
  return {
    push(pcm) {
      if (closed) return;
      input.sendAudioChunk(pcm);
      until = Math.max(until, performance.now() + DELAY_MS) + pcm.byteLength / 2 / FACE_RATE * 1000;
    },
    end() { if (!closed && until) input.endSequence(); },
    stop() {
      if (closed || !until) return;
      until = 0;
      try { client.interruptPersona(); } catch { return; }
      input = client.createAgentAudioInputStream({ encoding: "pcm_s16le", sampleRate: FACE_RATE, channels: 1 });
    },
    close,
    level(value) { video.volume = value; },
    remaining: () => Math.max(0, until - performance.now()),
  };
}
