// Cómo se llama lo que hace una jugada de ajedrez (horquilla, clavada, enroque…) y cómo se llama la apertura.
//
// AJEDREZ_V1 - se saca mirando el tablero, no preguntando a una IA: si dice «horquilla», hay una horquilla.
import { di, lengua } from "./habla.ts";
import { a, apunta, atacada, casilla, corona, de, enJaque, escrita, especial, legales, NOMBRE, rey, tras, VALE, type Jugada, type Lado, type Posicion } from "./reglas.ts";

export const LA = ["", "el peón", "el caballo", "el alfil", "la torre", "la reina", "el rey"] as const;
export const UN = ["", "un peón", "un caballo", "un alfil", "una torre", "la reina", "el rey"] as const;
export const TEMAS = ["mate", "doble", "descubierta", "corona", "paso", "horquilla", "clavada", "enfilada", "gratis", "cambio", "captura", "enroque", "fianchetto", "desarrollo", "centro", "jaque", "tranquila"] as const;
export type Tema = typeof TEMAS[number];
export interface Motivo { tema: Tema; nombre: string; explica: string }
const tipo = (p: Posicion, c: number) => Math.abs(p.t[c]!);
const y = (x: string[]) => new Intl.ListFormat(lengua()).format(x);
/** «al alfil y a la torre». Juntar «a» y «el» solo pasa en español. */
const aQuienes = (x: string[]) => { const t = y(x.map((z) => di(z))); return lengua() === "es" ? t.replace(/\bel /g, "al ").replace(/\bla /g, "a la ") : t; };
/** «caballo a f3», «alfil come en c6», «enroque corto». */
export function hablada(p: Posicion, m: Jugada): string {
  if (especial(m) === 2) return di(a(m) > de(m) ? "enroque corto" : "enroque largo");
  const van = { pieza: di(NOMBRE[tipo(p, de(m))]!), c: casilla(a(m)) };
  return `${p.t[a(m)] || especial(m) === 1 ? di("{pieza} come en {c}", van) : di("{pieza} a {c}", van)}${corona(m) ? ` ${di("y corona {pieza}", { pieza: di(NOMBRE[corona(m)]!) })}` : ""}`;
}
/** Lo que se gana de verdad comiendo ahí, contando lo que el otro come después en la misma casilla. */
export function neto(p: Posicion, m: Jugada): number {
  const h = a(m), come = especial(m) === 1 ? 100 : VALE[tipo(p, h)]!, q = tras(p, m), otra = vuelveAComer(q, h);
  return come + (corona(m) ? VALE[corona(m)]! - 100 : 0) - (otra === undefined ? 0 : Math.max(0, neto(q, otra)));
}
const vuelveAComer = (p: Posicion, c: number) => legales(p).filter((m) => a(m) === c && p.t[c]).sort((x, z) => VALE[tipo(p, de(x))]! - VALE[tipo(p, de(z))]!)[0];
/** Piezas de ese lado que el otro puede comerse ganando algo, de más a menos. */
export function enPeligro(p: Posicion, lado: Lado): { c: number; pierde: number }[] {
  const q: Posicion = { ...p, t: p.t.slice(), reyes: [...p.reyes], turno: -lado as Lado, paso: -1 }; if (p.turno === lado && enJaque(p, lado)) return [];
  const peor = new Map<number, number>();
  for (const m of legales(q)) if (q.t[a(m)]! * lado > 0) { const n = neto(q, m); if (n > 60) peor.set(a(m), Math.max(n, peor.get(a(m)) ?? 0)); }
  return [...peor].map(([c, pierde]) => ({ c, pierde })).sort((x, z) => z.pierde - x.pierde);
}

export function motivos(p: Posicion, m: Jugada): Motivo[] {
  const l = p.turno, otro = -l as Lado, d = de(m), h = a(m), k = tipo(p, d), q = tras(p, m), kq = tipo(q, h), sale: Motivo[] = [], jaque = enJaque(q);
  const pon = (tema: Tema, nombre: string, explica: string) => { sale.push({ tema, nombre: di(nombre), explica }); }, suRey = rey(q, otro);
  const daEl = apunta(q, h).includes(suRey);
  if (jaque && !legales(q).length) {
    const fondo = otro === 1 ? 0 : 7, pasillo = (kq === 4 || kq === 5) && suRey >> 4 === fondo && h >> 4 === fondo && [15, 16, 17].map((x) => suRey + x * otro).filter((c) => !(c & 0x88)).every((c) => q.t[c]! * otro > 0);
    pon("mate", pasillo ? "mate del pasillo" : "jaque mate", di(pasillo ? "el rey está encerrado detrás de sus propios peones" : "el rey está atacado y no tiene dónde ir")); return sale;
  }
  if (jaque && !daEl && especial(m) !== 2) pon("descubierta", "jaque a la descubierta", di("al quitarse {pieza}, el jaque lo da la pieza que estaba detrás", { pieza: di(LA[k]!) }));
  if (jaque && daEl && otros(q, suRey, l, h)) pon("doble", "jaque doble", di("atacan dos piezas a la vez, así que el rey tiene que moverse sí o sí"));
  if (corona(m)) pon("corona", "coronación", di("el peón ha llegado al final y se convierte en {pieza}", { pieza: di(NOMBRE[corona(m)]!) }));
  if (especial(m) === 1) pon("paso", "comer al paso", di("un peón que acaba de avanzar dos casillas se puede comer como si solo hubiera avanzado una, y solo en ese momento"));
  if (especial(m) === 2) pon("enroque", h > d ? "enroque corto" : "enroque largo", di("el rey se guarda y la torre sale a jugar, todo en una jugada"));
  // Si se la comen sin más, no amenaza nada.
  const aguanta = !legales(q).some((x) => a(x) === h && neto(q, x) > 0);
  if (aguanta && kq !== 6) {
    const blancos = apunta(q, h).filter((c) => q.t[c]! * otro > 0 && (tipo(q, c) === 6 || VALE[tipo(q, c)]! > VALE[kq]! || (tipo(q, c) > 1 && !atacada(q, c, otro))));
    if (blancos.length > 1) pon("horquilla", kq === 2 || kq === 1 ? "horquilla" : "ataque doble", di("{pieza} ataca a la vez {lista}, y solo se puede salvar una cosa", { pieza: di(LA[kq]!), lista: aQuienes(blancos.map((c) => LA[tipo(q, c)]!)) }));
    else if (kq > 2) for (const c of apunta(q, h)) {
      if (q.t[c]! * otro <= 0) continue; const paso = direccion(h, c); let o = c + paso; while (!(o & 0x88) && !q.t[o]) o += paso;
      if (o & 0x88 || q.t[o]! * otro <= 0) continue; const delante = tipo(q, c), detras = tipo(q, o);
      if (detras === 6 && delante > 1) { pon("clavada", "clavada", di("{pieza} no se puede quitar de ahí: detrás está el rey", { pieza: di(LA[delante]!) })); break; }
      if ((delante === 6 && detras > 1) || (delante === 5 && detras === 4 && kq < 5)) { pon("enfilada", "enfilada", di("{pieza} se tiene que apartar y detrás se queda {otra}", { pieza: di(LA[delante]!), otra: di(LA[detras]!) })); break; }
    }
  }
  const come = p.t[h] ? tipo(p, h) : 0;
  if (come) { const n = neto(p, m); if (n >= VALE[come]! - 20) pon("gratis", "pieza sin defender", di(come === 4 || come === 5 ? "{pieza} estaba suelta y nadie puede volver a comer" : "{pieza} estaba suelto y nadie puede volver a comer", { pieza: di(LA[come]!) })); else if (Math.abs(VALE[k]! - VALE[come]!) <= 20) pon("cambio", "cambio", di("{pieza} por {otra}, uno por uno", { pieza: di(LA[k]!), otra: di(LA[come]!) })); else pon("captura", "captura", di("se come {pieza}", { pieza: di(UN[come]!) })); }
  if (jaque && !sale.some((x) => x.tema === "doble" || x.tema === "descubierta")) pon("jaque", "jaque", di("el rey está atacado y hay que responder ahora mismo"));
  const f = d >> 4, casa = l === 1 ? 0 : 7;
  if (!come && k === 3 && f === casa && ["b2", "g2", "b7", "g7"].includes(casilla(h))) pon("fianchetto", "fianchetto", di("el alfil se pone en la diagonal más larga del tablero. Se dice «fianqueto»"));
  else if (!come && (k === 2 || k === 3) && f === casa && p.num <= 12) pon("desarrollo", "desarrollo", di("{pieza} sale de casa. Cuantas más piezas jugando, mejor", { pieza: di(LA[k]!) }));
  if (!come && k === 1 && p.num <= 8 && ["d4", "e4", "d5", "e5"].includes(casilla(h))) pon("centro", "tomar el centro", di("desde el centro las piezas llegan a todas partes"));
  return sale;
}
const direccion = (x: number, z: number) => Math.sign((z & 7) - (x & 7)) + 16 * Math.sign((z >> 4) - (x >> 4));
const otros = (p: Posicion, c: number, l: Lado, menos: number) => { const t = p.t.slice(), x = t[menos]!; t[menos] = -Math.sign(x); return atacada({ ...p, t }, c, l); };

const APERTURAS: [string, string][] = [
  ["e4 e5 Cf3 Cc6 Ac4", "apertura italiana"], ["e4 e5 Cf3 Cc6 Ac4 Ac5", "Giuoco Piano, que en italiano es «juego tranquilo»"], ["e4 e5 Cf3 Cc6 Ac4 Cf6", "defensa de los dos caballos"], ["e4 e5 Cf3 Cc6 Ab5", "apertura española, o Ruy López"], ["e4 e5 Cf3 Cc6 d4", "apertura escocesa"], ["e4 e5 Cf3 Cf6", "defensa Petrov"], ["e4 e5 Cf3 d6", "defensa Philidor"], ["e4 e5 f4", "gambito de rey"], ["e4 e5 Cc3", "apertura vienesa"], ["e4 e5 Ac4", "apertura del alfil"], ["e4 e5 Cf3 Cc6 Cc3 Cf6", "apertura de los cuatro caballos"],
  ["e4 c5", "defensa siciliana"], ["e4 e6", "defensa francesa"], ["e4 c6", "defensa Caro-Kann"], ["e4 d5", "defensa escandinava"], ["e4 d6", "defensa Pirc"], ["e4 g6", "defensa moderna"], ["e4 Cf6", "defensa Alekhine"],
  ["d4 d5 c4", "gambito de dama"], ["d4 d5 c4 e6", "gambito de dama rehusado"], ["d4 d5 c4 dxc4", "gambito de dama aceptado"], ["d4 d5 c4 c6", "defensa eslava"], ["d4 d5 Af4", "sistema Londres"], ["d4 d5 Cf3 Cf6 Af4", "sistema Londres"], ["d4 Cf6 Af4", "sistema Londres"], ["d4 Cf6 c4 g6", "defensa india de rey"], ["d4 Cf6 c4 e6 Cc3 Ab4", "defensa nimzoindia"], ["d4 f5", "defensa holandesa"], ["c4", "apertura inglesa"], ["Cf3", "apertura Réti"], ["b3", "apertura Larsen"], ["f4", "apertura Bird"],
];
/** El nombre de la apertura si esta jugada acaba de darle uno. */
export function apertura(escritas: readonly string[]): string | undefined { const t = escritas.join(" "); const n = APERTURAS.find(([k]) => k === t)?.[1]; return n && di(n); }
/** Toda la partida apuntada. */
export const escritas = (antes: readonly Posicion[], jugadas: readonly Jugada[]) => jugadas.map((m, i) => escrita(antes[i]!, m));
