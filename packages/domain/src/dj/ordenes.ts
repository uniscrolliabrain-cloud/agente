// CURSO_DJ_V1 - las órdenes con las que Gonzo o Maya mueven la mesa: «[graves a -100]». Las usan las clases y lo que contestan. Lo que no esté en la lista no hace nada.
export type Plato = "a" | "b";
export type Orden =
  | { que: "play" | "para" | "cue" | "sync" | "otra"; plato: Plato }
  | { que: "agudos" | "medios" | "graves" | "filtro" | "volumen"; plato: Plato; a: number }
  | { que: "pitch"; plato: Plato; a: number }
  | { que: "bucle"; plato: Plato; golpes: number }
  | { que: "eco" | "sala" | "corte"; plato: Plato; golpes: number }
  | { que: "cruce"; a: number }
  | { que: "espera"; golpes: number }
  | { que: "frase" }
  | { que: "mira"; cosa: Cosa; plato: Plato | null };
export const COSAS = ["play", "cue", "sync", "pitch", "disco", "agudos", "medios", "graves", "filtro", "volumen", "cruce", "puntos", "ondas"] as const;
export type Cosa = (typeof COSAS)[number];
const tope = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export function orden(texto: string): Orden | null {
  const [que = "", x = "", y = ""] = texto.trim().toLowerCase().split(/\s+/), plato = x === "a" || x === "b" ? x : null, n = (v: string) => /^[+-]?\d+([.,]\d+)?%?$/.test(v) ? Number(v.replace(",", ".").replace("%", "")) : null;
  if (que === "frase") return { que }; if (que === "cruce") { const a = x === "a" ? -100 : x === "b" ? 100 : n(x); return a === null ? null : { que, a: tope(a, -100, 100) / 100 }; }
  if (que === "espera") { const g = n(x); return g === null ? null : { que, golpes: tope(Math.round(g), 1, 32) }; }
  if (que === "mira") return (COSAS as readonly string[]).includes(x) ? { que, cosa: x as Cosa, plato: y === "a" || y === "b" ? y : null } : null;
  if (!plato) return null; const v = n(y);
  switch (que) {
    case "play": case "para": case "cue": case "sync": case "otra": return { que, plato };
    case "agudos": case "medios": case "graves": case "filtro": return v === null ? null : { que, plato, a: tope(v, -100, 100) / 100 };
    case "volumen": return v === null ? null : { que, plato, a: tope(v, 0, 100) / 100 };
    case "pitch": return v === null ? null : { que, plato, a: tope(v, -8, 8) / 100 };
    case "bucle": return v === 1 || v === 4 || v === 8 || v === 16 ? { que, plato, golpes: v } : null;
    case "eco": case "sala": case "corte": return { que, plato, golpes: tope(Math.round(v ?? 4), 1, 16) };
    default: return null;
  }
}
/** Separa lo que se dice de lo que se hace. Una orden mal escrita se quita sin más. */
export function separa(texto: string, maximo = 12): { decir: string; hace: Orden[] } {
  const hace: Orden[] = []; const decir = texto.replace(/\[([^\]\n]{1,60})\]/g, (_, d: string) => { for (const una of d.split(";")) { const o = orden(una); if (o && hace.length < maximo) hace.push(o); } return " "; }).replace(/\s+([.,;:!?])/g, "$1").replace(/\s{2,}/g, " ").trim(); return { decir, hace };
}
export const ordenes = (texto: string): Orden[] => texto.split(";").flatMap((x) => orden(x) ?? []);
