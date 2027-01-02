// Entiende una jugada de ajedrez escrita como se habla: «voy a mover la c4 al f5», «caballo a f3», «Cf3», «me enroco».
//
// AJEDREZ_V1 - si no es una jugada devuelve «charla» y contesta el tutor. Si no se puede hacer, dice por qué.
import { a, apunta, atacada, casilla, copia, corona, de, enJaque, especial, generadas, legales, numero, type Jugada, type Lado, type Posicion } from "./reglas.ts";
import { di, mayuscula } from "./habla.ts";
import { LA, UN } from "./temas.ts";

export type Leido = { que: "jugada"; m: Jugada; /** Pregunta por ella, no la hace. */ duda: boolean } | { que: "imposible"; por: string } | { que: "varias"; cuales: Jugada[]; por: string } | { que: "charla" };
const PIEZA: [RegExp, number][] = [[/\b(peon|peones|pawn)\b/, 1], [/\b(caballo|caballito)s?\b/, 2], [/\balfil(es)?\b/, 3], [/\btorres?\b/, 4], [/\b(reina|dama)s?\b/, 5], [/\brey\b/, 6]];
const LETRAS: Record<string, number> = { p: 1, c: 2, a: 3, t: 4, d: 5, r: 6 }, INGLES: Record<string, number> = { n: 2, b: 3, r: 4, q: 5, k: 6 };
const COMO = ["", "El peón avanza recto y come en diagonal", "El caballo salta en forma de L: dos casillas y una de lado", "El alfil va en diagonal", "La torre va en línea recta", "La reina va recta o en diagonal, lo lejos que quiera", "El rey va de una en una"];
const NUM: Record<string, string> = { uno: "1", dos: "2", tres: "3", cuatro: "4", cinco: "5", seis: "6", siete: "7", ocho: "8" };
const COLUMNA: Record<string, string> = { be: "b", ce: "c", efe: "f", ge: "g", hache: "h" };
const piezaEn = (t: string) => PIEZA.find(([r]) => r.test(t))?.[1];

export function lee(texto: string, p: Posicion): Leido {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9=?\-¿ ]+/g, " ")
    .replace(/\b([a-h]|be|ce|efe|ge|hache) (uno|dos|tres|cuatro|cinco|seis|siete|ocho)\b/g, (_, c: string, n: string) => (COLUMNA[c] ?? c) + NUM[n]).replace(/\b([b-h]) ([1-8])\b/g, "$1$2").replace(/\s+/g, " ").trim();
  const charla: Leido = { que: "charla" }; if (!t || /^no\b/.test(t) || t.length > 160) return charla;
  const tantea = /\b(que tal si|que pasa si|que te parece|y si|puedo|podria|deberia|es buena?|esta bien|seria)\b/.test(t), duda = tantea || t.includes("?");
  if (!tantea && /^¿? ?(que|cual|cuales|como|por que|cuando|donde|quien|cuanto|explica|dime)\b/.test(t)) return charla;
  if (/\bcomo (se )?(muev|hac|funcion|enroc)/.test(t)) return charla;
  const todas = legales(p), l = p.turno, da = (ms: Jugada[]): Leido => ms.length === 1 ? { que: "jugada", m: ms[0]!, duda } : { que: "varias", cuales: ms, por: ms.every((m) => corona(m)) ? di("¿En qué lo conviertes?") : di("Hay más de una que puede. ¿Cuál?") };

  if (/\b(enroc\w*|enroque|0-0(-0)?|o-o(-o)?)\b/.test(t)) {
    const largo = /\blargo\b|0-0-0|o-o-o/.test(t), corto = /\bcorto\b/.test(t), hay = todas.filter((m) => especial(m) === 2), suyas = largo ? hay.filter((m) => a(m) < de(m)) : corto || /0-0|o-o/.test(t) ? hay.filter((m) => a(m) > de(m)) : hay;
    if (suyas.length) return suyas.length === 1 ? da(suyas) : { que: "varias", cuales: suyas, por: di("Puedes hacer los dos. ¿Corto o largo?") }; return { que: "imposible", por: sinEnroque(p, largo) };
  }
  const quiere = piezaEn(t.split(/\b(?:coron\w*|convier\w*|promoci\w*)\b/)[1] ?? "") ?? LETRAS[/=([dtac])/.exec(t)?.[1] ?? ""] ?? (/\bcoron/.test(t) || /=/.test(t) ? 5 : undefined);
  const elige = (ms: Jugada[]) => ms.some((m) => corona(m)) ? ms.filter((m) => corona(m) === (quiere ?? 5)) : ms;
  const frase = t.split(/\b(?:coron\w*|convier\w*|promoci\w*)\b/)[0]!.replace(/=[a-z]/, " ");
  const vistas = [...frase.matchAll(/(?:^|[\s¿-])([a-z]?)([a-h]?)([1-8]?)-?x?([a-h][1-8])(?=$|[\s?=-])/g)], casillas = [...frase.matchAll(/([a-h][1-8])/g)].map((x) => numero(x[1]!));
  if (casillas.length > 2) return charla;
  if (casillas.length === 2 && casillas[0] !== casillas[1]) {
    const [d, h] = casillas as [number, number], ms = elige(todas.filter((m) => de(m) === d && a(m) === h)); return ms.length ? da(ms) : { que: "imposible", por: porQue(p, d, h) };
  }
  const mia = piezaEn(frase.split(/\b(?:come|como|comer|comerme|captura|capturo|mata|mato|por)\b/)[0] ?? "") ?? undefined;
  if (casillas.length === 1) {
    const h = casillas[0]!, corta = frase.replace(/[¿?]/g, "").trim().split(" ").length <= 3, verbo = /\b(muev|mov|voy|va\b|ir\b|llev|pon|jueg|jug|come|como|captur|avanz|sub|salt|sac|\ba\b)/.test(frase); if (!corta && !verbo) return charla;
    const van = todas.filter((m) => a(m) === h); let ms: Jugada[] = [];
    const k = mia; if (k) ms = van.filter((m) => Math.abs(p.t[de(m)]!) === k);
    else {
      const v = vistas.at(-1), pre = v ? `${v[1]}${v[2]}` : "", fila = v?.[3];
      if (!pre) ms = van.filter((m) => p.t[de(m)] === l);
      else {
        const col = pre.at(-1)!, sola = pre.length === 1;
        if (sola && /[a-h]/.test(col) && !fila) ms = van.filter((m) => p.t[de(m)] === l && casilla(de(m))[0] === col);
        for (const mapa of [LETRAS, INGLES]) if (!ms.length && mapa[pre[0]!]) ms = van.filter((m) => Math.abs(p.t[de(m)]!) === mapa[pre[0]!] && (sola || casilla(de(m))[0] === col) && (!fila || casilla(de(m))[1] === fila));
        if (!ms.length && LETRAS[pre[0]!]) return { que: "imposible", por: ninguna(p, LETRAS[pre[0]!]!, h) };
      }
      if (!ms.length) { if (!van.length) return { que: "imposible", por: di("Ninguna pieza tuya puede ir a {c} ahora.", { c: casilla(h) }) }; return { que: "varias", cuales: elige(van), por: di("¿Con qué pieza vas a {c}?", { c: casilla(h) }) }; }
    }
    ms = elige(ms); return ms.length ? da(ms) : { que: "imposible", por: ninguna(p, k!, h) };
  }
  // «me como la reina», «el alfil come el caballo»
  const come = /\b(?:come|como|comer|comerme|captura|capturo|mata|mato)\b(.*)/.exec(frase), presa = come && piezaEn(come[1]!);
  if (presa) { const ms = elige(todas.filter((m) => (Math.abs(p.t[a(m)]!) === presa || (presa === 1 && especial(m) === 1)) && (!mia || Math.abs(p.t[de(m)]!) === mia))); return ms.length ? da(ms) : { que: "imposible", por: mia ? di("Ahora no puedes comerte {presa} con {pieza}.", { presa: di(UN[presa]!), pieza: di(LA[mia]!) }) : di("Ahora no puedes comerte {presa}.", { presa: di(UN[presa]!) }) }; }
  return charla;
}

const ninguna = (p: Posicion, k: number, h: number) => { const suyas = [...p.t.keys()].filter((c) => !(c & 0x88) && p.t[c] === k * p.turno); return suyas.length === 1 ? porQue(p, suyas[0]!, h) : `${mayuscula(di("{pieza} no puede ir a {c} ahora.", { pieza: di(LA[k]!), c: casilla(h) }))} ${di(COMO[k]!)}.`; };
/** Por qué no se puede ir de una casilla a otra. */
export function porQue(p: Posicion, d: number, h: number): string {
  const x = p.t[d]!, l = p.turno, k = Math.abs(x), C = casilla(d), H = casilla(h);
  if (!x) return di("En {c} no hay ninguna pieza.", { c: C }); if (x * l < 0) return di("Lo que hay en {c} no es tuyo.", { c: C });
  if (p.t[h]! * l > 0) return di("En {c} ya hay una pieza tuya.", { c: H });
  if (generadas(p).some((m) => de(m) === d && a(m) === h)) return enJaque(p) ? di("Tu rey está en jaque: eso no lo arregla.") : k === 6 ? di("En {c} tu rey estaría en jaque.", { c: H }) : di(k === 4 || k === 5 ? "Si quitas {pieza} de {c}, tu rey se queda en jaque. Está clavada." : "Si quitas {pieza} de {c}, tu rey se queda en jaque. Está clavado.", { pieza: di(LA[k]!), c: C });
  const sinNada: Posicion = { ...copia(p), t: p.t.map((v, c) => c === d || c === h ? v : 0) as Int8Array };
  if (k !== 2 && (k === 1 ? (h & 7) === (d & 7) && (h - d) * l > 0 && (h - d) * l <= (d >> 4 === (l === 1 ? 1 : 6) ? 32 : 16) : apunta(sinNada, d).includes(h))) return di("Hay una pieza en medio y {pieza} no salta.", { pieza: di(LA[k]!) });
  return `${di(COMO[k]!)}. ${di("De {c} a {h} no llega.", { c: C, h: H })}`;
}
function sinEnroque(p: Posicion, largo: boolean): string {
  const l = p.turno, c = p.reyes[l === 1 ? 0 : 1], bits = (l === 1 ? 1 : 4) * (largo ? 2 : 1), otro = -l as Lado;
  if (enJaque(p)) return di("En jaque no se puede enrocar."); if (!(p.enroque & bits)) return di(largo ? "No puedes enrocar en largo: el rey o esa torre ya se han movido." : "No puedes enrocar en corto: el rey o esa torre ya se han movido.");
  if ((largo ? [-1, -2, -3] : [1, 2]).some((x) => p.t[c + x])) return di("Para enrocar no puede haber nada entre el rey y la torre."); if ((largo ? [-1, -2] : [1, 2]).some((x) => atacada(p, c + x, otro))) return di("El rey no puede pasar por una casilla atacada, y ahí apunta una pieza del rival."); return di("Ahora no se puede enrocar.");
}
