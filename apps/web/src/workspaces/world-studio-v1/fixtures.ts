// WORLD_STUDIO_V1 - FIXTURES DE DISEÑO. Nada de esto viene del servidor: se sustituye pasando
// `worlds`, `scene` y `assets` al estudio. Las cajas son posiciones medidas sobre la foto de referencia.
import arbol from "./assets/arbol.webp";
import banco from "./assets/banco.webp";
import cabana from "./assets/cabana.webp";
import cafeteria from "./assets/cafeteria.webp";
import camino from "./assets/camino.webp";
import casa from "./assets/casa.webp";
import coche from "./assets/coche.webp";
import farola from "./assets/farola.webp";
import fuente from "./assets/fuente.webp";
import lago from "./assets/lago.webp";
import mesa from "./assets/mesa.webp";
import personaje from "./assets/personaje.webp";
import plantas from "./assets/plantas.webp";
import puente from "./assets/puente.webp";
import type { AssetCategory, CharacterDraft, EntityKind, SceneSettings, World, WorldAsset, WorldEntity, WorldScene } from "./contracts";

export const WORLDS: World[] = [{ id: "plaza-del-lago", name: "Plaza del Lago", sceneId: "principal" }];

const W = 1638, H = 2007;
const e = (id: string, name: string, kind: EntityKind, [x0, y0, x1, y1]: [number, number, number, number], thumb: string, role?: string): WorldEntity =>
  ({ id, name, kind, thumb, box: { x: x0 / W, y: y0 / H, w: (x1 - x0) / W, h: (y1 - y0) / H }, ...(role ? { role } : {}) });

// Orden de abajo arriba: al tocar gana la última que contenga el punto.
export const SCENE: WorldScene = { id: "principal", entities: [
  e("terreno", "Césped_01", "terreno", [60, 1480, 1000, 2000], camino),
  e("lago", "Lago_01", "terreno", [1290, 540, 1638, 1400], lago),
  e("casa-01", "Casa_01", "edificio", [325, 305, 580, 620], casa),
  e("casa-02", "Casa_02", "edificio", [0, 470, 205, 850], cabana),
  e("arbol-01", "Pino_01", "naturaleza", [925, 285, 1055, 670], arbol),
  e("arbol-02", "Roble_01", "naturaleza", [690, 585, 890, 960], arbol),
  e("coche-01", "Coche_rojo", "vehiculo", [545, 630, 700, 760], coche),
  e("coche-02", "Coche_azul", "vehiculo", [40, 880, 250, 1050], coche),
  e("puente-01", "Puente_01", "objeto", [1370, 830, 1638, 1100], puente),
  e("cafeteria-01", "Cafetería_01", "edificio", [600, 890, 1400, 1760], cafeteria),
  e("fuente-01", "Fuente_01", "objeto", [30, 1000, 310, 1440], fuente),
  e("banco-01", "Banco_01", "objeto", [105, 1430, 280, 1620], banco),
  e("leo", "Leo", "personaje", [300, 1110, 435, 1435], personaje, "Jugador"),
] };

const a = (id: string, name: string, category: AssetCategory, thumb: string | undefined, variants: string[]): WorldAsset => ({ id, name, category, variants, status: "ejemplo", ...(thumb ? { thumb } : {}) });
export const ASSETS: WorldAsset[] = [
  a("casa", "Casa", "Edificios", casa, ["Dos plantas", "Cabaña", "Adosada"]),
  a("arbol", "Árbol", "Naturaleza", arbol, ["Pino", "Roble", "Palmera"]),
  a("coche", "Coche", "Vehículos", coche, ["Utilitario", "Deportivo", "Furgoneta"]),
  a("personaje", "Personaje", "Personajes", personaje, ["Chico", "Chica", "Robot"]),
  a("cafeteria", "Cafetería", "Edificios", cafeteria, ["De esquina", "Con terraza"]),
  a("puente", "Puente", "Objetos", puente, ["Madera", "Piedra"]),
  a("fuente", "Fuente", "Objetos", fuente, ["Redonda", "Pequeña"]),
  a("banco", "Banco", "Objetos", banco, ["Madera", "Hierro"]),
  a("mesa", "Terraza", "Objetos", mesa, ["Amarilla", "Violeta"]),
  a("farola", "Farola", "Objetos", farola, ["Clásica", "Moderna"]),
  a("camino", "Camino", "Terrenos", camino, ["Piedra", "Tierra"]),
  a("lago", "Lago", "Terrenos", lago, ["Lago", "Río"]),
  a("plantas", "Macetas", "Naturaleza", plantas, ["Cactus", "Flores"]),
  a("cabana", "Tienda", "Edificios", cabana, ["Con toldo", "Con jardín"]),
];
export const CATEGORIES: AssetCategory[] = ["Edificios", "Interiores", "Naturaleza", "Terrenos", "Personajes", "Animales", "Vehículos", "Objetos", "Materiales", "Animaciones", "Kits"];

export const COLORS = ["#f4f1ea", "#2b2734", "#7a3fd0", "#c65bd1", "#e5484d", "#f0803c", "#f2c14b", "#5f9e3f", "#2fa8a0", "#3d8bea", "#8a5a3b", "#8d93a1"];
export const SKINS = ["#ffe0c7", "#f3c6a0", "#dfa47a", "#b97a50", "#8a5534", "#5d3821", "#9b8cf0", "#7fd6a4"];
export const EYES = ["#2b1c1a", "#5b3a22", "#6d8ea3", "#4f8f5b", "#3d6fd0"];
export const HAIR_COLORS = ["#2a1c17", "#3b2720", "#6b3a1f", "#a9582a", "#e2b35a", "#d9d4cf", "#e0567a", "#7a3fd0", "#3d8bea"];
export const MATERIALS = [
  { id: "Madera", css: "repeating-linear-gradient(92deg,#a06a3c 0 9px,#8b5a31 9px 11px,#ac7646 11px 20px)" },
  { id: "Ladrillo", css: "repeating-linear-gradient(0deg,#d8c3b2 0 2px,transparent 2px 13px),repeating-linear-gradient(90deg,#d8c3b2 0 2px,#b4553d 2px 26px)" },
  { id: "Piedra", css: "radial-gradient(circle at 25% 30%,#a9adb5 0 16%,transparent 17%),radial-gradient(circle at 70% 65%,#9a9ea7 0 20%,transparent 21%),#858a94" },
  { id: "Metal", css: "linear-gradient(115deg,#7d8593,#d9dee6 42%,#8a92a0 58%,#c3cad4)" },
  { id: "Cristal", css: "linear-gradient(135deg,#dff3ff,#a5d8f5 45%,#eefaff 50%,#8cc7ea)" },
  { id: "Césped", css: "repeating-linear-gradient(80deg,#6cae3f 0 3px,#5c9b34 3px 6px,#79bd4a 6px 8px)" },
  { id: "Arena", css: "radial-gradient(#d3ab6b 1px,transparent 1.6px) 0 0/7px 7px,#e6c488" },
  { id: "Plástico", css: "linear-gradient(150deg,#a375ec,#7a3fd0)" },
];
export const TEXTURES = [
  { id: "Lisa", css: "var(--cv3-fill)" },
  { id: "Rayas", css: "repeating-linear-gradient(90deg,#7a3fd0 0 12px,#f4f1ea 12px 24px)" },
  { id: "Cuadros", css: "conic-gradient(#e5484d 25%,#f4f1ea 0 50%,#e5484d 0 75%,#f4f1ea 0) 0 0/26px 26px" },
  { id: "Lunares", css: "radial-gradient(#f4f1ea 26%,transparent 28%) 0 0/20px 20px,#3d8bea" },
];

export const SETTINGS: SceneSettings = { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false };
export const LEO: CharacterDraft = {
  id: "leo", name: "Leo", role: "Jugador", skin: "#f3c6a0", hair: "Despeinado", hairColor: "#6b3a1f",
  top: "Sudadera", topColor: "#7a3fd0", bottomColor: "#2b2734", shoeColor: "#c65bd1", accessory: "Nada", face: "Alegre", animation: "Quieto",
  brain: { kind: "jugador", routine: "Pasea por la plaza", personality: "", story: "", goals: "", prompt: "", knowledge: "", memory: true, model: "Por decidir" },
};
