// Cuida a quien escribe en el juego: ante un peligro o algo sexual contesta con un texto fijo, sin preguntar al modelo.
//
// CUIDADO_JUEGO_V1 - lo usan Maya, Gonzo y los personajes del mundo. Reutiliza la revisión de Elia; lo escrito en las
// instrucciones del modelo es la segunda barrera, no la primera.
import { revisa, RESPUESTAS, type Aviso } from "./elia-cuidado.ts";
import { fold } from "./engine/search/analyzer.ts";

/** Palabras del cole que la revisión tomaría por otra cosa: «reproducción sexual de las plantas». */
const DEL_COLE = /\b(reproduccion|reproducen de forma|celulas?|caracteres|dimorfismo|educacion|seleccion) sexual(es)?\b/g;

export interface Cuidado { aviso: Aviso; respuesta: string }
export function cuida(text: string): Cuidado | null {
  const aviso = revisa(fold(text).replace(DEL_COLE, "$1"));
  if (!aviso) return null;
  return { aviso, respuesta: aviso === "peligro" ? RESPUESTAS.peligro : "De eso no hablo. Si tienes una duda o algo te preocupa, cuéntaselo a tus padres o a un adulto de confianza. ¿Seguimos con otra cosa?" };
}
