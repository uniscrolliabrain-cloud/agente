// Quién vive en el juego: junta a los vecinos del bosque, la gente del campus, las criaturas y los animales, cada uno con su mente.
// MENTES_V1 - y decide quién contesta cuando hablas. Sin motor ni red: se puede probar entero.
import { CHAT_AGENTS } from "../../../../../../packages/domain/src/agent-timeline";
import type { BigPiece } from "../../../../../../packages/domain/src/world-doc";
import type { CharacterDraft } from "../contracts";
import { CLAROS_BOSQUE, orillaDe, PRIMERA_ORILLA } from "./bosque";
import type { LaberintoRamal } from "./bosque-laberinto";
import { CRIATURAS } from "./campus/criaturas-datos";
import { REBANOS, type Especie } from "./campus/animales-datos";
import { type Vida } from "../../../../../../packages/domain/src/vida";
import { VECINOS_CIUDAD } from "./vida-textos";
import { dondeVecino, SITIO_VECINO, yaBien } from "./campus/ciudad-datos";
import { VECINOS } from "./campus/gente-datos";
import { mergeCharacters, type WorldCharacter } from "./characters";
import { person } from "./doc";
import { VOCES_ANIMALES, ESPECIES, MENTES_ANIMALES, MENTES_BOSQUE, MENTES_CAMPUS, MENTES_CRIATURAS, MENTES_RAICES, MUNDO, type Mente } from "./mentes";

export const ELIA = "campus-elia";
/** Quien no es una pieza del mundo guarda su ficha aparte, en los ajustes. */
export const vaEnMentes = (id: string): boolean => /^(campus|criatura|animal|raiz|ciudad)-/.test(id);
export const GRUPOS = ["Guías y tuyos", "Agentes", "Orilla", "Bosque", "Raíces", "Ciudad", "Criaturas", "Animales"] as const;

const conMente = (id: string, name: string, role: string, m: Mente | undefined, look: Partial<CharacterDraft> = {}, poderes: string[] = []): CharacterDraft => person({
  id, name, role, ...look,
  brain: { kind: "ia", routine: "Atiende un local", personality: m?.es ?? "", story: m?.historia ?? "", goals: m?.quiere ?? "", conflict: m?.conflicto ?? "", prompt: m?.habla ?? "", knowledge: m?.sabe ?? MUNDO, memory: true, model: "" },
  mcp: { server: "gran-mundo", capabilities: poderes, ...(m?.voz ? { voice: m.voz } : {}) }, ...(m?.fx ? { voz: m.fx } : {}),
});
/** Lo que se ha cambiado en su ficha manda sobre lo de partida. */
function ser(who: CharacterDraft, mentes: Mentes, mas: Omit<Partial<WorldCharacter>, "who">): WorldCharacter {
  const suya = mentes?.[who.id], w = suya ? { ...suya, id: who.id } : who, { saludo, ...resto } = mas;
  return { id: who.id, name: w.name, role: w.role, x: LEJOS, z: LEJOS, who: w, brain: "ia", ...(w.mcp ? { mcp: w.mcp } : {}), default: true, ...resto, ...(saludo !== undefined && w.name === who.name ? { saludo } : {}) };
}
type Mentes = Readonly<Record<string, CharacterDraft>> | undefined;
/** Fuera de todo alcance: así están hasta que el motor dice dónde andan. */
export const LEJOS = 1e6;

/** Los vecinos del bosque, cada uno en su claro. */
export const vecinosBosque = (): WorldCharacter[] => CLAROS_BOSQUE.flatMap((claro) => claro.vecinos.map((v, i): WorldCharacter => {
  const id = `bosque-${claro.id}-${i}`, m = MENTES_BOSQUE[v.nombre];
  return ser(conMente(id, v.nombre, v.oficio, m && { ...m, sabe: `Vive en «${claro.nombre}». ${claro.escena} ${v.frase} ${MUNDO}` }, {
    topColor: v.color, bottomColor: claro.capa === "raices" ? "#39324d" : "#495a48", hairColor: i % 2 ? "#463128" : "#775745",
  }, ["pista"]), undefined, { x: claro.x + 2.5 + i * 2.8, z: claro.z - 1.8, radio: 8, saludo: v.frase, grupo: "Bosque" });
}));
/** El nombre con el que las misiones conocen a un vecino del bosque, aunque se lo hayas cambiado. */
export const nombreBosque = (id: string): string | undefined => { const [, claro, i] = /^bosque-(.+)-(\d+)$/.exec(id) ?? []; return CLAROS_BOSQUE.find((c) => c.id === claro)?.vecinos[Number(i)]?.nombre; };
/** Quien vive en el ramal en el que estás, esperándote junto a la raíz de vuelta. */
export function habitanteRamal(seed: number, sector: bigint, ramal: Pick<LaberintoRamal, "marcas"> | null, mentes: Mentes): WorldCharacter | null {
  const m = sector > PRIMERA_ORILLA ? ramal?.marcas.find((q) => q.id === "vuelta") : undefined; if (!m) return null;
  const o = orillaDe(sector, seed), mente = MENTES_RAICES[o.habitante];
  return ser(conMente(`raiz-${o.habitante.toLowerCase()}`, o.habitante, "Habitante de las raíces", mente && { ...mente, sabe: `Vive en «${o.nombre}». ${o.escena} ${o.frase}` }, { topColor: "#7a6aa8", bottomColor: "#39324d", hairColor: "#463128" }, ["pista"]), mentes,
    { x: m.x + 2.6, z: m.z - 1.6, radio: 8, saludo: o.frase, grupo: "Raíces" });
}
/** Todos los que tienen muñeco: los guías, los tuyos y los del bosque. Los tuyos pisan a los demás si repiten identificador. */
export function reparto(seed: number, built: readonly BigPiece[], habitante: WorldCharacter | null = null): WorldCharacter[] {
  const mios = mergeCharacters(seed, built), bosque = new Map(vecinosBosque().map((c) => [c.id, c]));
  const puestos = mios.map((c): WorldCharacter => { const b = bosque.get(c.id); return b ? { ...c, ...(b.radio ? { radio: b.radio } : {}), ...(c.name === b.name && b.saludo ? { saludo: b.saludo } : {}), grupo: "Bosque" } : { ...c, grupo: "Guías y tuyos" }; });
  return [...puestos, ...[...bosque.values()].filter((c) => !mios.some((q) => q.id === c.id)), ...(habitante ? [habitante] : [])];
}

/** CIUDAD_V1 - los vecinos que pasan un mal momento. Cuando salen adelante cambian de sitio, de ánimo y de conversación. */
export function vecinosCiudad(vida: Pick<Vida, "ayuda"> | null, mentes?: Mentes): WorldCharacter[] {
  return Object.entries(VECINOS_CIUDAD).map(([id, q]) => {
    const bien = yaBien(vida, id), s = SITIO_VECINO[id]!, va = vida?.ayuda[id]?.paso ?? 0, ahora = bien ? `${q.final} Ahora ayudas tú a otros.` : `Ahora mismo lo estás pasando mal, pero no das pena ni pides dinero. ${va ? "El jugador ya te ha ayudado y se lo agradeces." : "No conoces todavía al jugador."}`;
    return ser(conMente(`ciudad-${id}`, q.nombre, bien ? q.papelFinal : q.papel, { historia: `${q.historia} ${ahora}`, conflicto: bien ? "Le cuesta creerse que lo peor ya pasó." : q.conflicto, quiere: q.quiere, es: q.es, habla: "Con naturalidad y dignidad, en frases cortas", sabe: `Vives en la ciudad, al noroeste del campus. ${ahora} ${MUNDO}`, voz: s.voz }, s.ropa),
      mentes, { ...dondeVecino(vida, id), radio: 7, saludo: bien ? q.saludoFinal : q.pasos[va]?.dice ?? "Hola.", grupo: "Ciudad" });
  });
}

const SALUDO: Record<Especie, string> = { vaca: "Muuu… hola.", oveja: "¡Beee! ¿Vienes con el rebaño?", cabra: "¡Meee! ¿Y tú qué miras?", caballo: "Brrr… hola. Despacito.", conejo: "¡Ay! ¿Quién? Ah, tú.", gallina: "¡Co-co-co! ¿Traes maíz?", pato: "¡Cuac! ¿Te mojas?" };
const DE_ORILLA = new Set(["muse", "claude", "gemini", "gpt", "elia"]);
/** La gente del campus, las criaturas y los animales. Su sitio lo pone el motor. */
export function seresDelCampus(mentes?: Mentes): WorldCharacter[] {
  const gente = VECINOS.map((q) => {
    const agente = CHAT_AGENTS.find((a) => a === q.id), m = MENTES_CAMPUS[q.id];
    return ser(conMente(`campus-${q.id}`, q.nombre, q.papel, m, q.ropa), q.id === "elia" ? undefined : mentes, { cuerpo: { tipo: "vecino", id: q.id }, radio: 8, saludo: m?.saludo ?? "", grupo: DE_ORILLA.has(q.id) ? "Orilla" : "Agentes", ...(agente ? { agente } : {}) });
  });
  const criaturas = CRIATURAS.map((q) => { const m = MENTES_CRIATURAS[q.id]; return ser(conMente(`criatura-${q.id}`, q.nombre, q.clase, m && { ...m, sabe: `Eres ${q.clase.toLowerCase()} y dejas que te monten si te lo piden bien. ${MUNDO}` }, { topColor: q.color }), mentes, { cuerpo: { tipo: "criatura", id: q.id }, radio: 9, saludo: m?.saludo ?? "", grupo: "Criaturas" }); });
  // A cada animal le toca una voz de su especie; al dar la vuelta a la lista, se repite con dos tonos menos.
  const van = new Map<string, number>(), suVoz = (especie: string): Pick<Mente, "voz" | "fx"> => {
    const voces = VOCES_ANIMALES[especie]!, n = van.get(especie) ?? 0, fx = ESPECIES[especie]!.fx; van.set(especie, n + 1);
    return { voz: voces[n % voces.length]!, fx: { ...fx, tono: (fx?.tono ?? 0) - 2 * Math.floor(n / voces.length) } };
  };
  const animales = REBANOS.flatMap((r) => r.nombres.slice(0, r.n).map((nombre, i) => {
    const de = ESPECIES[r.especie]!, [historia = "", conflicto = ""] = MENTES_ANIMALES[`${r.id}/${nombre}`] ?? [];
    return ser(conMente(`animal-${r.id}-${i + 1}`, nombre, `${r.especie[0]!.toUpperCase()}${r.especie.slice(1)}`, { ...de, ...suVoz(r.especie), historia, conflicto }, { topColor: r.colores[0]![0].length === 7 ? r.colores[0]![0] : "#efe8de" }), mentes, { cuerpo: { tipo: "animal", id: `${r.id}-${i + 1}` }, radio: 3.5, saludo: SALUDO[r.especie], grupo: "Animales" });
  }));
  return [...gente, ...criaturas, ...animales];
}

const llano = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9ñ, ]+/g, " ").replace(/\s+/g, " ").trim();
/** Quién contesta: a quien llamas por su nombre; si no, con quien venías hablando; si no, quien tengas más cerca. `cerca` viene en orden. */
export function quienContesta(text: string, cerca: readonly { char: WorldCharacter; distance: number }[], conQuien: string | null): WorldCharacter | null {
  const t = llano(text);
  for (const { char } of cerca) { const n = llano(char.name); if (n.length < 2) continue; if (new RegExp(`^(?:(?:hola|oye|eh|ey|buenas|perdona|venga|mira|gracias|a ver),? )?${n}(?:[ ,]|$)|, ?${n}$`).test(t)) return char; }
  return cerca.find((c) => c.char.id === conQuien)?.char ?? cerca[0]?.char ?? null;
}
/** Un «sígueme» a un agente mueve su cuerpo y no gasta un turno de trabajo. «Vamos a hacer el presupuesto» sí es trabajo. */
export const soloOrden = (text: string): boolean => text.trim().split(/\s+/).length <= 4 && !/\b(hacer|trabaj|ver|buscar)/i.test(text);
/** Para leerlo en un bocadillo o en voz alta: sin asteriscos, almohadillas ni enlaces. */
export const sinMarcas = (text: string): string => text.replace(/```[^\n]*\n?/g, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "").replace(/^[ \t]*[-*][ \t]+/gm, "· ").replace(/\*\*|__|`/g, "").replace(/\n{3,}/g, "\n\n").trim();
