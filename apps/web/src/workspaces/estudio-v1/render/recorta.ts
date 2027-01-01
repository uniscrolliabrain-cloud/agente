// Quita el fondo liso de una foto, en el propio móvil, y deja el objeto centrado. Lo usa Render 3D antes de mandar la foto al modelo.
//
// Solo mira los colores: empieza por los bordes y borra lo que se les parece. Con un fondo revuelto no puede, y por eso se enseña antes de mandarlo.
export interface Foto { an: number; al: number; d: Uint8ClampedArray<ArrayBuffer> }
export const LADO = 512;

/** Los colores que hay en el borde, en unos pocos grupos. */
function delBorde({ an, al, d }: Foto): number[][] {
  const grupos: { c: number[]; n: number }[] = [], mira = (x: number, y: number) => { const i = (y * an + x) * 4, c = [d[i]!, d[i + 1]!, d[i + 2]!], g = grupos.find((z) => Math.hypot(z.c[0]! - c[0]!, z.c[1]! - c[1]!, z.c[2]! - c[2]!) < 14); if (g) { g.n++; for (let k = 0; k < 3; k++) g.c[k]! += (c[k]! - g.c[k]!) / g.n; } else if (grupos.length < 40) grupos.push({ c, n: 1 }); };
  for (let x = 0; x < an; x++) { mira(x, 0); mira(x, al - 1); } for (let y = 0; y < al; y++) { mira(0, y); mira(an - 1, y); }
  const total = 2 * (an + al); return grupos.filter((g) => g.n > total * 0.03).map((g) => g.c);
}
/** `fuerza` va de 0 a 1: cuánto se puede parecer algo al fondo sin dejar de ser objeto. `toques` son sitios que la persona ha señalado como fondo. Devuelve cuánto queda de la foto, de 0 a 1. */
export function quitaFondo(f: Foto, fuerza: number, toques: readonly { x: number; y: number }[] = []): number {
  const { an, al, d } = f, n = an * al; let clara = 0; for (let i = 3; i < d.length; i += 4) if (d[i]! < 128) clara++;
  // Si ya viene recortada, se respeta.
  if (clara > n * 0.02) return 1 - clara / n;
  const fondo = delBorde(f), tope = 6 + fuerza * 100, fuera = new Uint8Array(n), cola = new Int32Array(n); let a = 0, z = 0;
  const cerca = (p: number) => { const i = p * 4; return fondo.some((c) => Math.hypot(c[0]! - d[i]!, c[1]! - d[i + 1]!, c[2]! - d[i + 2]!) < tope); }, mete = (p: number) => { if (!fuera[p] && cerca(p)) { fuera[p] = 1; cola[z++] = p; } };
  for (let x = 0; x < an; x++) { mete(x); mete(n - 1 - x); } for (let y = 0; y < al; y++) { mete(y * an); mete(y * an + an - 1); }
  const sigue = (mete: (p: number) => void) => { while (a < z) { const p = cola[a++]!, x = p % an; if (x) mete(p - 1); if (x < an - 1) mete(p + 1); if (p >= an) mete(p - an); if (p < n - an) mete(p + an); } };
  sigue(mete);
  // Lo señalado se borra con lo que tenga alrededor del mismo color.
  for (const t of toques) { const p0 = t.y * an + t.x, i0 = p0 * 4; if (t.x < 0 || t.y < 0 || t.x >= an || t.y >= al || fuera[p0]) continue; const toca = (p: number) => { const i = p * 4; if (!fuera[p] && Math.hypot(d[i0]! - d[i]!, d[i0 + 1]! - d[i + 1]!, d[i0 + 2]! - d[i + 2]!) < Math.max(tope, 26)) { fuera[p] = 1; cola[z++] = p; } }; toca(p0); sigue(toca); }
  // El filo se suaviza: un punto pegado al fondo se queda a medias.
  for (let p = 0; p < n; p++) { const x = p % an; d[p * 4 + 3] = fuera[p] ? 0 : (x && fuera[p - 1]) || (x < an - 1 && fuera[p + 1]) || (p >= an && fuera[p - an]) || (p < n - an && fuera[p + an]) ? 150 : 255; }
  return 1 - z / n;
}
/** La caja que ocupa el objeto. */
export function caja({ an, al, d }: Foto): { x: number; y: number; an: number; al: number } | null {
  let x0 = an, y0 = al, x1 = -1, y1 = -1; for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) if (d[(y * an + x) * 4 + 3]! > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < x0 ? null : { x: x0, y: y0, an: x1 - x0 + 1, al: y1 - y0 + 1 };
}
