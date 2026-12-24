// MUNDO_3D_V1 - lo que se guarda de un mundo de Gaming. Solo datos: ni código ni permisos.
import { z } from "zod";

/** Suelo de 80 x 80 casillas de 1,25 m. Una letra por casilla; una letra por esquina para la altura. */
export const GROUND_N = 80, GROUND_CELL = 1.25, WORLD_SIZE = GROUND_N * GROUND_CELL, MAX_PIECES = 600;
const color = z.string().regex(/^#[0-9a-f]{6}$/i), short = z.string().max(60), place = z.number().min(-WORLD_SIZE).max(WORLD_SIZE);
export const worldLookSchema = z.strictObject({ color: color.optional(), material: short.optional(), texture: short.optional() });
export const worldPersonSchema = z.strictObject({
  id: short, name: short, role: short, skin: color, hair: short, hairColor: color, top: short, topColor: color, bottomColor: color, shoeColor: color, accessory: short, face: short, animation: short, beard: short.optional(), eyes: color.optional(),
  brain: z.strictObject({ kind: z.enum(["jugador", "script", "ia"]), routine: short, personality: z.string().max(600), story: z.string().max(2000), goals: z.string().max(600), prompt: z.string().max(2000), knowledge: z.string().max(2000), memory: z.boolean(), model: short }),
});
export const worldPieceSchema = z.strictObject({
  id: short.min(1), asset: z.string().min(1).max(160), name: short, kind: z.enum(["edificio", "personaje", "vehiculo", "naturaleza", "objeto"]),
  x: place, z: place, ry: z.number().min(-360).max(720), s: z.number().min(0.1).max(10), look: worldLookSchema.optional(), who: worldPersonSchema.optional(), speed: z.number().int().min(0).max(2).optional(),
});
export const worldDocSchema = z.strictObject({
  v: z.literal(1), name: z.string().trim().min(1, "Ponle nombre").max(40),
  settings: z.strictObject({ hour: z.number().min(0).max(23), weather: short, light: z.number().min(0).max(100), gravity: z.number().min(0).max(100), players: z.number().int().min(1).max(30), snap: z.boolean(), names: z.boolean() }),
  ground: z.strictObject({ look: worldLookSchema.optional(), cells: z.string().length(GROUND_N * GROUND_N).regex(/^[hcasp]+$/), heights: z.string().length((GROUND_N + 1) ** 2).regex(/^[a-z]+$/) }),
  pieces: z.array(worldPieceSchema).max(MAX_PIECES, "Este mundo ya está lleno"),
}).refine((w) => new Set(w.pieces.map((p) => p.id)).size === w.pieces.length, { message: "Hay piezas repetidas" });
export type WorldDoc = z.infer<typeof worldDocSchema>;
export type WorldPiece = z.infer<typeof worldPieceSchema>;
/** Un mundo guardado. Compartido: lo ve y lo edita cualquiera del equipo; solo quien lo creó lo borra o deja de compartirlo. */
export interface StoredWorld { id: string; owner: string; shared: boolean; version: number; updatedAt: string; doc: WorldDoc }
export interface WorldSummary { id: string; name: string; mine: boolean; shared: boolean; version: number; updatedAt: string }
