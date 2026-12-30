// Cómo se une un archivo con otro, o con una persona, un tema o un proceso: con su porqué, su prueba y si alguien lo ha confirmado.
import { createHash } from "node:crypto";
import { llano, type FichaArchivo } from "../ficha-archivo.ts";

export const CLASES = ["habla_de", "prueba", "sale_de", "sustituye", "depende_de", "usa", "contradice", "responsable", "se_parece", "parte_de"] as const;
export type Clase = (typeof CLASES)[number];
export type Estado = "propuesta" | "en_revision" | "confirmada" | "rechazada" | "obsoleta";
/** Quién habla. Solo una persona confirma. */
export interface Autor { id: string; nombre: string; clase: "persona" | "agente" | "sistema" }
/** El punto exacto: una página, un segundo o una frase, en una versión concreta. */
export interface Prueba { activo: string; huella: string; /** Si sale de un chat, el mensaje exacto. */ mensaje?: string; pagina?: number; desdeMs?: number; hastaMs?: number; cita?: string }
export interface Relacion { id: string; de: string; clase: Clase; a: string; por: string; autor: Autor; pruebas: Prueba[]; confianza: number; estado: Estado; at: string; decidio?: { quien: Autor; at: string }; /** Quién la dedujo, si fue un modelo. */ modelo?: string }
/** Un nudo: `activo:<id>`, `persona:<nombre>`, `empresa:<nombre>`, `tema:<nombre>` o `proceso:<id>`. */
export const nudo = (clase: "activo" | "persona" | "empresa" | "tema" | "proceso", x: string) => `${clase}:${clase === "activo" || clase === "proceso" ? x : llano(x)}`;
export const idDe = (de: string, clase: Clase, a: string) => createHash("sha256").update(JSON.stringify([de, clase, a])).digest("hex").slice(0, 24);

/** Propone una relación. Si ya estaba, suma sus pruebas y no la duplica. Lo que una persona rechazó no vuelve solo. */
export function propone(todas: readonly Relacion[], r: Pick<Relacion, "de" | "clase" | "a" | "por" | "autor" | "at"> & { pruebas?: Prueba[]; confianza?: number }): Relacion[] {
  if (r.de === r.a) throw new Error("Una cosa no se une consigo misma");
  if (!r.por.trim()) throw new Error("Falta el porqué");
  const confianza = Math.min(1, Math.max(0, r.confianza ?? 0.5)), id = idDe(r.de, r.clase, r.a), vieja = todas.find((x) => x.id === id);
  if (!vieja) return [...todas, { id, de: r.de, clase: r.clase, a: r.a, por: r.por.trim(), autor: r.autor, pruebas: r.pruebas ?? [], confianza, estado: "propuesta", at: r.at }];
  const ya = new Set(vieja.pruebas.map((p) => JSON.stringify(p))), nuevas = (r.pruebas ?? []).filter((p) => !ya.has(JSON.stringify(p)));
  return nuevas.length && vieja.estado !== "rechazada" ? todas.map((x) => x === vieja ? { ...x, pruebas: [...x.pruebas, ...nuevas], confianza: Math.max(x.confianza, confianza) } : x) : [...todas];
}
/** Decide una persona. Un agente no confirma ni lo suyo ni lo de otro. */
export function decide(todas: readonly Relacion[], id: string, estado: Exclude<Estado, "propuesta">, quien: Autor, at: string): Relacion[] {
  if (quien.clase !== "persona") throw new Error("Solo una persona puede confirmar o rechazar");
  if (!todas.some((r) => r.id === id)) throw new Error("Esa relación ya no está");
  return todas.map((r) => r.id === id ? { ...r, estado, decidio: { quien, at } } : r);
}
/** De una ficha guardada salen sus relaciones. Siempre como propuestas: la ficha dice que aparece, no qué significa. */
export function deFicha(todas: readonly Relacion[], activo: string, f: FichaArchivo, autor: Autor, at: string): Relacion[] {
  let out = [...todas];
  for (const [clase, xs, por] of [["persona", f.personas, "Sale en su ficha"], ["empresa", f.empresas, "Sale en su ficha"], ["tema", f.temas, "Es uno de sus temas"]] as const) for (const x of xs) if (llano(x)) out = propone(out, { de: nudo("activo", activo), clase: "habla_de", a: nudo(clase, x), por, autor, at });
  return out;
}
/** Las pruebas de una versión que ya no es la vigente. No se borran: se avisa de que hay que mirarlas otra vez. */
export const caducadas = (todas: readonly Relacion[], vigente: (activo: string) => string | null) => todas.filter((r) => r.estado !== "rechazada" && r.pruebas.some((p) => vigente(p.activo) !== p.huella));
/** ¿Se puede ir a la prueba? Dice dónde, en palabras. */
export function donde(p: Prueba): string {
  const reloj = (ms: number) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), dos = (n: number) => String(n).padStart(2, "0"); return h ? `${h}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}` : `${Math.floor(s / 60)}:${dos(s % 60)}`; };
  return p.mensaje ? "un mensaje del chat" : p.pagina ? `página ${p.pagina}` : p.desdeMs !== undefined ? `minuto ${reloj(p.desdeMs)}${p.hastaMs !== undefined ? ` a ${reloj(p.hastaMs)}` : ""}` : p.cita ? `«${p.cita}»` : "todo el archivo";
}
