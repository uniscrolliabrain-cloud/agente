// WORLD_STUDIO_V1 - ajustes y personaje de partida. Sin imágenes: también lo usan las pruebas.
import type { CharacterDraft, SceneSettings } from "./contracts";

export const SETTINGS: SceneSettings = { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false };
export const LEO: CharacterDraft = {
  id: "leo", name: "Leo", role: "Jugador", skin: "#f3c6a0", hair: "Despeinado", hairColor: "#6b3a1f",
  top: "Sudadera", topColor: "#7a3fd0", bottomColor: "#2b2734", shoeColor: "#c65bd1", accessory: "Nada", face: "Alegre", animation: "Quieto",
  brain: { kind: "jugador", routine: "Pasea por la plaza", personality: "", story: "", goals: "", prompt: "", knowledge: "", memory: true, model: "Por decidir" },
};
