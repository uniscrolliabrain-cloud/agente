// ASISTENTE_VOZ_V1 - a quién se llama y qué se le pide. Solo texto: ni micrófono ni pantalla.
import { MODULO_IDS, MODULOS } from "../../../../packages/domain/src/fichas.ts";
import { APPS_MODELO } from "../../../../packages/domain/src/modelos-chat.ts";
export type WakeName = "laia" | "marcos" | "carla" | "ana" | "pedro" | "antonio" | "juan" | "gonzo" | "claude" | "codex";
export const TOOLS = ["claude", "codex"] as const;
export type ToolName = (typeof TOOLS)[number];
export const isTool = (name: string): name is ToolName => (TOOLS as readonly string[]).includes(name);
/** `sounds`: cómo puede escribirlo quien transcribe. */
export const WAKE_NAMES: readonly { key: WakeName; label: string; sounds: readonly string[] }[] = [
  { key: "laia", label: "Laia", sounds: ["laia", "laya", "leia", "lia", "alaia", "layla", "raia"] },
  { key: "marcos", label: "Marcos", sounds: ["marcos", "marco"] },
  { key: "carla", label: "Carla", sounds: ["carla", "karla"] },
  { key: "ana", label: "Ana", sounds: ["ana", "anna", "hana", "hanna"] },
  { key: "pedro", label: "Pedro", sounds: ["pedro"] },
  { key: "antonio", label: "Antonio", sounds: ["antonio", "toni"] },
  { key: "juan", label: "Juan", sounds: ["juan", "joan", "huan"] },
  { key: "gonzo", label: "Gonzo", sounds: ["gonzo", "gonso", "gonzalo"] },
  { key: "claude", label: "Claude", sounds: ["claude", "claud", "cloud", "clod", "clot", "clo", "klaud", "clau", "glod"] },
  { key: "codex", label: "Codex", sounds: ["codex", "codecs", "codec", "kodex", "codes", "code", "cortex"] },
];
export const labelOf = (key: WakeName) => WAKE_NAMES.find((name) => name.key === key)!.label;

export interface SpokenWord { word: string; conf: number; start: number; end: number }
/** Lo único que distingue el oído del móvil. Las palabras corrientes están para que no las confunda con un nombre. */
export const VOCABULARY: readonly string[] = [
  ...WAKE_NAMES.map(({ key }) => `hey ${key}`), "hey cloud", ...WAKE_NAMES.map(({ key }) => key), "para", "calla", "cállate", "silencio",
  "hay", "ay", "rey", "de", "y", "a", "la", "que", "el", "en", "con", "hermana", "banana", "semana", "mañana", "hoy", "oye", "claudia", "claudio", "código", "carlos", "marco", "ya", "he", "es", "[unk]",
];
/** «Hey» abre la frase y le sigue el nombre: «ayer hablé con Ana» no llama a nadie. */
export function wokenBy(words: readonly SpokenWord[], names: ReadonlySet<string>): WakeName | null {
  const [hey, name] = words;
  if (!hey || !name || hey.word !== "hey" || Math.min(hey.conf, name.conf) < 0.5 || name.start - hey.end > 0.6) return null;
  const key = name.word === "cloud" ? "claude" : name.word;
  return names.has(key) ? key as WakeName : null;
}
/** Mientras el asistente habla, basta con esto para callarlo. */
export const saidStop = (words: readonly SpokenWord[]): boolean =>
  words.length > 0 && words.length <= 3 && words.every(({ word, conf }) => ["para", "calla", "cállate", "silencio"].includes(word) && conf >= 0.6);

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
}
/**
 * Segunda comprobación, ya con la frase escrita: ¿empieza llamando a esa persona? Devuelve lo que se le pide, sin
 * el nombre; null si no la nombra, y entonces no se hace nada.
 */
export function orderFor(name: WakeName, heard: string): string | null {
  const { sounds } = WAKE_NAMES.find((item) => item.key === name)!;
  const tokens = [...heard.matchAll(/[\p{L}\p{N}]+/gu)].slice(0, 4);
  const like = (word: string) => sounds.some((sound) => distance(word, sound) <= (sound.length >= 6 ? 1 : 0));
  for (let i = 0; i < tokens.length; i += 1) {
    const word = plain(tokens[i]![0]), at = tokens[i]!;
    // «Hey» puede llegar pegado al nombre: «Eiana».
    const glued = i === 0 && like(word.replace(/^(?:h?ey|h?ei|ay)/, ""));
    // Antes del nombre solo caben la llamada: con otra palabra delante se habla de esa persona, no con ella.
    if (i > 0 && !tokens.slice(0, i).every(([before]) => /^(?:hey|ey|ei|hei|eh|e|he|hay|ay|oye|jey|hi)$/.test(plain(before)))) return null;
    if (like(word) || glued) return heard.slice(at.index + at[0].length).replace(/^[\s,.;:!¡?…-]+/, "").trim();
  }
  return null;
}

export type Order =
  | { do: "stop" } | { do: "repeat" } | { do: "off" }
  | { do: "open"; screen: string; label: string }
  | { do: "ask"; text: string; written: boolean };
const SCREENS: readonly [RegExp, string, string][] = [
  [/^(?:hoy|inicio|portada|pantalla de inicio)$/, "today", "Hoy"], [/^(?:agenda|calendario)$/, "agenda", "la agenda"],
  [/^(?:correo|correos|correo nuevo|nuevo correo|email)$/, "correo", "el correo"], [/^(?:hojas|hoja|hojas de calculo|hoja de calculo|excel)$/, "hojas", "las hojas de cálculo"], [/^(?:el )?(?:libro|libro de agntia|manual|ayuda|wiki)$/, "libro", "el libro"],
  [/^(?:patrimonio|mi patrimonio)$/, "patrimonio", "el patrimonio"], [/^(?:drive|draiv|archivos|mis archivos|carpetas)$/, "drive", "Drive"], [/^(?:perfil|muro|cuenta)$/, "perfil", "tu perfil"], [/^(?:podcast|podcasts|mi podcast)$/, "podcast", "el podcast"],
  [/^(?:clientes|mis clientes)$/, "clientes", "los clientes"], [/^(?:compras|proveedores)$/, "compras", "las compras"], [/^(?:gastos|mis gastos)$/, "gastos", "los gastos"],
  [/^(?:inventario|almacen|existencias)$/, "inventario", "el inventario"], [/^(?:contratos)$/, "contratos", "los contratos"], [/^(?:personal|plantilla)$/, "personal", "el personal"],
  [/^(?:tareas)$/, "tasks", "las tareas"], [/^(?:documentos|documento|docs|mis documentos)$/, "docs", "tus documentos"], [/^(?:pdf|pdfs|mis pdf)$/, "pdf", "tus PDF"], [/^(?:archivos de la empresa)$/, "documents", "los archivos de la empresa"], [/^(?:proyectos)$/, "projects", "los proyectos"],
  ...MODULO_IDS.filter((id) => !["clientes", "compras", "gastos", "inventario", "contratos", "personal"].includes(id)).map((id): [RegExp, string, string] => [new RegExp(`^${plain(MODULOS[id].nombre)}$`), id, MODULOS[id].nombre]),
  ...APPS_MODELO.map((a): [RegExp, string, string] => [new RegExp(`^${plain(a.nombre)}$`), a.id, a.nombre]),
  [/^(?:chat|conversacion)$/, "chat", "el chat"], [/^(?:gaming|juego|juegos|videojuegos)$/, "gaming", "Gaming"], [/^(?:elia|el chat de elia)$/, "elia", "la charla con Elia"], [/^(?:equipo)$/, "team", "el equipo"],
  [/^(?:whatsapp|wasap)$/, "whatsapp", "WhatsApp"], [/^(?:aplicaciones|apps)$/, "apps", "las aplicaciones"], [/^(?:formacion|cursos)$/, "formation", "la formación"],
  [/^(?:memoria)$/, "memory", "la memoria"], [/^(?:ajustes|configuracion)$/, "settings", "los ajustes"], [/^(?:codigo|terminal|agntia code|agencia code)$/, "code", "Agntia Code"],
];
const WRITTEN = /[\s,.]*\b(?:por escrito|en texto|escr[ií]bemelo|sin voz|en silencio)\b[\s,.]*/i;
/** Lo que se resuelve aquí mismo, sin gastar; lo demás es para la persona. */
export function understand(text: string): Order {
  const said = plain(text).replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim().replace(/ por favor$/, "");
  if (/^(?:para|parate|para ya|calla|callate|silencio|basta|nada|dejalo|no nada|gracias|vale gracias|muchas gracias|ya esta)$/.test(said)) return { do: "stop" };
  if (/^(?:repite|repitelo|repitemelo|otra vez|dilo otra vez|que has dicho|repite eso)$/.test(said)) return { do: "repeat" };
  if (/^(?:apagate|deja de escuchar|desactivate|desconectate)$/.test(said)) return { do: "off" };
  const place = /^(?:abre|abreme|abrir|ensename|muestrame|llevame|ve|vamos|ponme|pon)(?: (?:el|la|los|las|mi|mis|al|a la|a los|a las|a mi|a mis|a))? (.+)$/.exec(said)?.[1];
  const screen = place && SCREENS.find(([pattern]) => pattern.test(place));
  if (screen) return { do: "open", screen: screen[1], label: screen[2] };
  const written = WRITTEN.test(text);
  return { do: "ask", text: (written ? text.replace(WRITTEN, " ") : text).replace(/\s+/g, " ").trim() || text.trim(), written };
}
/** Una respuesta de Claude o Codex sin lo que no se puede leer en voz alta; se usa si no se ha podido resumir. */
export function plainAnswer(text: string): string {
  const lines = text.replace(/```[\s\S]*?(?:```|$)/g, "\n").replace(/`[^`\n]*`/g, (code) => /[/\\={}()<>$]|\.\w{1,4}`$/.test(code) || code.length > 24 ? "ese archivo" : code.slice(1, -1))
    .split("\n").map((line) => line.replace(/^\s*(?:#{1,6}|[-*•]|\d+[.)])\s+/, "").trim()).filter((line) => /\p{L}{2}/u.test(line) && !/^\|/.test(line));
  const said = lines.join(" ").replace(/\*\*|__/g, "").match(/[^.!?…]+[.!?…]+|[^.!?…]+$/gu) ?? [];
  let out = "";
  for (const sentence of said) { if (out && (out + sentence).length > 280) break; out += sentence; }
  return out.trim().slice(0, 400) || "He terminado. Lo tienes en la pantalla.";
}
