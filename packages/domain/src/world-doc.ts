// MUNDO_3D_V1 y GRAN_MUNDO_V2 - lo que se guarda de un mundo de Gaming. Solo datos: ni código ni permisos.
import { z } from "zod";

/** Suelo de 80 x 80 casillas de 1,25 m. Una letra por casilla; una letra por esquina para la altura. */
export const GROUND_N = 80, GROUND_CELL = 1.25, WORLD_SIZE = GROUND_N * GROUND_CELL, MAX_PIECES = 600;
/**
 * El gran mundo: 40 x 40 trozos de 100 x 100 m = 4 x 4 km. El mapa se ve igual con la misma semilla.
 * Solo se guarda lo que cambia: piezas construidas y elementos del terreno quitados (`cut`).
 */
export const BIG_CHUNK = 100, BIG_CHUNKS = 40, BIG_SIZE = BIG_CHUNK * BIG_CHUNKS, BIG_HALF = BIG_SIZE / 2, BIG_MAX_BUILT = 2000, BIG_MAX_CUT = 4000;
/** La semilla del mundo de la familia: el mismo número da siempre el mismo mundo. */
export const BIG_SEED = 20261225;
const color = z.string().regex(/^#[0-9a-f]{6}$/i), short = z.string().max(60), place = z.number().min(-WORLD_SIZE).max(WORLD_SIZE);
const far = z.number().min(-BIG_HALF).max(BIG_HALF);
export const worldLookSchema = z.strictObject({ color: color.optional(), material: short.optional(), texture: short.optional() });
export const worldPersonSchema = z.strictObject({
  id: short, name: short, role: short, skin: color, hair: short, hairColor: color, top: short, topColor: color, bottomColor: color, shoeColor: color, accessory: short, face: short, animation: short, beard: short.optional(), eyes: color.optional(),
  brain: z.strictObject({ kind: z.enum(["jugador", "script", "ia"]), routine: short, personality: z.string().max(600), story: z.string().max(2000), goals: z.string().max(600), prompt: z.string().max(2000), knowledge: z.string().max(2000), memory: z.boolean(), model: short }),
});
const pieceFields = {
  id: short.min(1), asset: z.string().min(1).max(160), name: short, kind: z.enum(["edificio", "personaje", "vehiculo", "naturaleza", "objeto"]),
  ry: z.number().min(-360).max(720), s: z.number().min(0.1).max(10), look: worldLookSchema.optional(), who: worldPersonSchema.optional(), speed: z.number().int().min(0).max(2).optional(),
};
export const worldPieceSchema = z.strictObject({ ...pieceFields, x: place, z: place });
/** Pieza del gran mundo: puede estar en cualquier punto de los 4 x 4 km. */
export const bigPieceSchema = z.strictObject({ ...pieceFields, x: far, z: far });
export const worldSettingsSchema = z.strictObject({ hour: z.number().min(0).max(23), weather: short, light: z.number().min(0).max(100), gravity: z.number().min(0).max(100), players: z.number().int().min(1).max(30), snap: z.boolean(), names: z.boolean() });
export const worldDocSchema = z.strictObject({
  v: z.literal(1), name: z.string().trim().min(1, "Ponle nombre").max(40),
  settings: worldSettingsSchema,
  ground: z.strictObject({ look: worldLookSchema.optional(), cells: z.string().length(GROUND_N * GROUND_N).regex(/^[hcasp]+$/), heights: z.string().length((GROUND_N + 1) ** 2).regex(/^[a-z]+$/) }),
  pieces: z.array(worldPieceSchema).max(MAX_PIECES, "Este mundo ya está lleno"),
}).refine((w) => new Set(w.pieces.map((p) => p.id)).size === w.pieces.length, { message: "Hay piezas repetidas" });
/** Un mundo del gran mundo: semilla, piezas construidas y lo que se ha quitado del terreno. */
export const bigDocSchema = z.strictObject({
  v: z.literal(2), name: z.string().trim().min(1, "Ponle nombre").max(40), seed: z.number().int().min(0).max(2147483647),
  settings: worldSettingsSchema,
  built: z.array(bigPieceSchema).max(BIG_MAX_BUILT, "Este mundo ya está lleno"),
  cut: z.array(z.string().max(80)).max(BIG_MAX_CUT),
  /** Lo que se ha jugado: árboles cortados y objetos recogidos van en `cut`; aquí solo lo que no se puede repetir. */
  picked: z.array(z.string().max(80)).max(BIG_MAX_CUT).optional(),
}).refine((w) => new Set(w.built.map((p) => p.id)).size === w.built.length, { message: "Hay piezas repetidas" });
export const storedWorldDocSchema = z.union([worldDocSchema, bigDocSchema]);
export type WorldDoc = z.infer<typeof worldDocSchema>;
export type BigDoc = z.infer<typeof bigDocSchema>;
export type WorldPiece = z.infer<typeof worldPieceSchema>;
export type BigPiece = z.infer<typeof bigPieceSchema>;
export type AnyWorldDoc = WorldDoc | BigDoc;
export const isBigDoc = (doc: AnyWorldDoc): doc is BigDoc => doc.v === 2;
/** Un mundo guardado. Compartido: lo ve y lo edita cualquiera del equipo; solo quien lo creó lo borra o deja de compartirlo. */
export interface StoredWorld { id: string; owner: string; shared: boolean; version: number; updatedAt: string; doc: AnyWorldDoc }
export interface WorldSummary { id: string; name: string; mine: boolean; shared: boolean; version: number; updatedAt: string }
/** El mundo de 100 x 100 m de siempre se puede jugar en el gran mundo: sus piezas van junto al punto de partida. */
export function toBigDoc(doc: AnyWorldDoc, seed = BIG_SEED): BigDoc {
  if (isBigDoc(doc)) return doc;
  return { v: 2, name: doc.name, seed, settings: doc.settings, built: doc.pieces.map((p): BigPiece => ({ ...p })), cut: [] };
}
