// El guion de un personaje: sus pistas, en orden, y las etapas de lo que hace en el juego. Solo reglas; el motor pone el cuerpo.
// GUION_V1
import { z } from "zod";

export const CUANDOS = ["cerca", "hablar", "clave", "llegar", "recoger"] as const;
export const HACES = ["nada", "sigue", "espera", "lleva", "vuelve", "baila", "saluda", "brilla"] as const;
export type Cuando = (typeof CUANDOS)[number];
export type Hace = (typeof HACES)[number];
export const MAX_ETAPAS = 12, MAX_PISTAS = 12;
export const etapaSchema = z.strictObject({
  cuando: z.enum(CUANDOS), /** La palabra que abre la etapa o lo que hay que traerle. */ clave: z.string().max(60).optional(),
  dice: z.string().max(300), hace: z.enum(HACES), /** A qué sitio lleva. */ sitio: z.string().max(60).optional(),
});
/** `desde`: cuántas etapas tienen que haber pasado para que la cuente. */
export const pistaSchema = z.strictObject({ texto: z.string().max(240), desde: z.number().int().min(0).max(MAX_ETAPAS) });
export type Etapa = z.infer<typeof etapaSchema>;
export type Pista = z.infer<typeof pistaSchema>;
/** Por qué etapa va cada personaje de un mundo. */
export const avanceSchema = z.record(z.string().min(1).max(60), z.number().int().min(0).max(MAX_ETAPAS)).refine((v) => Object.keys(v).length <= 400, { message: "Hay demasiados guiones" });

export type Suceso = { tipo: "cerca" } | { tipo: "hablar"; texto: string } | { tipo: "llegar" } | { tipo: "recoger"; cosas: ReadonlySet<string> };
const llano = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
/** ¿Lo que acaba de pasar abre esta etapa? Sin palabra o sin objeto puestos, no se abre sola. */
export function toca(e: Etapa | undefined, s: Suceso): boolean {
  if (!e) return false;
  if (e.cuando === "clave") { const clave = llano(e.clave ?? ""); return s.tipo === "hablar" && clave !== "" && ` ${llano(s.texto)} `.includes(` ${clave} `); }
  if (e.cuando === "recoger") return s.tipo === "recoger" && !!e.clave && s.cosas.has(e.clave);
  return e.cuando === s.tipo;
}
/** La pista que toca: las que ya se pueden contar, de una en una y vuelta a empezar. */
export function pistaQueToca(pistas: readonly Pista[] | undefined, va: number, dadas: number): string | null {
  const vale = (pistas ?? []).filter((p) => p.texto.trim() && p.desde <= va); return vale.length ? vale[dadas % vale.length]!.texto.trim() : null;
}
/** Lo que el personaje sabe de su propio guion al contestar. La palabra secreta no se le da: así no se le puede sacar. */
export function guionEnContexto(etapas: readonly Etapa[] | undefined, va: number): string {
  const e = etapas?.[va]; if (!etapas?.length) return ""; if (!e) return "Tu historia con el jugador ya ha terminado.";
  const espera = { cerca: "que se acerque", hablar: "que te hable", clave: "que diga una palabra secreta que tú no recuerdas: solo sabes que existe", llegar: "llegar al sitio al que vais", recoger: `que te traiga: ${e.clave || "algo"}` }[e.cuando];
  return `Vas por la parte ${va + 1} de ${etapas.length} de tu historia. Ahora esperas ${espera}. Puedes animarle, pero no te adelantes a lo que pasa después.`;
}
