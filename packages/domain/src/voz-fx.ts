// Receta de una voz de personaje: qué voz base lleva y cuánto se le pone de cada efecto. La usan el juego, la pantalla de diseño y el guardado.
import { z } from "zod";

/** Los mandos, con su tope y lo que significa no tocarlos. */
export const MANDOS = {
  tono: { min: -12, max: 12, de: 0 }, cuerpo: { min: -100, max: 100, de: 0 },
  afinar: { min: 0, max: 100, de: 0 }, nota: { min: 0, max: 11, de: 0 }, robot: { min: 0, max: 100, de: 0 },
  grave: { min: -100, max: 100, de: 0 }, brillo: { min: -100, max: 100, de: 0 }, rasgado: { min: 0, max: 100, de: 0 }, metal: { min: 0, max: 100, de: 0 }, radio: { min: 0, max: 100, de: 0 },
  coro: { min: 0, max: 100, de: 0 }, temblor: { min: 0, max: 100, de: 0 }, eco: { min: 0, max: 100, de: 0 }, cueva: { min: 0, max: 100, de: 0 },
} as const;
export type Mando = keyof typeof MANDOS;
export const ESCALAS = ["mayor", "menor", "todas"] as const;
export type Escala = (typeof ESCALAS)[number];
export type VozFx = Record<Mando, number> & { escala: Escala };
export const SIN_FX: VozFx = { ...(Object.fromEntries(Object.entries(MANDOS).map(([k, m]) => [k, m.de])) as Record<Mando, number>), escala: "mayor" };

const mando = (k: Mando) => z.number().int().min(MANDOS[k].min).max(MANDOS[k].max).optional();
/** Se guarda solo lo que se ha movido. */
export const vozFxSchema = z.strictObject({
  tono: mando("tono"), cuerpo: mando("cuerpo"), afinar: mando("afinar"), nota: mando("nota"), robot: mando("robot"), grave: mando("grave"), brillo: mando("brillo"),
  rasgado: mando("rasgado"), metal: mando("metal"), radio: mando("radio"), coro: mando("coro"), temblor: mando("temblor"), eco: mando("eco"), cueva: mando("cueva"), escala: z.enum(ESCALAS).optional(),
});
export type VozFxGuardado = z.infer<typeof vozFxSchema>;
const corto = z.string().min(1).max(60);
export const vozDisenoSchema = z.strictObject({ voz: corto.optional(), fx: vozFxSchema });
export type VozDiseno = z.infer<typeof vozDisenoSchema>;
/** Lo que guarda un mundo: la voz de cada personaje (por su id) y las recetas propias. */
export const vocesMundoSchema = z.strictObject({
  de: z.record(corto, vozDisenoSchema).refine((v) => Object.keys(v).length <= 200, { message: "Hay demasiadas voces" }),
  mias: z.array(vozDisenoSchema.extend({ nombre: z.string().trim().min(1).max(30) })).max(40, "Ya tienes 40 voces guardadas"),
});
export type VocesMundo = z.infer<typeof vocesMundoSchema>;

export const completa = (fx: VozFxGuardado | undefined): VozFx => ({ ...SIN_FX, ...Object.fromEntries(Object.entries(fx ?? {}).filter(([, v]) => v !== undefined)) } as VozFx);
/** Quita lo que está como al principio. */
export const resume = (fx: VozFx): VozFxGuardado => Object.fromEntries(Object.entries(fx).filter(([k, v]) => v !== SIN_FX[k as Mando | "escala"])) as VozFxGuardado;
export const limpia = (fx: VozFx): boolean => (Object.keys(MANDOS) as Mando[]).every((k) => k === "nota" || fx[k] === SIN_FX[k]);

export interface VozHecha { id: string; nombre: string; voz: string; fx: VozFxGuardado }
/** Para empezar: cada una se puede cambiar entera. */
export const VOCES_HECHAS: readonly VozHecha[] = [
  { id: "natural", nombre: "Natural", voz: "lola", fx: {} },
  { id: "ogro", nombre: "Ogro", voz: "paul", fx: { tono: -7, cuerpo: -60, grave: 45, rasgado: 25, cueva: 18 } },
  { id: "hada", nombre: "Hada", voz: "alba", fx: { tono: 5, cuerpo: 35, brillo: 45, coro: 35, cueva: 25 } },
  { id: "duende", nombre: "Duende", voz: "marius", fx: { tono: 8, cuerpo: 65, rasgado: 10 } },
  { id: "robot", nombre: "Robot", voz: "george", fx: { robot: 100, nota: 0, metal: 35, radio: 25 } },
  { id: "fantasma", nombre: "Fantasma", voz: "vera", fx: { tono: -2, coro: 55, temblor: 35, eco: 35, cueva: 70, brillo: 15 } },
  { id: "cantante", nombre: "Cantante", voz: "eve", fx: { afinar: 100, nota: 9, escala: "menor", coro: 20, cueva: 20, brillo: 20 } },
  { id: "radio", nombre: "Radio", voz: "charles", fx: { radio: 100, rasgado: 30 } },
  { id: "marciano", nombre: "Marciano", voz: "estelle", fx: { tono: 3, cuerpo: 40, metal: 75, temblor: 25, eco: 15 } },
  { id: "villano", nombre: "Villano", voz: "charles", fx: { tono: -4, cuerpo: -25, grave: 30, eco: 20, cueva: 35 } },
];
