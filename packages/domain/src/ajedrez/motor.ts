// El que calcula al ajedrez: prueba jugadas y respuestas durante un rato y dice cuánto vale cada una. No usa IA.
//
// AJEDREZ_V1 - de aquí salen los avisos y las pistas de Maya y Gonzo, y las jugadas del rival. Corre en el móvil, en un
// hilo aparte. Las jugadas que quedan a más de MARGEN de la mejor no se afinan: se sabe que son malas, no cuánto.
import { a, corona, de, deshace, enJaque, generadas, legales, mueve, VALE, type Jugada, type Posicion } from "./reglas.ts";

export const MATE = 30000, MARGEN = 500;
const PESO_FASE = [0, 0, 1, 1, 2, 4, 0];
const centro = (c: number) => { const x = Math.abs((c & 7) * 2 - 7), y = Math.abs((c >> 4) * 2 - 7); return 7 - (x + y) / 2; };
// Lo que gana cada pieza por estar donde está, visto desde las blancas. [medio juego, final]
const SITIO: [Int16Array, Int16Array][] = Array.from({ length: 7 }, (_, k) => {
  const medio = new Int16Array(128), final = new Int16Array(128);
  for (let c = 0; c < 120; c++) {
    if (c & 0x88) continue; const f = c >> 4, x = c & 7, z = centro(c), dentro = x > 1 && x < 6;
    const [m, e] = k === 1 ? [(f - 1) * 4 + (dentro ? (f - 1) * 6 : 0) + ((x === 3 || x === 4) && f === 1 ? -14 : 0) + (f === 6 ? 40 : 0), (f - 1) ** 2 * 4]
      : k === 2 ? [z * 9 - 32 - (f === 0 ? 10 : 0), z * 7 - 26] : k === 3 ? [z * 5 - 14 - (f === 0 ? 12 : 0) + (f === 1 && (x === 1 || x === 6) ? 12 : 0), z * 4 - 12]
      : k === 4 ? [(f === 6 ? 18 : 0) + (f === 0 && (x === 3 || x === 4) ? 9 : 0), f === 6 ? 12 : 0] : k === 5 ? [z * 2 - 5 - (f > 1 && f < 5 ? 6 : 0), z * 5 - 14]
      : k === 6 ? [f === 0 ? (x === 6 || x === 1 || x === 2 ? 34 : x === 4 ? 0 : 6) : -f * 22, z * 8 - 28] : [0, 0];
    medio[c] = m; final[c] = e;
  }
  return [medio, final];
});
/** Cuánto le va bien a quien le toca mover, en centésimas de peón. */
export function vale(p: Posicion): number {
  const { t } = p; let m = 0, e = 0, fase = 0, material = 0; const alfiles = [0, 0], peones = [new Int8Array(8), new Int8Array(8)];
  for (let c = 0; c < 120; c++) {
    if (c & 0x88) { c += 7; continue; } const x = t[c]!; if (!x) continue;
    const l = x > 0 ? 1 : -1, k = x * l, s = l === 1 ? c : c ^ 112, v = VALE[k]! * l; if (k !== 6) material += v;
    m += SITIO[k]![0][s]! * l; e += SITIO[k]![1][s]! * l; fase += PESO_FASE[k]!;
    if (k === 3) alfiles[l === 1 ? 0 : 1]!++; if (k === 1) peones[l === 1 ? 0 : 1]![c & 7]!++;
  }
  let extra = (alfiles[0]! > 1 ? 30 : 0) - (alfiles[1]! > 1 ? 30 : 0);
  for (const i of [0, 1]) for (let x = 0; x < 8; x++) { const n = peones[i]![x]!; if (n) extra -= ((n - 1) * 14 + (!(peones[i]![x - 1] || peones[i]![x + 1]) ? 10 : 0)) * (i ? -1 : 1); }
  // Con mucha ventaja y poco en el tablero, se empuja al rey contrario a la esquina: si no, no sabría dar mate.
  if (fase < 9 && Math.abs(material) > 350) { const g = material > 0 ? 0 : 1, suyo = p.reyes[1 - g]!, mio = p.reyes[g]!; e += ((7 - centro(suyo)) * 14 - Math.max(Math.abs((suyo & 7) - (mio & 7)), Math.abs((suyo >> 4) - (mio >> 4))) * 9) * (g ? -1 : 1); }
  const f = Math.min(24, fase); return Math.round((material + extra + (m * f + e * (24 - f)) / 24) * p.turno) + 8;
}

class Tiempo extends Error {}
export interface Opcion { m: Jugada; /** Para quien mueve. MATE menos las medias jugadas que faltan, si hay mate. */ puntos: number }
export interface Analisis { opciones: Opcion[]; hondo: number }
/** Todas las jugadas, de mejor a peor. Para al pasar `ms` y se queda con la última vuelta entera. */
export function analiza(p: Posicion, { ms = 700, hondo = 12, margen = MARGEN, reloj = () => performance.now() }: { ms?: number; hondo?: number; margen?: number; reloj?: () => number } = {}): Analisis {
  const tope = reloj() + ms, asesinas: Jugada[] = []; let nodos = 0, puede = false;
  const orden = (ms: Jugada[], ply: number) => {
    const nota = (m: Jugada) => { const y = Math.abs(p.t[a(m)]!); return y ? 1000 + y * 10 - Math.abs(p.t[de(m)]!) : corona(m) ? 990 + corona(m) : m === asesinas[ply] ? 900 : 0; };
    return ms.map((m) => [nota(m), m] as const).sort((x, y) => y[0] - x[0]).map((x) => x[1]);
  };
  const cuenta = () => { if (puede && (++nodos & 1023) === 0 && reloj() > tope) throw new Tiempo(); };
  const calma = (alfa: number, beta: number, ply: number): number => {
    cuenta(); const l = p.turno, jaque = ply < 24 && enJaque(p); let mejor = -MATE + ply;
    if (!jaque) { mejor = vale(p); if (mejor >= beta || ply > 40) return mejor; if (mejor > alfa) alfa = mejor; }
    for (const m of orden(generadas(p, !jaque), ply)) {
      if (!jaque && !corona(m) && mejor + VALE[Math.abs(p.t[a(m)]!)]! + 200 < alfa) continue;
      const v = mueve(p, m); if (enJaque(p, l)) { deshace(p, v); continue; }
      let x: number; try { x = -calma(-beta, -alfa, ply + 1); } finally { deshace(p, v); }
      if (x > mejor) { mejor = x; if (x > alfa) alfa = x; if (alfa >= beta) break; }
    }
    return mejor;
  };
  const busca = (n: number, alfa: number, beta: number, ply: number): number => {
    const l = p.turno, jaque = enJaque(p); if (jaque && ply < 16) n++;
    if (n <= 0) return calma(alfa, beta, ply);
    cuenta(); if (p.media >= 100) return 0; let mejor = -MATE + ply, hay = false;
    for (const m of orden(generadas(p), ply)) {
      const v = mueve(p, m); if (enJaque(p, l)) { deshace(p, v); continue; }
      let x: number; try { x = hay ? -busca(n - 1, -alfa - 1, -alfa, ply + 1) : -busca(n - 1, -beta, -alfa, ply + 1); if (hay && x > alfa && x < beta) x = -busca(n - 1, -beta, -alfa, ply + 1); } finally { deshace(p, v); }
      hay = true; if (x > mejor) { mejor = x; if (x > alfa) alfa = x; if (alfa >= beta) { if (!v.come) asesinas[ply] = m; break; } }
    }
    return hay ? mejor : jaque ? mejor : 0;
  };
  let opciones: Opcion[] = orden(legales(p), 0).map((m) => ({ m, puntos: 0 })), hecho = 0;
  for (let n = 1; n <= hondo && opciones.length; n++) {
    puede = n > 2; let mejor = -MATE; const van: Opcion[] = [];
    try { for (const { m } of opciones) { const v = mueve(p, m); let x: number; try { x = -busca(n - 1, -MATE, -(mejor - margen), 1); } finally { deshace(p, v); } van.push({ m, puntos: x }); if (x > mejor) mejor = x; } } catch (e) { if (e instanceof Tiempo) break; throw e; }
    opciones = van.sort((x, y) => y.puntos - x.puntos); hecho = n;
    if (Math.abs(mejor) > MATE - n - 2) break;
  }
  return { opciones, hondo: hecho };
}

export const NIVELES = ["facil", "normal", "dificil"] as const;
export type Nivel = typeof NIVELES[number];
/** La jugada del rival. En fácil y normal calcula menos y a veces elige una peor, pero nunca al azar entre todas. */
export function responde(p: Posicion, nivel: Nivel, azar: () => number = Math.random, ms = 900): Jugada {
  const { opciones } = analiza(p, nivel === "facil" ? { hondo: 1, ms } : nivel === "normal" ? { hondo: 3, ms } : { ms, margen: 40 }), mejor = opciones[0]!;
  const suelta = nivel === "facil" ? (azar() < 0.25 ? 340 : 150) : nivel === "normal" ? 45 : 12, cerca = opciones.filter((o) => o.puntos >= mejor.puntos - suelta && mejor.puntos < MATE - 100);
  return (cerca.length ? cerca[Math.floor(azar() * cerca.length)]! : mejor).m;
}
/** De -1 (perdido) a 1 (ganado). Perder un peón pesa mucho con la partida igualada y casi nada si ya está ganada. */
export const posibilidades = (puntos: number) => 2 / (1 + Math.exp(-0.00368 * Math.max(-1500, Math.min(1500, puntos)))) - 1;
export const enCuantas = (puntos: number) => puntos > MATE - 100 ? Math.ceil((MATE - puntos) / 2) : 0;
