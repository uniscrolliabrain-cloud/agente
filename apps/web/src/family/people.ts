import type { Speaker } from "./source";
import gonzo from "../workspaces/world-studio-v1/assets/personaje.webp";
import plaza from "../workspaces/world-studio-v1/assets/plaza-del-lago.webp";
export const WORLD = plaza;
export const FACES: Record<Speaker, { name: string; face: string; back: string; what: string }> = {
  laia: { name: "LAIA", face: `${import.meta.env.BASE_URL}equipo/laia.webp`, back: `${import.meta.env.BASE_URL}equipo/laia.webp`, what: "Cole e idiomas" },
  gonzo: { name: "Gonzo", face: gonzo, back: plaza, what: "Crear videojuegos" },
};
export const COLORS = [["violeta", "#7c3aed"], ["azul", "#2563eb"], ["verde", "#0f8a5f"], ["naranja", "#c2500a"], ["rosa", "#c8327e"]] as const;
