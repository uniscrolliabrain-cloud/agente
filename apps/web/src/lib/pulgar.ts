// Los botones de abajo: qué enseña cada uno y qué hace cada gesto del dedo. Sin React.
//
// PULGAR_V2 - a la derecha, el siguiente; a la izquierda, dice qué es, y sin soltar lo explica; arriba, importante;
// abajo, fuera; quieto, la lista de todo lo que guarda; tocar, abrir. Arriba y abajo se cumplen al soltar: se puede echar atrás.
export const QUIETO_MS = 480;
/** Con el dedo a la izquierda, cuánto tarda en explicarlo mejor. */
export const MAS_MS = 550;
export const PASO_PX = 22;
/** Lo que hay que seguir para pasar a otro más sin levantar el dedo. */
export const OTRO_PX = 46;
export const ALTO_PX = 28;
/** Un dedo nunca está quieto del todo: por debajo de esto sigue siendo un toque. */
export const ROCE_PX = 14;

export interface Capa { id: string; /** Va siempre delante; ni se ordena ni se quita. */ fija?: boolean }
/** Lo que la persona ha dicho de un botón: qué le importa, lo primero delante, y qué no quiere ver ahora. */
export interface Gusto { importa: readonly string[]; fuera: readonly string[] }
export const SIN_GUSTO: Gusto = { importa: [], fuera: [] };

/** Las capas que se ven, en su orden. Nunca se queda vacío. */
export function ordena<T extends Capa>(capas: readonly T[], g: Gusto = SIN_GUSTO): T[] {
  const sitio = (c: T) => { const n = g.importa.indexOf(c.id); return c.fija ? -1 : n < 0 ? g.importa.length : n; };
  const quedan = capas.filter((c) => c.fija || !g.fuera.includes(c.id));
  return (quedan.some((c) => !c.fija) ? quedan : [...capas]).map((c, i) => ({ c, i })).sort((a, b) => sitio(a.c) - sitio(b.c) || a.i - b.i).map(({ c }) => c);
}
export const enseña = <T extends Capa>(capas: readonly T[], ve: string | null): T => capas.find((c) => c.id === ve) ?? capas[0]!;
export const siguiente = (capas: readonly Capa[], ve: string | null): string => capas[(capas.indexOf(enseña(capas, ve)) + 1) % capas.length]!.id;
/** Marcar otra vez lo que ya importa le quita la marca. */
export const marca = (g: Gusto, id: string): Gusto => ({ fuera: g.fuera.filter((x) => x !== id), importa: g.importa.includes(id) ? g.importa.filter((x) => x !== id) : [id, ...g.importa] });
export const quita = (g: Gusto, id: string): Gusto => ({ importa: g.importa.filter((x) => x !== id), fuera: [...g.fuera.filter((x) => x !== id), id] });
export const devuelve = (g: Gusto, id: string): Gusto => ({ ...g, fuera: g.fuera.filter((x) => x !== id) });

export interface Aviso { type?: string; createdAt: string; read: boolean }
export type Color = "urgente" | "decide" | "normal";
/** De qué color se enciende la campana; nulo si no ha llegado nada desde que se miró. */
export function campana(avisos: readonly Aviso[], visto: string | null): Color | null {
  const nuevos = avisos.filter((a) => !a.read && (!visto || Date.parse(a.createdAt) > Date.parse(visto)));
  if (!nuevos.length) return null;
  const hay = (...t: string[]) => nuevos.some((a) => t.includes(a.type ?? ""));
  return hay("escalate", "watch-error") ? "urgente" : hay("review", "input") ? "decide" : "normal";
}

/** Dónde se queda la pantalla al soltarla: 0 arriba del todo, 1 abajo. En medio se queda donde se deja. */
export function posa(f: number, velocidad: number): number {
  if (Math.abs(velocidad) > 0.5) return velocidad > 0 ? 1 : 0;
  return f < 0.22 ? 0 : f > 0.82 ? 1 : f;
}

export type Alto = "arriba" | "abajo";
export interface Toques { toca(): void; siguiente(): void; dice(): void; explica(): void; quieto(): void; /** Lo que pasará al soltar; nulo si se ha echado atrás. */ asoma(a: Alto | null): void; decide(a: Alto): void; fin(): void }
type Reloj = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void };
const reloj: Reloj = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>) };
export function creaGesto(cb: () => Toques, r: Reloj = reloj) {
  let g: { id: number; x: number; y: number; fase: "toca" | "lado" | "alto" | "nada"; pasos: number; izquierda: boolean; alto: Alto | null } | null = null, t: unknown = null;
  const para = () => { if (t !== null) r.clear(t); t = null; };
  const fin = () => { para(); if (g) { g = null; cb().fin(); } };
  return {
    down(id: number, x: number, y: number) {
      if (g) { para(); g.fase = "nada"; return; }
      g = { id, x, y, fase: "toca", pasos: 0, izquierda: false, alto: null };
      t = r.set(() => { if (g?.fase !== "toca") return; g.fase = "nada"; cb().quieto(); }, QUIETO_MS);
    },
    move(id: number, x: number, y: number) {
      if (!g || g.id !== id || g.fase === "nada") return;
      const dx = x - g.x, dy = y - g.y;
      if (g.fase === "toca") { if (Math.hypot(dx, dy) < ROCE_PX) return; para(); g.fase = Math.abs(dy) > Math.abs(dx) ? "alto" : "lado"; }
      if (g.fase === "alto") { const a = dy <= -ALTO_PX ? "arriba" : dy >= ALTO_PX ? "abajo" : null; if (a !== g.alto) { g.alto = a; cb().asoma(a); } return; }
      if (dx <= -PASO_PX && !g.pasos && !g.izquierda) { g.izquierda = true; cb().dice(); t = r.set(() => { if (g?.izquierda) cb().explica(); }, MAS_MS); }
      if (g.izquierda) return;
      const pasos = dx < PASO_PX ? 0 : 1 + Math.floor((dx - PASO_PX) / OTRO_PX);
      while (g && g.pasos < pasos) { g.pasos++; cb().siguiente(); }
    },
    up(id: number) { if (!g || g.id !== id) return; const { fase, alto } = g; fin(); if (fase === "toca") cb().toca(); else if (fase === "alto" && alto) cb().decide(alto); },
    cancel: fin,
  };
}
