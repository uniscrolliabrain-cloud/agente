// WORLD_STUDIO_V1 - fronteras entre la interfaz del estudio y lo que venga detrás:
// motor gráfico, catálogo, guardado y Lucas. Aquí no se ejecuta nada.
import type { ComponentType, ReactNode } from "react";
import type { Etapa, Pista } from "../../../../../packages/domain/src/guion";
import type { VocesMundo, VozFxGuardado } from "../../../../../packages/domain/src/voz-fx";

export interface World { id: string; name: string; sceneId: string }
export type EntityKind = "edificio" | "personaje" | "vehiculo" | "naturaleza" | "objeto" | "terreno";
export interface Vec3 { x: number; y: number; z: number }
export interface Transform { position: Vec3; rotation: Vec3; scale: Vec3 }
/** Caja proyectada de una entidad, de 0 a 1 sobre la imagen o el canvas. La da el renderer. */
export interface ScreenBox { x: number; y: number; w: number; h: number }
export interface MaterialRef { color?: string; material?: string; texture?: string }
export interface WorldEntity {
  id: string; name: string; kind: EntityKind; box: ScreenBox;
  thumb?: string; transform?: Transform; look?: MaterialRef; role?: string; who?: CharacterDraft;
}
export interface WorldScene { id: string; entities: WorldEntity[] }

export type AssetCategory = "Edificios" | "Interiores" | "Naturaleza" | "Terrenos" | "Personajes" | "Animales" | "Vehículos" | "Objetos" | "Materiales" | "Animaciones" | "Kits";
/** `disponible`: está en el servidor. `catalogado`: se conoce, no se ha traído. `ejemplo`: fixture de diseño. */
export type AssetStatus = "disponible" | "catalogado" | "ejemplo";
export interface WorldAsset { id: string; name: string; category: AssetCategory; thumb?: string; variants: string[]; status: AssetStatus }

export type BrainKind = "jugador" | "script" | "ia";
export interface CharacterBrain {
  kind: BrainKind; routine: string; personality: string; story: string; goals: string; /** MENTES_V1 - lo que le pesa por dentro. */ conflict?: string;
  prompt: string; knowledge: string; memory: boolean; model: string;
}
/** MASTERMIND_V1 - si el personaje viene de un MCP: servidor, capacidades que puede usar y su voz. */
export interface CharacterMcp { server: string; capabilities: string[]; voice?: string }
export interface CharacterDraft {
  id: string; name: string; role: string; skin: string; hair: string; hairColor: string;
  top: string; topColor: string; bottomColor: string; shoeColor: string;
  accessory: string; face: string; animation: string; /** Sin decir nada, sin barba y ojos oscuros. */ beard?: string; eyes?: string; brain: CharacterBrain; mcp?: CharacterMcp;
  /** Su voz, su cuerpo hecho aparte y su guion. */ voz?: VozFxGuardado; modelo?: string; pistas?: Pista[]; etapas?: Etapa[];
}

export type CameraView = "orbital" | "perspectiva" | "superior" | "libre";
export interface CameraState { view: CameraView; zoom: number; x: number; y: number }
export type StudioMode = "editor" | "jugador";
export interface SceneSettings { hour: number; weather: string; light: number; gravity: number; players: number; snap: boolean; names: boolean; /** CIUDAD_V1 - si este mundo tiene la ciudad. */ ciudad?: boolean; voces?: VocesMundo; avance?: Record<string, number>; /** Las fichas de quien no es una pieza del mundo. */ mentes?: Record<string, CharacterDraft> }

export type ToolId = string;

/** Catálogo de acciones: lo que hacen los botones y lo que podrá pedir Lucas pasan por aquí. */
export type WorldAction =
  | { type: "entity.select"; entityId: string | null }
  | { type: "entity.transform"; entityId: string; tool: "mover" | "rotar" | "escalar"; transform?: Transform }
  | { type: "entity.duplicate"; entityId: string }
  | { type: "entity.delete"; entityId: string }
  | { type: "entity.look"; entityIds: string[]; look: MaterialRef }
  | { type: "asset.place"; assetId: string; variant?: string }
  | { type: "asset.import"; assetId: string }
  | { type: "terrain.edit"; tool: ToolId }
  | { type: "character.save"; character: CharacterDraft }
  | { type: "scene.settings"; settings: SceneSettings }
  | { type: "camera.set"; camera: CameraState }
  | { type: "world.open"; worldId: string }
  | { type: "world.create" }
  | { type: "world.createOpen" }
  | { type: "world.rename"; name: string }
  | { type: "world.delete" }
  | { type: "vehicle.speed"; entityId: string }
  | { type: "edit.undo" }
  | { type: "world.save" }
  | { type: "world.share" }
  | { type: "mode.set"; mode: StudioMode }
  | { type: "player.move"; x: number; y: number }
  | { type: "player.interact" }
  | { type: "player.say"; text: string };

export type ActionStatus = "solicitada" | "pendiente" | "en-ejecucion" | "hecha" | "error" | "cancelada" | "sin-conectar";
/** `select`: qué queda elegido después; nulo, nada. */
export interface ActionResult { status: ActionStatus; message?: string; select?: string | null }
export type ActionHandler = (action: WorldAction) => ActionResult | void | Promise<ActionResult | void>;

export type PersistenceState = "guardado" | "pendiente" | "guardando" | "error" | "sin-conectar";
export type RendererState = "preview" | "cargando" | "listo" | "error";
export interface DialogueMessage { id: string; entityId: string; speaker: string; text: string }

export interface RendererProps {
  world: World; scene: WorldScene; camera: CameraState; selectedId: string | null;
  tool: ToolId | null; mode: StudioMode; settings: SceneSettings; dialogue: DialogueMessage | null;
  onSelect: (id: string | null) => void;
  onCamera: (next: CameraState) => void;
  /** Arrastre lateral que el mundo no usa: el estudio lo aprovecha para cambiar de pantalla. */
  onSpareDrag?: (dx: number, done: boolean) => void;
}
/** Cualquier motor sirve si acepta estas propiedades: PlayCanvas entra aquí. */
export type WorldRenderer = ComponentType<RendererProps>;

export interface WorldStudioProps {
  worlds?: World[]; scene?: WorldScene; assets?: WorldAsset[];
  renderer?: WorldRenderer; rendererState?: RendererState;
  persistence?: PersistenceState;
  /** Hay un mundo de verdad detrás: las piezas se colocan al tocarlas y el personaje es el elegido. */
  live?: boolean;
  carousel?: WorldAsset[]; settings?: SceneSettings; shared?: boolean; canUndo?: boolean; driving?: boolean;
  notice?: { text: string; n: number } | null;
  /** Herramientas que este mundo no tiene: no se enseñan. */
  without?: readonly ToolId[];
  /** Cámara de partida; sin nada, la última. */
  start?: CameraState;
  /** Lo propio de este mundo en la pestaña «Juego» del menú. */
  extra?: ReactNode;
  /** Más ajustes en el cerebro de un personaje. */
  brainExtra?: (who: CharacterDraft, onChange: (next: CharacterDraft) => void) => ReactNode;
  /** Qué pantalla se ve: con otra encima, el mundo puede descansar. */
  onPage?: (world: boolean) => void;
  onAction?: ActionHandler;
  /** Micrófono del modo jugar. Con Lucas se habla desde el chat de la app. */
  onVoice?: () => void;
}
