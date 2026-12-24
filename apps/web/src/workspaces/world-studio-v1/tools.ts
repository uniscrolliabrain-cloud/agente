// WORLD_STUDIO_V1 - familias de herramientas y qué familias tocan según lo seleccionado.
import {
  ArrowDownToDot, Armchair, Box, Brain, Brush, Camera, Car, Clock3, CloudSun, Copy, Eye, Flower2, Gauge, Grid2x2, House, Lamp,
  Laugh, Layers, Mountain, Move, Orbit, PaintBucket, Plane, PersonStanding, RotateCw, Route, Scaling, Shirt, SunMedium, TreePine, UserPlus, VenetianMask, Waves, Zap, type LucideIcon,
} from "lucide-react";
import type { AssetCategory, EntityKind, ToolId } from "./contracts";

export type ToolEffect =
  | { do: "mode" }                                  // queda activa y el renderer manipula
  | { do: "duplicate" }
  | { do: "look"; tab: "color" | "material" | "textura" }
  | { do: "library"; category: AssetCategory }
  | { do: "character"; section: string }
  | { do: "scene" };

export interface Tool { id: ToolId; label: string; hint: string; icon: LucideIcon; effect: ToolEffect }
export interface ToolFamily { id: string; label: string; tools: Tool[] }

const t = (id: string, label: string, hint: string, icon: LucideIcon, effect: ToolEffect): Tool => ({ id, label, hint, icon, effect });
const mode: ToolEffect = { do: "mode" };

export const FAMILIES: Record<string, ToolFamily> = {
  transformar: { id: "transformar", label: "Transformar", tools: [
    t("mover", "Mover", "Lleva la pieza a otro sitio", Move, mode),
    t("rotar", "Rotar", "Gírala sobre su eje", RotateCw, mode),
    t("escalar", "Escalar", "Hazla más grande o más pequeña", Scaling, mode),
    t("duplicar", "Duplicar", "Crea una copia igual", Copy, { do: "duplicate" }),
  ] },
  apariencia: { id: "apariencia", label: "Apariencia", tools: [
    t("pintar", "Pintar", "Cambia el color", PaintBucket, { do: "look", tab: "color" }),
    t("material", "Material", "Madera, piedra, metal…", Layers, { do: "look", tab: "material" }),
    t("textura", "Textura", "Dibujo de la superficie", Grid2x2, { do: "look", tab: "textura" }),
    t("iluminacion", "Iluminación", "Cuánta luz recibe", SunMedium, { do: "scene" }),
  ] },
  naturaleza: { id: "naturaleza", label: "Naturaleza", tools: [
    t("plantar", "Plantar", "Árboles, flores y arbustos", TreePine, { do: "library", category: "Naturaleza" }),
    t("terreno", "Terreno", "Sube y baja el suelo", Mountain, mode),
    t("agua", "Agua", "Lagos y ríos", Waves, mode),
    t("caminos", "Caminos", "Traza un camino con el dedo", Route, mode),
  ] },
  construir: { id: "construir", label: "Construir", tools: [
    t("edificios", "Edificios", "Casas y locales", House, { do: "library", category: "Edificios" }),
    t("interiores", "Interiores", "Habitaciones y paredes", Box, { do: "library", category: "Interiores" }),
    t("mobiliario", "Mobiliario", "Mesas, bancos y sillas", Armchair, { do: "library", category: "Objetos" }),
    t("infraestructura", "Infraestructura", "Farolas, puentes y vías", Lamp, { do: "library", category: "Objetos" }),
  ] },
  personajes: { id: "personajes", label: "Personajes", tools: [
    t("crear-personaje", "Crear personaje", "Empieza uno nuevo", UserPlus, { do: "character", section: "Cuerpo" }),
    t("personalizar", "Personalizar", "Ropa, pelo y colores", Shirt, { do: "character", section: "Ropa" }),
    t("animar", "Animar", "Cómo se mueve", PersonStanding, { do: "character", section: "Gestos" }),
    t("cerebro", "Configurar cerebro", "Cómo piensa y actúa", Brain, { do: "character", section: "Cerebro" }),
  ] },
  escena: { id: "escena", label: "Escena", tools: [
    t("hora", "Hora", "Amanecer, tarde o noche", Clock3, { do: "scene" }),
    t("clima", "Clima", "Sol, lluvia o nieve", CloudSun, { do: "scene" }),
    t("visualizacion", "Visualización", "Qué se ve al editar", Eye, { do: "scene" }),
  ] },
  persona: { id: "persona", label: "Aspecto", tools: [
    t("ropa", "Ropa", "Camiseta, pantalón y zapatos", Shirt, { do: "character", section: "Ropa" }),
    t("skin", "Skin", "Cuerpo y tono", PersonStanding, { do: "character", section: "Cuerpo" }),
    t("expresion", "Expresión", "La cara que pone", Laugh, { do: "character", section: "Cara" }),
    t("accesorios", "Accesorios", "Gorra, gafas, mochila", VenetianMask, { do: "character", section: "Extras" }),
  ] },
  mente: { id: "mente", label: "Mente", tools: [
    t("cerebro-personaje", "Cerebro", "Cómo piensa y actúa", Brain, { do: "character", section: "Cerebro" }),
    t("animaciones", "Animaciones", "Cómo se mueve", Zap, { do: "character", section: "Gestos" }),
  ] },
  suelo: { id: "suelo", label: "Suelo", tools: [
    t("relieve", "Relieve", "Sube y baja el suelo", Mountain, mode),
    t("vegetacion", "Vegetación", "Hierba, flores y árboles", Flower2, { do: "library", category: "Naturaleza" }),
    t("agua-suelo", "Agua", "Lagos y ríos", Waves, mode),
    t("caminos-suelo", "Caminos", "Traza un camino con el dedo", Route, mode),
    t("material-suelo", "Material del suelo", "Césped, piedra o arena", Brush, { do: "look", tab: "material" }),
  ] },
  vehiculo: { id: "vehiculo", label: "Vehículo", tools: [
    t("color-vehiculo", "Color", "Pinta la carrocería", PaintBucket, { do: "look", tab: "color" }),
    t("modelo", "Modelo", "Cámbialo por otro", Car, { do: "library", category: "Vehículos" }),
    t("fisica", "Física", "Velocidad y peso", Gauge, mode),
  ] },
};

const BY_CONTEXT: Record<EntityKind | "nada", string[]> = {
  nada: ["construir", "naturaleza", "personajes", "escena", "apariencia", "transformar"],
  edificio: ["transformar", "apariencia", "construir", "naturaleza", "escena"],
  objeto: ["transformar", "apariencia", "construir", "naturaleza", "escena"],
  naturaleza: ["transformar", "naturaleza", "apariencia", "escena"],
  personaje: ["persona", "mente", "transformar", "escena"],
  vehiculo: ["transformar", "vehiculo", "construir", "escena"],
  terreno: ["suelo", "naturaleza", "construir", "escena"],
};
export const familiesFor = (kind: EntityKind | null): ToolFamily[] => BY_CONTEXT[kind ?? "nada"].map((id) => FAMILIES[id]!);
/** Para el menú lateral: todo lo que hay, sin gestos ocultos. */
export const ALL_FAMILIES = ["transformar", "apariencia", "naturaleza", "construir", "personajes", "escena"].map((id) => FAMILIES[id]!);
export const CAMERA_TOOLS = [
  { id: "orbital", label: "Orbital", icon: Orbit }, { id: "perspectiva", label: "Perspectiva", icon: Camera },
  { id: "superior", label: "Desde arriba", icon: ArrowDownToDot }, { id: "libre", label: "Libre", icon: Plane },
] as const;
export const findTool = (id: ToolId | null) => (id ? Object.values(FAMILIES).flatMap((f) => f.tools).find((x) => x.id === id) ?? null : null);
