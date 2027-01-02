// Agntia Render: cómo es una escena 3D y cómo se cambia. Lo usan la pantalla, el servidor y los agentes, así que tocar un botón o pedirlo en el chat hace lo mismo.
//
// AGNTIA_RENDER_V1 - metros, Y hacia arriba y giros en grados, como Agntia World. El motor (repositorio agntia-render) vuelve a comprobarlo todo.
import { z } from "zod";

export const FORMAS = ["caja", "esfera", "cilindro", "cono", "rosca", "plano", "roca", "texto"] as const;
export const MATERIALES = ["liso", "madera", "piedra", "musgo", "tierra", "metal", "tela", "ladrillo"] as const;
export const LUCES = ["dia", "atardecer", "noche", "estudio"] as const;
export const NOMBRE_LUZ: Record<(typeof LUCES)[number], string> = { dia: "Día", atardecer: "Atardecer", noche: "Noche", estudio: "Estudio" };
export const MAX_OBJETOS = 200;
/** Lo que una persona deja hacer a un agente en su estudio 3D. Sin decir nada, nada. */
export const NIVELES = ["nada", "ver", "crear"] as const;
export type Nivel = (typeof NIVELES)[number];

const eje = (min: number, max: number) => z.number().min(min).max(max), tres = (min: number, max: number) => z.tuple([eje(min, max), eje(min, max), eje(min, max)]);
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "El color va como #8d4fe6"), idObjeto = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);
const partes = {
  nombre: z.string().trim().min(1).max(60), forma: z.enum(FORMAS), pos: tres(-500, 500), giro: tres(-360, 360), medida: tres(0.01, 500), color, material: z.enum(MATERIALES),
  rugoso: z.number().min(0).max(1), metal: z.number().min(0).max(1), luz: z.number().min(0).max(20), bisel: z.number().min(0).max(1), texto: z.string().trim().min(1).max(60).optional(),
};
export const esquemaObjeto = z.strictObject({ id: idObjeto, ...partes });
const ambiente = z.strictObject({ luz: z.enum(LUCES), fondo: color }), camara = z.strictObject({ giro: eje(-360, 360), alto: eje(-10, 89), lejos: eje(0.5, 4) });
export const esquemaEscena = z.strictObject({ objetos: z.array(esquemaObjeto).max(MAX_OBJETOS), ambiente, camara });
export type Objeto3D = z.infer<typeof esquemaObjeto>;
export type Escena3D = z.infer<typeof esquemaEscena>;
export const VACIA: Escena3D = { objetos: [], ambiente: { luz: "dia", fondo: "#dfeaf4" }, camara: { giro: 30, alto: 24, lejos: 1.15 } };

/** Un cambio pequeño. `id` se puede elegir al poner, para nombrarlo después en la misma tanda. */
export const esquemaCambio = z.discriminatedUnion("hacer", [
  z.strictObject({ hacer: z.literal("poner"), id: idObjeto.optional(), ...z.strictObject(partes).partial().shape, forma: partes.forma }),
  z.strictObject({ hacer: z.literal("cambiar"), id: idObjeto, ...z.strictObject(partes).partial().shape }),
  z.strictObject({ hacer: z.literal("copiar"), id: idObjeto, veces: z.number().int().min(1).max(60), paso: tres(-100, 100).describe("Cuánto se mueve cada copia respecto a la anterior"), giro: tres(-360, 360).optional().describe("Cuánto gira de más cada copia") }),
  z.strictObject({ hacer: z.literal("quitar"), id: idObjeto }),
  z.strictObject({ hacer: z.literal("ambiente"), luz: z.enum(LUCES).optional(), fondo: color.optional() }),
  z.strictObject({ hacer: z.literal("camara"), giro: camara.shape.giro.optional(), alto: camara.shape.alto.optional(), lejos: camara.shape.lejos.optional() }),
]);
export type Cambio3D = z.infer<typeof esquemaCambio>;
export const esquemaCambios = z.array(esquemaCambio).min(1).max(120);

export const deNombre = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "objeto";
const libre = (hay: Set<string>, base: string) => { let id = base, n = 2; while (hay.has(id)) id = `${base}-${n++}`; hay.add(id); return id; };
const con = <T extends object>(o: T, c: object): T => ({ ...o, ...Object.fromEntries(Object.entries(c).filter(([k, v]) => v !== undefined && k !== "hacer" && k !== "id")) });
export class NoCabe extends Error {}
/** Aplica los cambios en orden sobre una copia. Si uno no vale, no vale ninguno. */
export function aplica(antes: Escena3D, cambios: readonly Cambio3D[]): Escena3D {
  const e = structuredClone(antes), hay = new Set(e.objetos.map((o) => o.id));
  const busca = (id: string) => { const i = e.objetos.findIndex((o) => o.id === id); if (i < 0) throw new NoCabe(`No hay ningún objeto «${id}» en la escena.`); return i; };
  for (const c of cambios) {
    if (c.hacer === "poner") {
      if (c.id && hay.has(c.id)) throw new NoCabe(`Ya hay un objeto «${c.id}».`);
      const nombre = c.nombre ?? c.texto ?? c.forma[0]!.toUpperCase() + c.forma.slice(1), medida = c.medida ?? (c.forma === "plano" ? [4, 1, 4] : c.forma === "texto" ? [2, 0.6, 0.2] : [1, 1, 1]);
      const base: Objeto3D = { id: libre(hay, c.id ?? deNombre(nombre)), nombre, forma: c.forma, pos: [0, c.forma === "plano" ? 0 : medida[1] / 2, 0], giro: [0, 0, 0], medida, color: "#b9a4e6", material: "liso", rugoso: 0.6, metal: 0, luz: 0, bisel: c.forma === "caja" ? 0.08 : 0 };
      e.objetos.push(con(base, c.material === "metal" && c.metal === undefined ? { ...c, metal: 1, rugoso: c.rugoso ?? 0.35 } : c));
    } else if (c.hacer === "cambiar") { const i = busca(c.id); e.objetos[i] = con(e.objetos[i]!, c); }
    else if (c.hacer === "copiar") {
      const o = e.objetos[busca(c.id)]!, vuelta = (g: number) => g % 360;
      for (let n = 1; n <= c.veces; n++) e.objetos.push({ ...structuredClone(o), id: libre(hay, o.id.slice(0, 34)), pos: o.pos.map((v, i) => v + c.paso[i]! * n) as Objeto3D["pos"], giro: o.giro.map((v, i) => vuelta(v + (c.giro?.[i] ?? 0) * n)) as Objeto3D["giro"] });
    } else if (c.hacer === "quitar") { e.objetos.splice(busca(c.id), 1); hay.delete(c.id); }
    else if (c.hacer === "ambiente") e.ambiente = con(e.ambiente, c);
    else e.camara = con(e.camara, c);
    if (e.objetos.length > MAX_OBJETOS) throw new NoCabe(`Una escena admite ${MAX_OBJETOS} objetos.`);
  }
  const bien = esquemaEscena.safeParse(e); if (!bien.success) throw new NoCabe("Con esos cambios algo se sale de lo permitido.");
  return bien.data;
}

/** Cómo va una pieza que se está haciendo en Blender. */
export type EstadoPieza = "haciendo" | "guardando" | "lista" | "parada" | "fallo";
/** De dónde sale una pieza que no viene de la escena: de unas palabras o de una foto sin fondo (PNG en base64). La hace un modelo de este servidor. */
export const esquemaEncargo = z.union([z.strictObject({ pide: z.string().trim().min(3, "Cuéntalo un poco más").max(500) }), z.strictObject({ foto: z.string().min(80).max(4_200_000).regex(/^[A-Za-z0-9+/]+={0,2}$/) })]);
export type Encargo3D = z.infer<typeof esquemaEncargo>;
export interface Pieza { /** Sin decir nada, sale de la escena. */ de?: "palabras" | "foto"; pide?: string; id: string; n: number; version: number; estado: EstadoPieza; at: string; quien: string; agente?: string; falla?: string; aprobada?: boolean; recibo?: string; triangulos?: number; /** Los archivos en el Drive de quien tiene el proyecto. */ drive?: { glb: string; blend: string; foto: string; recibo: string } }
export interface Proyecto3D { id: string; nombre: string; dueno: string; empresa: boolean; version: number; creado: string; cambiado: string; por: string; escena: Escena3D; piezas: Pieza[]; carpeta?: string; /** Las versiones guardadas a las que se puede volver, de vieja a nueva. */ pila: number[] }
export type Ficha3D = Pick<Proyecto3D, "id" | "nombre" | "cambiado" | "empresa"> & { mio: boolean; objetos: number; foto?: string };
export interface Vista3D extends Omit<Proyecto3D, "dueno" | "carpeta" | "pila"> { mio: boolean; atras: boolean }
export interface Destino3D { id: string; nombre: string; conectado: boolean; falta?: string }
export interface Permisos3D { dirige: boolean; agentes: { id: string; nombre: string; nivel: Nivel }[]; personas: { id: string; nombre: string; entra: boolean; siempre?: boolean }[] }
export interface Portada3D { proyectos: Ficha3D[]; motor: boolean; dirige: boolean; destinos: Destino3D[]; /** Qué modelos hay puestos. */ palabras: boolean; foto: boolean }
