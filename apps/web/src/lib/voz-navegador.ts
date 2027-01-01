// La voz del propio móvil u ordenador: la usan los personajes cuando la app no está en español, porque la voz del servidor solo habla español.
//
// VOZ_NAVEGADOR_V1 - no manda el texto a ningún servicio nuestro. Si el aparato no tiene voz en ese idioma, elige la suya por defecto.
import { idioma, local } from "../i18n/index.ts";

const MUJER = /female|mujer|femme|m[oó]nica|helena|paulina|laura|sabina|samantha|karen|moira|serena|kate|martha|hazel|sonia|libby|am[eé]lie|audrey|marie|denise|hortense|julie|google/i;
const HOMBRE = /(?<!fe)male|hombre|homme|jorge|diego|juan|carlos|pablo|daniel|arthur|george|ryan|thomas|nicolas|henri|paul|guillaume/i;
/** ¿Hablan los personajes con la voz del aparato? */
export const vozDelAparato = (): boolean => idioma() !== "es";
export function eligeVoz<T extends { name: string; lang: string }>(voces: readonly T[], lengua: string, mujer: boolean): T | undefined {
  const suyas = voces.filter((v) => v.lang.toLowerCase().startsWith(lengua)); return suyas.find((v) => (mujer ? MUJER : HOMBRE).test(v.name)) ?? suyas[0];
}
export function diConNavegador(texto: string, mujer: boolean, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const synth = globalThis.speechSynthesis; if (!synth || typeof SpeechSynthesisUtterance === "undefined" || signal.aborted) { resolve(); return; }
    try { synth.cancel(); } catch { /* nada */ }
    const u = new SpeechSynthesisUtterance(texto), voz = eligeVoz(synth.getVoices(), idioma(), mujer);
    if (voz) u.voice = voz;
    u.lang = local(); u.rate = 1.02; u.pitch = mujer ? 1.12 : 0.92;
    let hecho = false; const acaba = () => { if (hecho) return; hecho = true; signal.removeEventListener("abort", corta); resolve(); };
    const corta = () => { try { synth.cancel(); } catch { /* nada */ } acaba(); };
    signal.addEventListener("abort", corta, { once: true });
    u.onend = acaba; u.onerror = acaba;
    try { synth.speak(u); } catch { acaba(); }
  });
}
