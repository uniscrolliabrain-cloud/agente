// Lo que dicen Maya y Gonzo al ajedrez: cuándo avisan antes de mover, qué pista dan y cómo explican lo que ha pasado.
//
// AJEDREZ_V1 - todo sale del cálculo de la partida (motor.ts) y de lo que hay en el tablero (temas.ts). La pista nunca dice la
// jugada: solo la pieza, la idea y el lado del tablero. A la IA tampoco se le cuenta, así que no la puede soplar.
import { di, mayuscula } from "./habla.ts";
import { enCuantas, posibilidades, type Opcion } from "./motor.ts";
import { a, casilla, de, enJaque, especial, tras, type Jugada, type Lado, type Partida, type Posicion } from "./reglas.ts";
import { enPeligro, escritas, hablada, LA, motivos, neto, type Motivo, type Tema } from "./temas.ts";

export type Grado = "mejor" | "bien" | "floja" | "fallo" | "gordo";
export interface Valor { grado: Grado; mejor: Jugada; /** Había mate y esta jugada no lo da. */ mate: boolean }
export function valora(opciones: readonly Opcion[], m: Jugada): Valor {
  const top = opciones[0]!, suya = opciones.find((o) => o.m === m) ?? top, baja = posibilidades(top.puntos) - posibilidades(suya.puntos), mate = enCuantas(top.puntos) > 0 && enCuantas(top.puntos) <= 2 && !enCuantas(suya.puntos), pierde = enCuantas(-suya.puntos) > 0 && !enCuantas(-top.puntos);
  return { mejor: top.m, mate, grado: pierde || baja >= 0.35 ? "gordo" : mate || baja >= 0.2 ? "fallo" : baja >= 0.1 ? "floja" : baja > 0.03 ? "bien" : "mejor" };
}
/** Lo gordo se avisa siempre. De lo demás, uno sí y otro no: también se aprende metiendo la pata. */
export const avisa = (v: Valor, dejado: boolean) => v.grado === "gordo" || v.mate || (v.grado === "fallo" && dejado);

export interface Pista { pieza: number; tema: Tema; lado: "rey" | "reina"; salva: boolean }
export function pistaDe(p: Posicion, mejor: Jugada): Pista {
  const l = p.turno, riesgo = enPeligro(p, l), tema = motivos(p, mejor)[0]?.tema ?? "tranquila";
  return { pieza: Math.abs(p.t[de(mejor)]!), tema, lado: (a(mejor) & 7) > 3 ? "rey" : "reina", salva: tema !== "mate" && riesgo.length > 0 && enPeligro(tras(p, mejor), l).length < riesgo.length };
}
/** Peones hay ocho: decir «el peón» confunde. */
const CON = (k: number) => di(k === 1 ? "un peón" : LA[k]!);
const IDEA: Record<Tema, string> = {
  mate: "Hay jaque mate. Búscalo.", doble: "Se puede dar jaque con dos piezas a la vez.", descubierta: "Una pieza tuya está tapando a otra. ¿Y si se quita?", corona: "Tienes un peón a punto de coronar.", paso: "Un peón rival acaba de pasar de largo junto al tuyo. Hay una regla para eso.",
  horquilla: "Se puede atacar a dos cosas a la vez con una sola pieza.", clavada: "Puedes dejar una pieza rival clavada: que no se pueda mover.", enfilada: "Dos piezas rivales están en la misma línea. Aprovéchalo.", gratis: "Hay algo sin defender. Gratis.", cambio: "Aquí te conviene cambiar piezas.", captura: "Hay algo que se puede comer y sale a cuenta.",
  enroque: "Tu rey en medio del tablero es un blanco fácil.", fianchetto: "La diagonal larga está libre.", desarrollo: "Tienes piezas sin estrenar. Sácalas.", centro: "Piensa en el centro del tablero.", jaque: "Prueba a mirar los jaques.", tranquila: "No hay nada que comerse gratis. Busca una casilla mejor para esa pieza.",
};
/** Tres pistas, de menos a más. A la cuarta se repite la última. */
export function pista(x: Pista, n: number): string {
  if (n <= 0) return di("Mira lo que podrías hacer con {pieza}.", { pieza: CON(x.pieza) });
  if (n === 1) return di(x.salva ? "Tienes algo en peligro. Mira qué te puede comer el rival y sálvalo." : IDEA[x.tema]);
  return di(x.lado === "rey" ? "Es con {pieza}, y acaba en el lado del rey: la mitad derecha si juegas con blancas, la izquierda si juegas con negras. Ya casi te lo he dicho todo." : "Es con {pieza}, y acaba en el lado de la reina: la mitad izquierda si juegas con blancas, la derecha si juegas con negras. Ya casi te lo he dicho todo.", { pieza: CON(x.pieza) });
}
const DUDA = ["¿Seguro? Tienes más opciones.", "Espera. ¿Lo has mirado bien?", "Mmm… Dale diez segundos más."];
/** Antes de mover. `castigo` es la mejor respuesta del rival a esa jugada. */
export function aviso(p: Posicion, m: Jugada, v: Valor, castigo: Jugada | null, rival: string, vez: number): string {
  const q = tras(p, m), x = pistaDe(p, v.mejor), duele = castigo !== null && (motivos(q, castigo)[0]?.tema === "mate" ? "rey" : neto(q, castigo) >= 100 ? "come" : "");
  const cola = v.mate ? di("Hay algo muchísimo mejor.") : duele === "rey" ? di("Si haces eso, mira bien a tu rey. {rival} lo está viendo.", { rival }) : duele === "come" ? di("Si haces eso, ¿qué se puede comer {rival}?", { rival }) : "";
  return [di(DUDA[vez % DUDA.length]!), cola, x.pieza === Math.abs(p.t[de(m)]!) ? mayuscula(di("{pieza} puede hacer algo mejor.", { pieza: di(x.pieza === 1 ? "otro peón" : LA[x.pieza]!) })) : pista(x, 0)].filter(Boolean).join(" ");
}
const TACTICA: readonly Tema[] = ["mate", "horquilla", "clavada", "enfilada", "gratis", "doble", "descubierta"];
/** La primera vez se explica entero; después, solo el nombre, y lo de cada partida (salir, tomar el centro) ya ni se dice. */
const seLlama = (x: Motivo, ya?: Set<Tema>) => { const visto = ya?.has(x.tema); ya?.add(x.tema); return !visto ? x.tema === "gratis" ? di("{explica}. Eso es {nombre}.", { explica: mayuscula(x.explica), nombre: x.nombre }) : di("Eso se llama {nombre}: {explica}.", { nombre: x.nombre, explica: x.explica }) : x.tema === "desarrollo" || x.tema === "centro" ? "" : `${mayuscula(x.nombre)}.`; };
const SUELTOS: readonly Tema[] = ["captura", "tranquila", "cambio"];
/** Después de mover quien aprende. `null` si no hay nada que merezca la pena contar. */
export function comenta(p: Posicion, m: Jugada, grado: Grado, apertura?: string, ya?: Set<Tema>): string | null {
  const x = motivos(p, m)[0], bien = grado === "mejor" || grado === "bien";
  if (apertura) return di("Esto ya tiene nombre: {apertura}.", { apertura });
  if (!x || (SUELTOS.includes(x.tema) && !bien) || x.tema === "tranquila") return bien || grado === "floja" ? null : di("Vale, movida queda.");
  if (x.tema === "mate") return di("¡{nombre}! {explica}.", { nombre: mayuscula(x.nombre), explica: mayuscula(x.explica) });
  const t = seLlama(x, ya); return t ? `${grado === "mejor" && (TACTICA.includes(x.tema) || x.tema === "corona") ? `${di("Jugadón.")} ` : ""}${t}` : null;
}
/** La jugada del rival, contada. Si amenaza algo, avisa de que mire, no de qué. */
export function cuentaRival(p: Posicion, m: Jugada, rival: string, apertura?: string, ya?: Set<Tema>): string {
  const x = motivos(p, m)[0], q = tras(p, m), ojo = !enJaque(q) && enPeligro(q, q.turno).length > 0;
  return [`${rival}: ${hablada(p, m)}.`, apertura ? di("Esto se llama {apertura}.", { apertura }) : x && !SUELTOS.includes(x.tema) ? seLlama(x, ya) : "", ojo && x?.tema !== "horquilla" ? di("Ojo, que amenaza algo. ¿Lo ves?") : ""].filter(Boolean).join(" ");
}
/** Cuando se le ha dejado fallar: qué pasaba y qué idea había, con su nombre. La jugada buena sigue sin decirse, por si vuelve atrás. */
export function explicaFallo(p: Posicion, m: Jugada, mejor: Jugada, castigo: Jugada | null, hecha: Jugada, rival: string, avisada = false): string {
  const q = tras(p, m), x = castigo === null ? undefined : motivos(q, castigo)[0], buena = motivos(p, mejor)[0], duele = castigo !== null && x && (TACTICA.includes(x.tema) || neto(q, castigo) >= 100);
  const come = castigo === null ? 0 : Math.abs(q.t[a(castigo)]!), pena = !x ? "" : ["gratis", "captura", "cambio"].includes(x.tema) && come ? di(x.tema === "gratis" ? "{rival} se ha comido {pieza}, que estaba sin defender" : "{rival} se ha comido {pieza} y sale ganando", { rival, pieza: di(LA[come]!) }) : di("{rival} la ha castigado con {nombre}: {explica}", { rival, nombre: x.nombre, explica: x.explica });
  const que = !duele ? di(avisada ? "Había cosas mejores, pero no ha sido para tanto." : "Esa jugada no era de las buenas, y a propósito no te he dicho nada.") : castigo === hecha ? `${di(avisada ? "Esto era lo que me olía." : "Esa te la he dejado hacer a propósito.")} ${pena}.` : di("Te has librado. {rival} podía jugar {jugada}: {nombre}.", { rival, jugada: hablada(q, castigo!), nombre: x.nombre });
  return `${que} ${buena && (TACTICA.includes(buena.tema) || buena.tema === "enroque") ? di("Lo bueno estaba en {pieza}: {nombre}.", { pieza: CON(Math.abs(p.t[de(mejor)]!)), nombre: buena.tema === "gratis" ? di("había algo sin defender") : buena.nombre }) : di("Lo bueno estaba en {pieza}.", { pieza: CON(Math.abs(p.t[de(mejor)]!)) })} ${di("¿Volvemos atrás y lo buscas?")}`;
}
/** Si se pregunta por una jugada sin hacerla. */
export const opina = (v: Valor) => di(v.mate ? "Se puede, pero hay algo muchísimo mejor." : ({ mejor: "Me gusta. Hazla.", bien: "Está bien.", floja: "No es mala, pero hay cosas mejores.", fallo: "Yo no lo haría. Mira qué te pueden hacer después.", gordo: "Ni de broma. Mira qué pasa justo después." } as const)[v.grado]);
/** ¿El texto dice la jugada buena? Por si a la IA se le escapa por su cuenta. */
export function chiva(texto: string, p: Posicion, mejor: Jugada): boolean {
  const t = texto.toLowerCase(), h = casilla(a(mejor)), k = Math.abs(p.t[de(mejor)]!); if (especial(mejor) === 2) return /\benr[oó](ca|que)/.test(t);
  return new RegExp(`\\b[catdr]?[a-h]?x?${h}\\b`).test(t) && (k === 1 || new RegExp(`\\b(${["", "", "caballo", "alfil", "torre", "reina|dama", "rey"][k]}|[catdr][a-h]?x?${h}|${casilla(de(mejor))})\\b`).test(t));
}
/** La partida en palabras, para que la IA hable de lo que hay y no de lo que se imagina. */
export function contada({ p, antes, jugadas, fin }: Partida, yo: Lado): string {
  const lado = (l: Lado) => [6, 5, 4, 3, 2, 1].flatMap((k) => { const c = [...p.t.keys()].filter((i) => !(i & 0x88) && p.t[i] === k * l).map(casilla); return c.length ? [`${LA[k]!.split(" ")[1]} ${c.join(", ")}`] : []; }).join("; ");
  const riesgo = enPeligro(p, yo).map((x) => `${LA[Math.abs(p.t[x.c]!)]} de ${casilla(x.c)}`), notas = escritas(antes, jugadas), ultima = jugadas.length ? motivos(antes.at(-1)!, jugadas.at(-1)!).map((x) => x.nombre) : [];
  return [`Quien aprende lleva ${yo === 1 ? "blancas" : "negras"}. ${fin ? `La partida ha acabado (${fin}).` : p.turno === yo ? "Le toca mover." : "Le toca mover al rival."}`, `Piezas de quien aprende: ${lado(yo)}.`, `Piezas del rival: ${lado(-yo as Lado)}.`,
    `Partida: ${notas.map((x, i) => i % 2 ? x : `${i / 2 + 1}. ${x}`).join(" ") || "aún no se ha movido nada"}.`, ultima.length ? `Lo que tiene la última jugada: ${ultima.join(", ")}.` : "", enJaque(p) ? "Hay jaque ahora mismo." : "", riesgo.length ? `En peligro, de quien aprende: ${riesgo.join(", ")}.` : "Quien aprende no tiene nada en peligro inmediato."].filter(Boolean).join("\n");
}
