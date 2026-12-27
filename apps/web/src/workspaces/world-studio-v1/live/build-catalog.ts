// GRAN_MUNDO_V2 - construir dentro del gran mundo: el mismo catálogo y el mismo sitio donde juegas.
// Sin motor ni red: solo piezas, formas y nombres. Las formas las dibuja `open-engine.ts` con geometría propia.
import type { BigPiece } from "../../../../../../packages/domain/src/world-doc";
import type { Solido, Suelo } from "./campus/solidos";
import { newId, person } from "./doc";
import type { CharacterDraft } from "../contracts";

export type BuiltShape = "casa" | "cabana" | "torre" | "castillo" | "arbol" | "pino" | "roca" | "farol" | "banco" | "valla" | "coche" | "caja" | "personaje";
export interface BuildItem {
  id: string; name: string; kind: BigPiece["kind"]; shape: BuiltShape; color: string; color2: string;
  /** Sitio que ocupa, en metros, para no poner dos cosas una encima de otra. */
  room: number; descripcion: string; character?: "vecino" | "mcp";
}
/** Lo que se puede poner con un toque. `gran-mundo/<id>` es el `asset` que se guarda. */
export const BUILD_CATALOG: readonly BuildItem[] = [
  { id: "casa", name: "Casa", kind: "edificio", shape: "casa", color: "#efe0c4", color2: "#c0563f", room: 9, descripcion: "Casa de campo con tejado rojo" },
  { id: "cabana", name: "Cabaña", kind: "edificio", shape: "cabana", color: "#b98556", color2: "#6f4a2c", room: 7, descripcion: "Cabaña de madera" },
  { id: "torre", name: "Torre", kind: "edificio", shape: "torre", color: "#d8cfc0", color2: "#87553c", room: 8, descripcion: "Torre de piedra con tejado" },
  { id: "castillo", name: "Castillo", kind: "edificio", shape: "castillo", color: "#cfd6de", color2: "#5d6f8a", room: 12, descripcion: "Castillo con cuatro torres" },
  { id: "arbol", name: "Árbol", kind: "naturaleza", shape: "arbol", color: "#7a5230", color2: "#4f9e3f", room: 3.5, descripcion: "Árbol del prado" },
  { id: "pino", name: "Pino", kind: "naturaleza", shape: "pino", color: "#6f4a2c", color2: "#2f7d4a", room: 3, descripcion: "Pino de copa alta" },
  { id: "roca", name: "Roca", kind: "naturaleza", shape: "roca", color: "#9a9ea7", color2: "#868b95", room: 2.5, descripcion: "Roca grande" },
  { id: "farol", name: "Farol", kind: "objeto", shape: "farol", color: "#5a4630", color2: "#ffd76a", room: 1.2, descripcion: "Farol de luz cálida" },
  { id: "banco", name: "Banco", kind: "objeto", shape: "banco", color: "#b98556", color2: "#7a5230", room: 1.6, descripcion: "Banco de madera" },
  { id: "valla", name: "Valla", kind: "objeto", shape: "valla", color: "#d7a86b", color2: "#8a5f3a", room: 2.2, descripcion: "Valla de madera" },
  { id: "coche", name: "Coche", kind: "vehiculo", shape: "coche", color: "#d94f3d", color2: "#2b2734", room: 4.5, descripcion: "Coche pequeño" },
  { id: "cofre", name: "Cofre", kind: "objeto", shape: "caja", color: "#9a6a3c", color2: "#ffd76a", room: 1.2, descripcion: "Cofre con refuerzos dorados" },
  { id: "vecino", name: "Vecino", kind: "personaje", shape: "personaje", color: "#7a3fd0", color2: "#2b2734", room: 2.2, descripcion: "Personaje con IA para hablar con él", character: "vecino" },
  { id: "mcp", name: "Personaje MCP", kind: "personaje", shape: "personaje", color: "#e5b94c", color2: "#2fa8a0", room: 2.2, descripcion: "Personaje con IA y capacidades (pista, música, faro…)", character: "mcp" },
];
export const buildItem = (id: string): BuildItem | undefined => BUILD_CATALOG.find((x) => x.id === id);

const MCP_NAMES = ["Mentor", "Hada", "Guardián", "Brujo", "Pirata", "Búho", "Robot", "Explorador"] as const;
const MCP_LOOKS = [
  { hair: "Largo", hairColor: "#a9582a", top: "Camiseta", topColor: "#2fa8a0", bottomColor: "#f4f1ea", shoeColor: "#e5484d", face: "Alegre" },
  { hair: "Rizado", hairColor: "#3b2720", top: "Sudadera", topColor: "#e5b94c", bottomColor: "#3b3a45", shoeColor: "#2b2734", face: "Risa" },
  { hair: "Rapado", hairColor: "#2a1c17", top: "Chaqueta", topColor: "#c65bd1", bottomColor: "#2b2734", shoeColor: "#f2c14b", face: "Tranquilo" },
  { hair: "Moño", hairColor: "#54301f", top: "Camiseta", topColor: "#3d8bea", bottomColor: "#f4f1ea", shoeColor: "#2fa8a0", face: "Travieso" },
] as const;
const MCP_VOICES = ["vera", "marius", "alba", "paul", "lola", "george"] as const;
const MCP_KNOWLEDGE = {
  vecino: "Vives en el prado del gran mundo. Sabes que al este hay un muelle de madera, una barca y un lago enorme con una isla llena de bosque mágico.",
  mcp: "Eres un personaje MCP del gran mundo: das pistas de las misiones, cambias la música de ambiente, bailas y dices dónde está el muelle o la isla.",
} as const;

/** La pieza que se guarda al poner algo delante del jugador. Sin sitio no se pone. */
export function pieceFor(assetId: string, spot: { x: number; z: number; ry: number; floor?: number }, taken: number, id: string = newId()): BigPiece | null {
  const item = buildItem(assetId); if (!item) return null;
  const base: BigPiece = { id, asset: `gran-mundo/${item.id}`, name: item.name, kind: item.kind, x: Math.round(spot.x * 100) / 100, z: Math.round(spot.z * 100) / 100, ry: Math.round(spot.ry), s: 1, ...(spot.floor === undefined ? {} : { y: Math.round(spot.floor * 100) / 100 }) };
  if (!item.character) return base;
  const look = MCP_LOOKS[taken % MCP_LOOKS.length]!;
  const name = item.character === "mcp" ? MCP_NAMES[taken % MCP_NAMES.length]! : ["Mia", "Hugo", "Lola", "Teo", "Nora", "Dani", "Ada", "Izan"][taken % 8]!;
  const who: CharacterDraft = person({
    id, name, role: item.character === "mcp" ? "Guía MCP" : "Vecino", ...look,
    brain: {
      kind: "ia", routine: "Saluda a quien se acerca", personality: item.character === "mcp" ? "Curioso, amable y con ganas de ayudar" : "Simpático y charlatán",
      story: "Llegó al lago para ayudar a quien pasea por el mundo.", goals: "Acompañar al jugador y enseñarle el lago y el bosque.",
      prompt: "", knowledge: MCP_KNOWLEDGE[item.character], memory: true, model: "El del mastermind",
    },
    mcp: { server: "gran-mundo", capabilities: item.character === "mcp" ? ["pista", "musica", "faro", "baile"] : ["pista"], voice: MCP_VOICES[taken % MCP_VOICES.length]! },
  });
  return { ...base, name, who };
}

/** Qué forma dibuja una pieza guardada. Vale para lo construido aquí y para los mundos v1 traídos al gran mundo. */
export function shapeOf(piece: Pick<BigPiece, "asset" | "kind">): BuiltShape {
  if (piece.kind === "personaje") return "personaje";
  const own = piece.asset.startsWith("gran-mundo/") ? buildItem(piece.asset.slice("gran-mundo/".length)) : undefined;
  if (own) return own.shape;
  const a = piece.asset.toLowerCase();
  if (/castle|castillo/.test(a)) return "castillo";
  if (/windmill|tower|torre|molino/.test(a)) return "torre";
  if (/building-home|cabana|cabaña/.test(a)) return "cabana";
  if (/building|market|church|house|casa|skyscraper/.test(a)) return "casa";
  if (/tree-pine|pino/.test(a)) return "pino";
  if (/tree|bosque|árbol|arbol|bush/.test(a)) return "arbol";
  if (/rock|roca|stone/.test(a)) return "roca";
  if (/streetlight|farola|farol|light/.test(a)) return "farol";
  if (/bench|banco/.test(a)) return "banco";
  if (/fence|valla/.test(a)) return "valla";
  if (/car|taxi|police|coche|truck|van/.test(a)) return "coche";
  if (piece.kind === "naturaleza") return "arbol";
  if (piece.kind === "edificio") return "casa";
  if (piece.kind === "vehiculo") return "coche";
  return "caja";
}

const TINTS: Record<string, string> = { Madera: "#b98556", Ladrillo: "#b4553d", Piedra: "#9a9ea7", Césped: "#66a83c", Arena: "#e6c488", Metal: "#c3cad4", Cristal: "#a5d8f5", Plástico: "#a375ec", Rayas: "#d9d4dd", Cuadros: "#bfb9c6", Lunares: "#e4e0e8", Lisa: "#f4f1ea" };
/** Colores de una pieza guardada: lo puesto desde aquí usa los suyos; lo traído de un mundo v1, unos fijos por forma. */
export function colorsOf(piece: Pick<BigPiece, "asset" | "kind" | "look">): { color: string; color2: string; shape: BuiltShape } {
  const shape = shapeOf(piece), own = piece.asset.startsWith("gran-mundo/") ? buildItem(piece.asset.slice("gran-mundo/".length)) : undefined;
  const fallback: Record<BuiltShape, [string, string]> = {
    casa: ["#efe0c4", "#c0563f"], cabana: ["#b98556", "#6f4a2c"], torre: ["#d8cfc0", "#87553c"], castillo: ["#cfd6de", "#5d6f8a"],
    arbol: ["#7a5230", "#4f9e3f"], pino: ["#6f4a2c", "#2f7d4a"], roca: ["#9a9ea7", "#868b95"], farol: ["#5a4630", "#ffd76a"],
    banco: ["#b98556", "#7a5230"], valla: ["#d7a86b", "#8a5f3a"], coche: ["#d94f3d", "#2b2734"], caja: ["#9a6a3c", "#ffd76a"], personaje: ["#7a3fd0", "#2b2734"],
  };
  const [color, color2] = own ? [own.color, own.color2] : fallback[shape], paint = piece.look?.color ?? TINTS[piece.look?.material ?? piece.look?.texture ?? ""];
  // En los árboles se pinta la copa; en lo demás, el cuerpo.
  if (paint) return shape === "arbol" || shape === "pino" ? { color, color2: paint, shape } : { color: paint, color2, shape };
  return { color, color2, shape };
}

/** La pieza construida más cercana a un punto, dentro de un radio. */
export function nearestBuilt(built: readonly BigPiece[], x: number, z: number, radius = 10): { piece: BigPiece; distance: number } | null {
  let best: { piece: BigPiece; distance: number } | null = null;
  for (const piece of built) { const distance = Math.hypot(piece.x - x, piece.z - z); if (distance <= radius && (!best || distance < best.distance)) best = { piece, distance }; }
  return best;
}

/** Mueve, gira, cambia de tamaño o quita una pieza, sin tocar el resto. */
export function editBuilt(built: readonly BigPiece[], id: string, change: Partial<Pick<BigPiece, "x" | "y" | "z" | "ry" | "s" | "name" | "who" | "look" | "speed">>): BigPiece[] {
  return built.map((p) => {
    if (p.id !== id) return p;
    const next: BigPiece = { ...p, ...change };
    if (change.x !== undefined) next.x = Math.round(change.x * 100) / 100;
    if (change.z !== undefined) next.z = Math.round(change.z * 100) / 100;
    if (change.ry !== undefined) next.ry = ((Math.round(change.ry) % 360) + 360) % 360;
    if (change.s !== undefined) next.s = Math.min(4, Math.max(0.25, Math.round(change.s * 100) / 100));
    if (change.name !== undefined) next.name = change.name.trim().slice(0, 60) || p.name;
    return next;
  });
}

/** Lo que estorba de cada forma, en metros y sin escalar: [x, z, ancho, fondo, alto, se puede subir encima]. */
const BODY: Partial<Record<BuiltShape, readonly (readonly [number, number, number, number, number, boolean])[]>> = {
  casa: [[0, 0, 7, 6, 4.2, false]], cabana: [[0, 0, 5, 4.4, 3.2, false]], torre: [[0, 0, 4.2, 4.2, 9, false]],
  castillo: [[0, 0, 10, 9, 5.5, true], ...([[-4.6, -4.1], [4.6, -4.1], [-4.6, 4.1], [4.6, 4.1]] as const).map(([x, z]) => [x, z, 2.6, 2.6, 8, false] as const)],
  arbol: [[0, 0, 0.6, 0.6, 2.8, false]], pino: [[0, 0, 0.5, 0.5, 1.8, false]], roca: [[0, 0, 2.6, 2.2, 1.5, true]], farol: [[0, 0, 0.3, 0.3, 3.2, false]],
  banco: [[0, 0, 2.4, 0.8, 0.63, true]], valla: [[0, 0, 3.2, 0.2, 1.2, false]], coche: [[0, 0, 2.1, 4.2, 1.8, true]], caja: [[0, 0, 1.9, 1.4, 1.42, true]],
};
/** Las paredes de una pieza construida: no se atraviesa, y a las que tienen techo plano se puede subir. */
export function bodyOf(p: BigPiece, y: number): { solids: Solido[]; floors: Suelo[] } {
  const a = (p.ry * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), s = p.s, solids: Solido[] = [], floors: Suelo[] = [];
  for (const [dx, dz, w, d, h, top] of BODY[shapeOf(p)] ?? []) {
    const at = { x: p.x + (dx * cos + dz * sin) * s, z: p.z + (dz * cos - dx * sin) * s, hw: (w * s) / 2, hd: (d * s) / 2, cos, sin };
    solids.push({ ...at, y0: y, y1: y + h * s }); if (top) floors.push({ ...at, y0: y + h * s, y1: y + h * s });
  }
  return { solids, floors };
}

// ───────── El pueblo del mundo antiguo ─────────
/** Dónde va el pueblo de 100 x 100 m que se hizo antes del gran mundo: el prado llano junto a la salida, fuera del campus. */
export const TOWN = { x: -850, z: -25 } as const;
/** Las piezas del mundo antiguo se guardaron con su sitio de entonces, que en el gran mundo cae en medio del lago. Aquí vuelven al prado, todas juntas. */
export function bringTown(built: readonly BigPiece[]): BigPiece[] {
  const old = (p: BigPiece) => Math.abs(p.x) <= 60 && Math.abs(p.z) <= 60 && !p.asset.startsWith("gran-mundo/");
  // Solo si está el jugador de aquel mundo: lo que alguien ponga hoy en el lago se queda donde lo puso. El de hoy se guarda con su altura; el de entonces no la tenía.
  if (!built.some((p) => old(p) && p.y === undefined && p.who?.brain.kind === "jugador")) return built.slice();
  return built.map((p) => (old(p) ? { ...p, x: Math.round((p.x + TOWN.x) * 100) / 100, z: Math.round((p.z + TOWN.z) * 100) / 100 } : p));
}
/** Un hueco libre cerca de un punto, en espiral. */
export function clearSpot(built: readonly Pick<BigPiece, "x" | "z" | "kind">[], x: number, z: number, room: number): { x: number; z: number } {
  const taken = (px: number, pz: number) => built.some((p) => Math.hypot(p.x - px, p.z - pz) < (room + (p.kind === "edificio" ? 9 : p.kind === "vehiculo" ? 4.5 : 2.2)) / 2);
  for (let i = 0; i < 90; i++) { const a = i * 2.4, r = room * 0.55 * Math.sqrt(i), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!taken(px, pz)) return { x: px, z: pz }; }
  return { x, z };
}
