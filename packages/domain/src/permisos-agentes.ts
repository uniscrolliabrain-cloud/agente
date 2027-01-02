// PERMISOS_AGENTES_V1 - qué puede hacer cada agente con cada archivo: las reglas de la persona y cómo se decide. Lo usan el servidor y la pantalla.
import { CHAT_AGENTS, type ChatAgent } from "./agent-timeline.ts";

export const AGENTES = CHAT_AGENTS;
export type Agente = ChatAgent;
export type Quien = "todos" | Agente;
export const OPERACIONES = ["ver", "leer", "memoria", "ficha", "crear", "editar", "organizar", "papelera", "relacionar", "borradores", "evaluar", "publicar"] as const;
export type Operacion = (typeof OPERACIONES)[number];
export type Valor = "si" | "preguntar" | "no";
export const DICE: Record<Operacion, { nombre: string; explica: string; pregunta: boolean }> = {
  ver: { nombre: "Ver que existe", explica: "Encontrarlo al buscar.", pregunta: false },
  leer: { nombre: "Leerlo", explica: "Abrirlo y leer lo que pone.", pregunta: true },
  memoria: { nombre: "Recordarlo", explica: "Usarlo para responder sin abrirlo cada vez.", pregunta: false },
  ficha: { nombre: "Proponer su ficha", explica: "Escribir de qué trata. Siempre la apruebas tú.", pregunta: true },
  crear: { nombre: "Crear dentro", explica: "Guardar aquí documentos y carpetas nuevas.", pregunta: true },
  editar: { nombre: "Cambiarlo", explica: "Escribir en él. Lo anterior queda guardado.", pregunta: true },
  organizar: { nombre: "Moverlo y renombrarlo", explica: "Cambiarle el nombre, el sitio o destacarlo.", pregunta: true },
  papelera: { nombre: "Tirarlo a la papelera", explica: "Se puede recuperar. Borrar para siempre, solo tú.", pregunta: true },
  relacionar: { nombre: "Proponer conocimiento", explica: "Ideas, decisiones y uniones con su prueba. Las aceptas tú.", pregunta: true },
  borradores: { nombre: "Trabajar en borradores", explica: "Escribir en una rama aparte. El original no cambia.", pregunta: true },
  evaluar: { nombre: "Repasarlo y puntuarlo", explica: "Buscar fallos y poner nota. No cambia nada.", pregunta: true },
  publicar: { nombre: "Publicar lo aprobado", explica: "Unir una propuesta a la que tú ya has dicho que sí.", pregunta: true },
};
/** Lo que vale si nadie ha dicho nada. Publicar hay que darlo a mano. */
export const DE_FABRICA: Record<Operacion, Valor> = { ver: "si", leer: "si", memoria: "si", ficha: "si", crear: "si", editar: "si", organizar: "si", papelera: "si", relacionar: "si", borradores: "si", evaluar: "si", publicar: "no" };
/** Dónde se aplica: `todo`, `empresa` (Conocimiento), `coleccion:<id>`, `empresa:<id>`, `drive:<id>` (archivo o carpeta) o `patrimonio:<id>` (pieza, wiki, mapa, versión). */
export type Clave = string;
export type Valores = Partial<Record<Operacion, Valor>>;
/** `hasta`: ese día deja de valer sola. */
export interface Regla { en: Clave; quien: Quien; permisos: Valores; hasta?: string }
export interface Efectivo { valor: Valor; de: { en: Clave; quien: Quien } | null }

export const esClave = (s: string) => /^(?:todo|empresa|coleccion:[a-z]{1,20}|empresa:[A-Za-z0-9_-]{1,80}|drive:[0-9a-f-]{36}|patrimonio:[A-Za-z0-9_-]{1,120})$/.test(s);
const escrito = (reglas: readonly Regla[], cadena: readonly Clave[], quien: Quien, op: Operacion): Efectivo => {
  for (const en of cadena) for (const q of quien === "todos" ? ["todos"] as const : [quien, "todos"] as const) {
    const valor = reglas.find((r) => r.en === en && r.quien === q)?.permisos[op];
    if (valor) return { valor, de: { en, quien: q } };
  }
  return { valor: DE_FABRICA[op], de: null };
};
/** `cadena` va de lo más cercano a lo general: el archivo, sus carpetas y `todo`. Manda lo más cercano y, en el mismo sitio, lo dicho para ese agente. */
export function decide(reglas: readonly Regla[], cadena: readonly Clave[], quien: Quien, op: Operacion): Efectivo {
  const e = escrito(reglas, cadena, quien, op);
  // Lo que no se ve no se usa, y lo que no se puede leer tampoco se recuerda, se reescribe ni se resume.
  for (const [antes, valen] of [["ver", OPERACIONES], ["leer", ["memoria", "editar", "ficha", "relacionar", "borradores", "evaluar", "publicar"]]] as const) {
    if (op === antes || !(valen as readonly Operacion[]).includes(op)) continue;
    const p = escrito(reglas, cadena, quien, antes);
    if (p.valor === "no") return p;
    // La memoria no puede pararse a preguntar: si leerlo se pregunta, no se recuerda.
    if (p.valor === "preguntar" && op === "memoria") return { valor: "no", de: p.de };
    if (p.valor === "preguntar" && e.valor === "si") return p;
  }
  return e;
}
/** La memoria es una para todo el equipo: con que un agente no pueda recordarlo, sale de ella, y los demás lo leen abriéndolo. */
export const enMemoria = (reglas: readonly Regla[], cadena: readonly Clave[]) => (["todos", ...AGENTES] as const).every((q) => decide(reglas, cadena, q, "memoria").valor === "si");
const PESO: Record<Valor, number> = { no: 0, preguntar: 1, si: 2 };
/** ¿Ganaría algún agente permisos si esto pasara de un sitio a otro? Un agente no puede mover un archivo para abrirse la puerta. */
export const abreMas = (reglas: readonly Regla[], desde: readonly Clave[], hasta: readonly Clave[]) => (["todos", ...AGENTES] as const).some((q) => OPERACIONES.some((op) => PESO[decide(reglas, hasta, q, op).valor] > PESO[decide(reglas, desde, q, op).valor]));
/** Cambia una regla. `null` quita lo dicho y vuelve a heredar. */
export function cambia(reglas: readonly Regla[], en: Clave, quien: Quien, permisos: Partial<Record<Operacion, Valor | null>>, hasta?: string | null): Regla[] {
  const vieja = reglas.find((r) => r.en === en && r.quien === quien), junta: Valores = { ...vieja?.permisos };
  for (const op of OPERACIONES) { const v = permisos[op]; if (v === null) delete junta[op]; else if (v && (v !== "preguntar" || DICE[op].pregunta)) junta[op] = v; }
  const resto = reglas.filter((r) => r !== vieja);
  const fin = hasta === undefined ? vieja?.hasta : hasta;
  return Object.keys(junta).length ? [...resto, { en, quien, permisos: junta, ...(fin ? { hasta: fin } : {}) }] : resto;
}
