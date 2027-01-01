// Los textos largos de la app del hijo en otros idiomas: cursos, Luau Academy, muro, «Conócete» y taller de manga. Cada parte se carga al abrirla.
//
// TEXTOS_JUEGO_V1 - el servidor manda y corrige siempre en español: aquí se cambia al llegar y las respuestas vuelven en español.
import { useEffect, useState } from "react";
import { idioma } from "../i18n/index.ts";

type Textos = Record<string, string>;
export type Parte = "cursos" | "casa";
let textos: Textos = {}, conNombre: { lee: RegExp; pon: string }[] = [], vuelta = new Map<string, string>();

const traidas = new Map<Parte, Promise<void>>();
/** Si no llega, se queda en español y se vuelve a pedir la próxima vez. */
export function trae(parte: Parte): Promise<void> {
  if (idioma() === "es") return Promise.resolve();
  const ya = traidas.get(parte) ?? import(`./textos/${parte}-${idioma()}.json`).then((m: { default: Textos }) => prepara({ ...textos, ...m.default }), () => { traidas.delete(parte); });
  traidas.set(parte, ya); return ya;
}
/** El nombre de quien juega ya viene puesto: esas frases se buscan por su forma. */
export function prepara(t: Textos) {
  textos = t; puestos = new WeakMap(); conNombre = Object.entries(t).filter(([k]) => k.includes("{quien}")).map(([k, pon]) => ({ lee: new RegExp(`^${k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replaceAll("{quien}", "(.+?)")}$`), pon }));
}
export function dicho(frase: string): string {
  const igual = Object.hasOwn(textos, frase) ? textos[frase] : undefined; if (igual !== undefined) return igual;
  for (const { lee, pon } of conNombre) { const m = lee.exec(frase); if (m) return pon.replaceAll("{quien}", () => m[1]!); }
  return frase;
}
function cambia<T>(x: T, como: (s: string) => string): T {
  if (typeof x === "string") return como(x) as T;
  if (Array.isArray(x)) return x.map((y) => cambia(y, como)) as T;
  return x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, k === "id" || k === "slug" || k === "codigo" ? y : cambia(y, como)])) as T : x;
}
export const enIdioma = async <T>(lo: Promise<T>, parte: Parte): Promise<T> => { const x = await lo; await trae(parte); return idioma() === "es" ? x : cambia(x, dicho); };
let puestos = new WeakMap<object, unknown>();
/** Un contenido que ya está en la web. Devuelve siempre el mismo objeto, para poder compararlo. */
export function puesto<T extends object>(x: T): T { if (idioma() === "es") return x; if (!puestos.has(x)) puestos.set(x, cambia(x, dicho)); return puestos.get(x) as T; }
/** Falso mientras se cargan los textos. En español, cierto desde el principio. */
export function useTextos(parte: Parte): boolean {
  const [listo, pon] = useState(idioma() === "es");
  useEffect(() => { let vivo = true; void trae(parte).then(() => { if (vivo) pon(true); }); return () => { vivo = false; }; }, [parte]);
  return listo;
}
/** Un ejercicio abierto: se guarda de qué frase española sale cada opción. */
export function recuerda(opciones: readonly string[]) { vuelta = new Map(opciones.map((o) => [dicho(o), o])); }
export const enEspanol = <T>(respuesta: T): T => cambia(respuesta, (s) => vuelta.get(s) ?? s);
