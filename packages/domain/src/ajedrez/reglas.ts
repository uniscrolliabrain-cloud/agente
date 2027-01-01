// Las reglas del ajedrez: el tablero, qué jugadas valen, jaque, mate, tablas y cómo se escribe cada jugada en español.
//
// AJEDREZ_V1 - escrito aquí, sin librería: lo usan igual el móvil (que calcula) y el servidor (que comprueba la partida).
// El tablero es de 16 x 8 y la mitad sobra: una casilla está dentro si `(c & 0x88) === 0`. a1 es 0, h1 es 7, a2 es 16.
export type Lado = 1 | -1;
/** 1 peón, 2 caballo, 3 alfil, 4 torre, 5 dama, 6 rey. En negativo, las negras. */
export type Tipo = 1 | 2 | 3 | 4 | 5 | 6;
export interface Posicion { t: Int8Array; turno: Lado; /** 1 y 2, corto y largo de blancas; 4 y 8, de negras. */ enroque: number; /** Casilla donde se puede comer al paso, o -1. */ paso: number; media: number; num: number; reyes: [number, number] }
/** Origen, destino, en qué corona y si es al paso (1), enroque (2) o salto de dos (3), todo en un número. */
export type Jugada = number;
export const de = (m: Jugada) => m & 127, a = (m: Jugada) => (m >> 7) & 127, corona = (m: Jugada) => (m >> 14) & 7, especial = (m: Jugada) => (m >> 17) & 3;
const hace = (d: number, h: number, c = 0, e = 0): Jugada => d | (h << 7) | (c << 14) | (e << 17);
export const VALE = [0, 100, 320, 330, 500, 900, 20000] as const;
export const NOMBRE = ["", "peón", "caballo", "alfil", "torre", "reina", "rey"] as const;
const LETRA = ["", "", "C", "A", "T", "D", "R"], FEN = " pnbrqk";
const SALTOS: Record<number, number[]> = { 2: [33, 31, 18, 14, -33, -31, -18, -14], 3: [17, 15, -17, -15], 4: [16, 1, -16, -1], 5: [17, 15, -17, -15, 16, 1, -16, -1], 6: [17, 15, -17, -15, 16, 1, -16, -1] };

export const casilla = (c: number) => "abcdefgh"[c & 7]! + ((c >> 4) + 1);
export const numero = (s: string) => (s.charCodeAt(1) - 49) * 16 + s.charCodeAt(0) - 97;
export const INICIO = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
export function desdeFen(fen: string): Posicion {
  const [filas, turno, enr, paso, media, num] = fen.split(" "), t = new Int8Array(128), reyes: [number, number] = [0, 0];
  filas!.split("/").forEach((fila, i) => { let c = (7 - i) * 16; for (const x of fila) { if (/\d/.test(x)) { c += Number(x); continue; } const k = FEN.indexOf(x.toLowerCase()), blanca = x !== x.toLowerCase(); t[c] = blanca ? k : -k; if (k === 6) reyes[blanca ? 0 : 1] = c; c++; } });
  return { t, turno: turno === "b" ? -1 : 1, enroque: [..."KQkq"].reduce((s, x, i) => s + (enr?.includes(x) ? 1 << i : 0), 0), paso: !paso || paso === "-" ? -1 : numero(paso), media: Number(media ?? 0), num: Number(num ?? 1), reyes };
}
export const inicio = () => desdeFen(INICIO);
export const copia = (p: Posicion): Posicion => ({ ...p, t: p.t.slice(), reyes: [...p.reyes] });
/** Lo que distingue una posición de otra: sirve para ver si se ha repetido. */
export const huella = (p: Posicion) => `${p.t.join()}/${p.turno}/${p.enroque}/${p.paso >= 0 && legales(p).some((m) => especial(m) === 1) ? p.paso : "-"}`;

/** ¿Llega alguna pieza de ese lado a la casilla? */
export function atacada(p: Posicion, c: number, lado: Lado): boolean {
  const { t } = p;
  for (const d of [15, 17]) { const o = c - d * lado; if (!(o & 0x88) && t[o] === lado) return true; }
  for (const d of SALTOS[2]!) { const o = c + d; if (!(o & 0x88) && t[o] === 2 * lado) return true; }
  for (const d of SALTOS[6]!) {
    const recto = d === 1 || d === -1 || d === 16 || d === -16; let o = c + d, lejos = false;
    while (!(o & 0x88)) { const x = t[o]! * lado; if (x) { if (x === 5 || x === (recto ? 4 : 3) || (x === 6 && !lejos)) return true; break; } o += d; lejos = true; }
  }
  return false;
}
export const rey = (p: Posicion, lado: Lado) => p.reyes[lado === 1 ? 0 : 1];
export const enJaque = (p: Posicion, lado: Lado = p.turno) => atacada(p, rey(p, lado), -lado as Lado);

/** Casillas a las que apunta la pieza que está en `c`, haya lo que haya en ellas. */
export function apunta(p: Posicion, c: number): number[] {
  const x = p.t[c]!, k = Math.abs(x), sale: number[] = [];
  if (k === 1) return [15, 17].map((d) => c + d * x).filter((o) => !(o & 0x88));
  for (const d of SALTOS[k] ?? []) { let o = c + d; while (!(o & 0x88)) { sale.push(o); if (p.t[o] || k === 2 || k === 6) break; o += d; } }
  return sale;
}
/** Jugadas sin mirar todavía si el rey propio queda en jaque. Con `solo`, nada más que comer y coronar. */
export function generadas(p: Posicion, solo = false): Jugada[] {
  const { t, turno: l } = p, sale: Jugada[] = [];
  for (let c = 0; c < 120; c++) {
    if (c & 0x88) { c += 7; continue; }
    const x = t[c]! * l; if (x <= 0) continue;
    if (x === 1) {
      const fin = l === 1 ? 7 : 0, pon = (h: number, e = 0) => { if (h >> 4 === fin) for (const q of [5, 2, 4, 3]) sale.push(hace(c, h, q)); else sale.push(hace(c, h, 0, e)); };
      const h = c + 16 * l; if (!t[h] && (!solo || h >> 4 === fin)) { pon(h); if (!solo && c >> 4 === (l === 1 ? 1 : 6) && !t[h + 16 * l]) pon(h + 16 * l, 3); }
      for (const d of [15, 17]) { const o = c + d * l; if (o & 0x88) continue; if (t[o]! * l < 0) pon(o); else if (o === p.paso) pon(o, 1); }
      continue;
    }
    for (const d of SALTOS[x]!) { let o = c + d; while (!(o & 0x88)) { const y = t[o]! * l; if (y > 0) break; if (y < 0 || !solo) sale.push(hace(c, o)); if (y < 0 || x === 2 || x === 6) break; o += d; } }
    if (x === 6 && !solo) {
      const corto = l === 1 ? 1 : 4, largo = corto * 2, otro = -l as Lado;
      if ((p.enroque & (corto | largo)) && !atacada(p, c, otro)) {
        if ((p.enroque & corto) && !t[c + 1] && !t[c + 2] && !atacada(p, c + 1, otro)) sale.push(hace(c, c + 2, 0, 2));
        if ((p.enroque & largo) && !t[c - 1] && !t[c - 2] && !t[c - 3] && !atacada(p, c - 1, otro)) sale.push(hace(c, c - 2, 0, 2));
      }
    }
  }
  return sale;
}
const QUITA: Record<number, number> = { 0: 2, 4: 3, 7: 1, 112: 8, 116: 12, 119: 4 };
export interface Vuelta { m: Jugada; come: number; enroque: number; paso: number; media: number }
/** Hace la jugada sobre la misma posición. `deshace` con lo que devuelve la deja como estaba. */
export function mueve(p: Posicion, m: Jugada): Vuelta {
  const { t, turno: l } = p, d = de(m), h = a(m), e = especial(m), x = t[d]!, v: Vuelta = { m, come: e === 1 ? -l : t[h]!, enroque: p.enroque, paso: p.paso, media: p.media };
  t[d] = 0; t[h] = corona(m) ? corona(m) * l : x;
  if (e === 1) t[h - 16 * l] = 0;
  if (e === 2) { if (h > d) { t[h - 1] = t[h + 1]!; t[h + 1] = 0; } else { t[h + 1] = t[h - 2]!; t[h - 2] = 0; } }
  if (x === 6 * l) p.reyes[l === 1 ? 0 : 1] = h;
  p.enroque &= ~((QUITA[d] ?? 0) | (QUITA[h] ?? 0)); p.paso = e === 3 ? d + 16 * l : -1;
  p.media = v.come || Math.abs(x) === 1 ? 0 : p.media + 1; if (l === -1) p.num++; p.turno = -l as Lado; return v;
}
export function deshace(p: Posicion, v: Vuelta): void {
  const l = -p.turno as Lado, { t } = p, d = de(v.m), h = a(v.m), e = especial(v.m), x = corona(v.m) ? l : t[h]!;
  t[d] = x; t[h] = e === 1 ? 0 : v.come;
  if (e === 1) t[h - 16 * l] = v.come;
  if (e === 2) { if (h > d) { t[h + 1] = t[h - 1]!; t[h - 1] = 0; } else { t[h - 2] = t[h + 1]!; t[h + 1] = 0; } }
  if (x === 6 * l) p.reyes[l === 1 ? 0 : 1] = d;
  p.enroque = v.enroque; p.paso = v.paso; p.media = v.media; p.turno = l; if (l === -1) p.num--;
}
export function legales(p: Posicion): Jugada[] {
  const l = p.turno; return generadas(p).filter((m) => { const v = mueve(p, m), vale = !enJaque(p, l); deshace(p, v); return vale; });
}
export const tras = (p: Posicion, m: Jugada): Posicion => { const q = copia(p); mueve(q, m); return q; };
/** e2e4, y e7e8d si corona. Es como se guarda. */
export const clave = (m: Jugada) => casilla(de(m)) + casilla(a(m)) + ["", "", "c", "a", "t", "d"][corona(m)]!;

export type Fin = "mate" | "ahogado" | "repetida" | "cincuenta" | "material";
/** Una partida vuelta a jugar desde el principio. `null` si alguna jugada no vale. */
export interface Partida { p: Posicion; antes: Posicion[]; jugadas: Jugada[]; fin: Fin | null }
export function acaba(p: Posicion, antes: readonly Posicion[]): Fin | null {
  if (!legales(p).length) return enJaque(p) ? "mate" : "ahogado";
  const quedan = [...p.t].filter((x) => x && Math.abs(x) !== 6).map(Math.abs); if (!quedan.length || (quedan.length === 1 && (quedan[0] === 2 || quedan[0] === 3))) return "material";
  if (p.media >= 100) return "cincuenta";
  if (p.media >= 8) { const h = huella(p); if (antes.filter((x) => huella(x) === h).length >= 2) return "repetida"; }
  return null;
}
export function rehace(claves: readonly string[]): Partida | null {
  let p = inicio(); const antes: Posicion[] = [], jugadas: Jugada[] = [];
  for (const k of claves) { const m = legales(p).find((x) => clave(x) === k); if (m === undefined) return null; antes.push(p); jugadas.push(m); p = tras(p, m); }
  return { p, antes, jugadas, fin: acaba(p, antes) };
}
/** Como se apunta en español: Cf3, exd5, 0-0, Dxf7#. */
export function escrita(p: Posicion, m: Jugada): string {
  const d = de(m), h = a(m), k = Math.abs(p.t[d]!), come = p.t[h] !== 0 || especial(m) === 1, q = tras(p, m), fin = enJaque(q) ? legales(q).length ? "+" : "#" : "";
  if (especial(m) === 2) return (h > d ? "0-0" : "0-0-0") + fin;
  if (k === 1) return (come ? casilla(d)[0]! + "x" : "") + casilla(h) + (corona(m) ? `=${LETRA[corona(m)]}` : "") + fin;
  const otras = legales(p).filter((x) => x !== m && a(x) === h && p.t[de(x)] === p.t[d]).map(de);
  const cual = !otras.length ? "" : otras.every((o) => (o & 7) !== (d & 7)) ? casilla(d)[0]! : otras.every((o) => o >> 4 !== d >> 4) ? casilla(d)[1]! : casilla(d);
  return LETRA[k]! + cual + (come ? "x" : "") + casilla(h) + fin;
}
