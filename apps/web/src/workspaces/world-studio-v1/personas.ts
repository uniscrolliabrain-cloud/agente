// Los cuerpos hechos aparte que puede llevar un personaje en vez del muñeco: nombre, foto y archivo. FIGURA_V1.
import laia from "./assets/persona-laia.webp";
import robot from "./assets/persona-robot.webp";
import sol from "./assets/persona-sol.webp";
import sol1 from "./assets/persona-sol-1.webp";
import traje from "./assets/persona-traje.webp";
export interface FiguraHecha { id: string; nombre: string; foto: string; /** Lo que mide en el mundo, en metros. */ alto: number }
export const FIGURAS: readonly FiguraHecha[] = [
  { id: "traje", nombre: "Barba y traje", foto: traje, alto: 1.9 },
  { id: "sol", nombre: "Sol", foto: sol, alto: 1.5 },
  // La versión de antes, por si se quiere volver a ella.
  { id: "sol-1", nombre: "Sol (versión 1)", foto: sol1, alto: 1.5 },
  { id: "laia", nombre: "Laia", foto: laia, alto: 1.75 },
  { id: "robot", nombre: "Robot", foto: robot, alto: 1.7 },
];
export const figuraDe = (id: string | undefined): FiguraHecha | undefined => FIGURAS.find((f) => f.id === id);
