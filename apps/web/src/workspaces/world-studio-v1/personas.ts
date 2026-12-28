// Los cuerpos hechos aparte que puede llevar un personaje en vez del muñeco: nombre, foto y archivo. FIGURA_V1.
import traje from "./assets/persona-traje.webp";
export interface FiguraHecha { id: string; nombre: string; foto: string; /** Lo que mide en el mundo, en metros. */ alto: number }
export const FIGURAS: readonly FiguraHecha[] = [{ id: "traje", nombre: "Barba y traje", foto: traje, alto: 1.9 }];
export const figuraDe = (id: string | undefined): FiguraHecha | undefined => FIGURAS.find((f) => f.id === id);
