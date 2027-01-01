// WORLD_STUDIO_V1 - familias de herramientas y qué familias tocan según lo seleccionado.
import { txt } from "../../i18n";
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
  transformar: { id: "transformar", label: txt("Transformar"), tools: [
    t("mover", txt("Mover"), txt("Lleva la pieza a otro sitio"), Move, mode),
    t("rotar", txt("Rotar"), txt("Gírala sobre su eje"), RotateCw, mode),
    t("escalar", txt("Escalar"), txt("Hazla más grande o más pequeña"), Scaling, mode),
    t("duplicar", txt("Duplicar"), txt("Crea una copia igual"), Copy, { do: "duplicate" }),
  ] },
  apariencia: { id: "apariencia", label: txt("Apariencia"), tools: [
    t("pintar", txt("Pintar"), txt("Cambia el color"), PaintBucket, { do: "look", tab: "color" }),
    t("material", txt("Material"), txt("Madera, piedra, metal…"), Layers, { do: "look", tab: "material" }),
    t("textura", txt("Textura"), txt("Dibujo de la superficie"), Grid2x2, { do: "look", tab: "textura" }),
    t("iluminacion", txt("Iluminación"), txt("Cuánta luz recibe"), SunMedium, { do: "scene" }),
  ] },
  naturaleza: { id: "naturaleza", label: txt("Naturaleza"), tools: [
    t("plantar", txt("Plantar"), txt("Árboles, flores y arbustos"), TreePine, { do: "library", category: "Naturaleza" }),
    t("terreno", txt("Terreno"), txt("Sube y baja el suelo"), Mountain, mode),
    t("agua", txt("Agua"), txt("Lagos y ríos"), Waves, mode),
    t("caminos", txt("Caminos"), txt("Traza un camino con el dedo"), Route, mode),
  ] },
  construir: { id: "construir", label: txt("Construir"), tools: [
    t("edificios", txt("Edificios"), txt("Casas y locales"), House, { do: "library", category: "Edificios" }),
    t("interiores", txt("Interiores"), txt("Habitaciones y paredes"), Box, { do: "library", category: "Interiores" }),
    t("mobiliario", txt("Mobiliario"), txt("Mesas, bancos y sillas"), Armchair, { do: "library", category: "Objetos" }),
    t("infraestructura", txt("Infraestructura"), txt("Farolas, puentes y vías"), Lamp, { do: "library", category: "Objetos" }),
  ] },
  personajes: { id: "personajes", label: txt("Personajes"), tools: [
    t("crear-personaje", txt("Crear personaje"), txt("Empieza uno nuevo"), UserPlus, { do: "character", section: txt("Cuerpo") }),
    t("personalizar", txt("Personalizar"), txt("Ropa, pelo y colores"), Shirt, { do: "character", section: txt("Ropa") }),
    t("animar", txt("Animar"), txt("Cómo se mueve"), PersonStanding, { do: "character", section: txt("Gestos") }),
    t("cerebro", txt("Configurar cerebro"), txt("Cómo piensa y actúa"), Brain, { do: "character", section: txt("Cerebro") }),
  ] },
  escena: { id: "escena", label: txt("Escena"), tools: [
    t("hora", txt("Hora"), txt("Amanecer, tarde o noche"), Clock3, { do: "scene" }),
    t("clima", txt("Clima"), txt("Sol, lluvia o nieve"), CloudSun, { do: "scene" }),
    t("visualizacion", txt("Visualización"), txt("Qué se ve al editar"), Eye, { do: "scene" }),
  ] },
  persona: { id: "persona", label: txt("Aspecto"), tools: [
    t("ropa", txt("Ropa"), txt("Camiseta, pantalón y zapatos"), Shirt, { do: "character", section: txt("Ropa") }),
    t("skin", txt("Skin"), txt("Cuerpo y tono"), PersonStanding, { do: "character", section: txt("Cuerpo") }),
    t("expresion", txt("Expresión"), txt("La cara que pone"), Laugh, { do: "character", section: txt("Cara") }),
    t("accesorios", txt("Accesorios"), txt("Gorra, gafas, mochila"), VenetianMask, { do: "character", section: txt("Extras") }),
  ] },
  mente: { id: "mente", label: txt("Mente"), tools: [
    t("cerebro-personaje", txt("Cerebro"), txt("Cómo piensa y actúa"), Brain, { do: "character", section: txt("Cerebro") }),
    t("animaciones", txt("Animaciones"), txt("Cómo se mueve"), Zap, { do: "character", section: txt("Gestos") }),
  ] },
  suelo: { id: "suelo", label: txt("Suelo"), tools: [
    t("relieve", txt("Relieve"), txt("Sube y baja el suelo"), Mountain, mode),
    t("vegetacion", txt("Vegetación"), txt("Hierba, flores y árboles"), Flower2, { do: "library", category: "Naturaleza" }),
    t("agua-suelo", txt("Agua"), txt("Lagos y ríos"), Waves, mode),
    t("caminos-suelo", txt("Caminos"), txt("Traza un camino con el dedo"), Route, mode),
    t("material-suelo", txt("Material del suelo"), txt("Césped, piedra o arena"), Brush, { do: "look", tab: "material" }),
  ] },
  vehiculo: { id: "vehiculo", label: txt("Vehículo"), tools: [
    t("color-vehiculo", txt("Color"), txt("Pinta la carrocería"), PaintBucket, { do: "look", tab: "color" }),
    t("modelo", txt("Modelo"), txt("Cámbialo por otro"), Car, { do: "library", category: "Vehículos" }),
    t("fisica", txt("Física"), txt("Velocidad y peso"), Gauge, mode),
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
  { id: "orbital", label: txt("Orbital"), icon: Orbit }, { id: "perspectiva", label: txt("Perspectiva"), icon: Camera },
  { id: "superior", label: txt("Desde arriba"), icon: ArrowDownToDot }, { id: "libre", label: txt("Libre"), icon: Plane },
] as const;
export const findTool = (id: ToolId | null) => (id ? Object.values(FAMILIES).flatMap((f) => f.tools).find((x) => x.id === id) ?? null : null);
