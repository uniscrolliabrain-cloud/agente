// Las capas de los cinco botones de abajo: qué enseña cada uno y qué pasa al mantener, deslizar o tocar. Sin React.
//
// PULGAR_V1 - una pulsación profunda pasa a la capa de debajo; a la derecha se entra en lo que lleva dentro;
// a la izquierda se trae la capa al frente, como en Photoshop; tocar abre lo que se ve.
export const HONDA_MS = 450;
/** Sin levantar el dedo, la siguiente capa tarda un poco más: da tiempo a leer. */
export const OTRA_MS = 700;
export const PASO_PX = 24;
const ROCE_PX = 10;

export interface Capa { id: string; subs?: readonly string[]; /** Va siempre delante y no se ordena. */ fija?: boolean }
/** `null` es la capa de delante, o la capa misma y no algo de dentro. */
export interface Vista { capa: string | null; sub: string | null }
export const DELANTE: Vista = { capa: null, sub: null };

export function ordena<T extends Capa>(capas: readonly T[], orden: readonly string[] = []): T[] {
  const sitio = (c: T) => { const n = orden.indexOf(c.id); return c.fija ? -1 : n < 0 ? orden.length : n; };
  return capas.map((c, i) => ({ c, i })).sort((a, b) => sitio(a.c) - sitio(b.c) || a.i - b.i).map(({ c }) => c);
}
const donde = (capas: readonly Capa[], v: Vista) => Math.max(0, capas.findIndex((c) => c.id === v.capa));
/** Lo que se ve ahora mismo en el botón. */
export function enseña<T extends Capa>(capas: readonly T[], v: Vista): { capa: T; at: number; sub: string | null } {
  const at = donde(capas, v), capa = capas[at]!;
  return { capa, at, sub: v.sub !== null && capa.subs?.includes(v.sub) ? v.sub : null };
}
export function honda(capas: readonly Capa[], v: Vista): Vista {
  const { at, capa, sub } = enseña(capas, v);
  return { capa: sub !== null ? capa.id : capas[(at + 1) % capas.length]!.id, sub: null };
}
/** `dentro`: el gesto empezó dentro de una jerarquía; al salir de ella no se ordena nada por accidente. */
export function desliza(capas: readonly Capa[], v: Vista, hacia: 1 | -1, dentro = false): { vista: Vista; alFrente?: string } {
  const { at, capa, sub } = enseña(capas, v), subs = capa.subs ?? [], n = sub === null ? -1 : subs.indexOf(sub);
  if (hacia === 1) return { vista: { capa: capa.id, sub: subs.length ? subs[(n + 1) % subs.length]! : null } };
  if (sub !== null) return { vista: { capa: capa.id, sub: n > 0 ? subs[n - 1]! : null } };
  return !dentro && at > 0 && !capa.fija && !(at === 1 && capas[0]!.fija) ? { vista: DELANTE, alFrente: capa.id } : { vista: { capa: capa.id, sub: null } };
}
export const alFrente = (capas: readonly Capa[], id: string) => [id, ...capas.filter((c) => !c.fija && c.id !== id).map((c) => c.id)];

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

export interface Toques { toca(): void; honda(): void; paso(hacia: 1 | -1): void; vertical(hacia: 1 | -1): void; fin(): void }
type Reloj = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void };
const reloj: Reloj = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>) };
export function creaGesto(cb: () => Toques, r: Reloj = reloj) {
  let g: { id: number; x: number; y: number; ancla: number; fase: "toca" | "honda" | "desliza" | "nada" } | null = null, t: unknown = null;
  const para = () => { if (t !== null) r.clear(t); t = null; };
  const cuenta = (ms: number) => { t = r.set(() => { if (!g) return; g.fase = "honda"; cb().honda(); cuenta(OTRA_MS); }, ms); };
  const fin = () => { para(); if (g) { g = null; cb().fin(); } };
  return {
    down(id: number, x: number, y: number) { if (g) { para(); g.fase = "nada"; return; } g = { id, x, y, ancla: x, fase: "toca" }; cuenta(HONDA_MS); },
    move(id: number, x: number, y: number) {
      if (!g || g.id !== id || g.fase === "nada") return;
      const dx = x - g.x, dy = y - g.y;
      if (g.fase !== "desliza") {
        if (Math.hypot(dx, dy) < ROCE_PX) return;
        if (Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) < PASO_PX) return; para(); const suelta = g.fase === "toca"; g.fase = "nada"; if (suelta) cb().vertical(dy > 0 ? 1 : -1); return; }
        para(); g.fase = "desliza";
      }
      while (g && Math.abs(x - g.ancla) >= PASO_PX) { const h = x > g.ancla ? 1 : -1; g.ancla += h * PASO_PX; cb().paso(h); }
    },
    up(id: number) { if (!g || g.id !== id) return; const toca = g.fase === "toca"; fin(); if (toca) cb().toca(); },
    cancel: fin,
    vivo: () => g !== null,
  };
}
