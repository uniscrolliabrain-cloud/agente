// En qué idioma hablan los tutores de ajedrez. Sin tocar nada hablan español; la web puede darles las frases en otro.
//
// AJEDREZ_V1 - las frases van enteras, con huecos entre llaves, para que cada idioma ponga las palabras en su orden.
export interface Habla { lengua: string; frase(es: string): string }
const ESPANOL: Habla = { lengua: "es", frase: (es) => es };
let ahora = ESPANOL;
export function ponHabla(h: Habla | null): void { ahora = h ?? ESPANOL; }
export const lengua = () => ahora.lengua;
/** La frase en el idioma puesto, con sus huecos rellenos. */
export const di = (es: string, huecos: Record<string, string> = {}): string => ahora.frase(es).replace(/\{(\w+)\}/g, (todo, k: string) => huecos[k] ?? todo);
export const mayuscula = (t: string) => t.replace(/^./, (c) => c.toUpperCase());
