// CARA_VIVA_V1 - una llamada con un retrato que habla, dibujado en este aparato. La voz suena por el altavoz de siempre.
import { RETRATOS } from "../juego/caras";
import { loudspeaker } from "./call-audio";
import type { Speaker } from "./call-voice";
import { formaDe, lienzo, Vida } from "./cara-viva";

const LADO = 720;
export async function openLivingFace(id: string, video: HTMLVideoElement, context: AudioContext, rate: number, signal: AbortSignal): Promise<Speaker> {
  const retrato = RETRATOS[id];
  if (!retrato) throw new Error("Todavía no tiene cara. Sigue con la voz.");
  const foto = new Image(); foto.src = retrato.foto; await foto.decode(); signal.throwIfAborted();
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = LADO;
  const cara = lienzo(canvas, foto, retrato.rasgos), vida = new Vida(), oye = context.createAnalyser();
  oye.fftSize = 1024; oye.connect(context.destination);
  const onda = new Float32Array(oye.fftSize), quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cuadro = 0, antes = performance.now(), cerrada = false;
  const pinta = (ahora: number) => {
    if (cerrada) return;
    cuadro = requestAnimationFrame(pinta);
    if (ahora - antes < 30) return;
    oye.getFloatTimeDomainData(onda);
    const gesto = vida.paso(ahora / 1000, Math.min(0.1, (ahora - antes) / 1000), formaDe(onda, context.sampleRate)); antes = ahora;
    cara.dibuja(quieta ? { ...gesto, giro: 0, x: 0, y: 0 } : gesto);
  };
  pinta(antes + 40);
  const imagen = canvas.captureStream(30);
  video.muted = true; video.srcObject = imagen; void video.play().catch(() => {});
  const voz = loudspeaker(context, rate, oye, 0.1);
  return { ...voz, close() {
    if (cerrada) return;
    cerrada = true; cancelAnimationFrame(cuadro); voz.stop(); oye.disconnect(); imagen.getTracks().forEach((track) => track.stop());
    if (video.srcObject === imagen) video.srcObject = null;
    video.muted = false; cara.cierra();
  } };
}
