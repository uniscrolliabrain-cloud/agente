// MURO_TEMAS_V1 - cómo es una pieza del muro del espacio de juegos: un carrusel de consejos o una entrada corta.
/** A dónde lleva el botón. A Maya o a Gonzo se les lleva `pregunta`, ya escrita. */
export type Destino = "maya" | "gonzo" | "academia" | "cursos" | "ajedrez";
interface Comun {
  /** Único en todo el muro y para siempre: por él se sabrá qué se ha visto ya. */ id: string;
  /** Lo pequeñito de encima del título. */ tema: string;
  titulo: string; va: Destino; pregunta?: string;
  /** Hecha y guardada: todavía no sale en el muro. */ reserva?: true;
}
/** `foto` es «materia/nombre», en apps/web/src/juego/img/muro/. `x`, qué parte se ve (0 izquierda, 100 derecha); `arriba` pone el bocadillo encima. */
export interface ConsejoMuro { foto: string; quien: string; dice: string; x: number; arriba?: true }
export interface Consejos extends Comun { tipo: "consejos"; boton: string; consejos: readonly ConsejoMuro[] }
/** `prueba.buena` es el sitio de la respuesta buena en `opciones`, desde 0. */
export interface Prueba { pregunta: string; opciones: readonly string[]; buena: number; porque: string }
export interface Entrada extends Comun { tipo: "entrada"; /** La frase de la tarjeta, que da ganas de abrirla. */ gancho: string; foto: string; /** Texto de meme sobre la foto. Sin `arriba` si ahí taparía una cara. */ meme?: { arriba?: string; abajo: string }; parrafos: readonly string[]; prueba?: Prueba }
export type Pieza = Consejos | Entrada;
