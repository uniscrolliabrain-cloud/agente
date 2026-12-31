// CARA_VIVA_V1 - una llamada con un retrato que habla, dibujado en este aparato. La voz suena por el altavoz de siempre.
import { RETRATOS } from "../juego/caras";
import { txt } from "../i18n";
import { loudspeaker } from "./call-audio";
import type { Speaker } from "./call-voice";
import { anima } from "./cara-viva";

const LADO = 720;
export async function openLivingFace(id: string, video: HTMLVideoElement, context: AudioContext, rate: number, signal: AbortSignal, /** Por dónde sale la voz. */ out: AudioNode = context.destination): Promise<Speaker> {
  const retrato = RETRATOS[id];
  if (!retrato) throw new Error(txt("Todavía no tiene cara. Sigue con la voz."));
  const foto = new Image(); foto.src = retrato.foto; await foto.decode(); signal.throwIfAborted();
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = LADO;
  const oye = context.createAnalyser(); oye.fftSize = 1024; oye.connect(out);
  const para = anima(canvas, foto, retrato.rasgos, (papel) => { oye.getFloatTimeDomainData(papel); return context.sampleRate; });
  let cerrada = false;
  const imagen = canvas.captureStream(30);
  video.muted = true; video.srcObject = imagen; void video.play().catch(() => {});
  const voz = loudspeaker(context, rate, oye, 0.1);
  return { ...voz, close() {
    if (cerrada) return;
    cerrada = true; para(); voz.stop(); oye.disconnect(); imagen.getTracks().forEach((track) => track.stop());
    if (video.srcObject === imagen) video.srcObject = null;
    video.muted = false;
  } };
}
