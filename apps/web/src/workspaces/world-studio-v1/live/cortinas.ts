// Las cuentas de las dos cortinas del juego: cuánto ocupa cada una, la curva de su borde y dónde cae cada botón de la rueda.
//
// CORTINAS_V1 - sin React ni DOM, para poder probarlas. La cortina no tiene paradas: se queda donde la deja el dedo.

/** Lo que asoma una cortina cerrada: lo justo para que se vea su rueda de botones. */
export const CERCA = 70;
/** Cuánto se mete el borde arriba y abajo. */
export const SAG = 34;
/** De un botón de la rueda al siguiente. */
export const HUECO = 55;
export type Lado = "iz" | "de";
export const otro = (l: Lado): Lado => (l === "iz" ? "de" : "iz");
export const mete = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** El radio de un arco que en `alto` se mete `SAG`. */
export const radio = (alto: number) => (alto * alto / 4 + SAG * SAG) / (2 * SAG);
/** Cuánto se mete el borde a la altura `y`: 0 en el centro, -SAG en las puntas. */
export const curva = (y: number, alto: number) => { const r = radio(alto), d = mete(y - alto / 2, -r, r); return Math.sqrt(r * r - d * d) - r; };
/** De porcentaje a píxeles. Al 100 % ocupa la pantalla entera. */
export const ancho = (abierta: number, total: number) => CERCA + (mete(abierta, 0, 100) / 100) * Math.max(1, total - CERCA);
export const abertura = (w: number, total: number) => mete(((w - CERCA) / Math.max(1, total - CERCA)) * 100, 0, 100);

/** Lo que ocupa cada una. La que se está usando manda; la otra le deja sitio y vuelve a lo suyo cuando puede. */
export function reparte(total: number, manda: Lado, abierta: Record<Lado, number>): Record<Lado, number> {
  const a = ancho(abierta[manda], total), b = Math.min(ancho(abierta[otro(manda)], total), Math.max(0, total - a));
  return manda === "iz" ? { iz: a, de: b } : { iz: b, de: a };
}
/** A cuántos puestos del centro queda el botón `i`. La rueda da la vuelta: tras el último sale el primero. */
export const puesto = (i: number, cuantos: number, giro: number, centro = 1.5) => (((i - centro + giro + cuantos / 2) % cuantos) + cuantos) % cuantos - cuantos / 2;

const clave = (mundo: string) => `agntia.juego.cortinas.${mundo}`;
/** Cómo dejaste las cortinas en este mundo, en este aparato. La primera vez, la de las aplicaciones sale un poco abierta. */
export function recuerda(mundo: string, primera = 38): Record<Lado, number> {
  try { const g = JSON.parse(localStorage.getItem(clave(mundo)) ?? "") as Partial<Record<Lado, unknown>>, n = (v: unknown, si: number) => (typeof v === "number" && Number.isFinite(v) ? mete(v, 0, 100) : si); return { iz: n(g.iz, 0), de: n(g.de, 0) }; } catch { return { iz: 0, de: primera }; }
}
export const apunta = (mundo: string, como: Record<Lado, number>) => { try { localStorage.setItem(clave(mundo), JSON.stringify(como)); } catch { /* solo se olvida al salir */ } };
