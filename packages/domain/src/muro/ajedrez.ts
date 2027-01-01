// MURO_TEMAS_V1 - ajedrez en el muro: consejos cortos para no regalar piezas. El botón abre la ventanita de ajedrez.
import type { Pieza } from "./tipos.ts";

export const AJEDREZ: readonly Pieza[] = [
  { tipo: "consejos", id: "ajedrez-no-regales", tema: "AJEDREZ", titulo: "Deja de regalar piezas", boton: "Jugar una partida", va: "ajedrez", consejos: [
    { foto: "ajedrez/picados", quien: "Maya", x: 50, dice: "Cantar victoria en la jugada 5 sale caro. Antes de mover, mira qué te pueden comer." },
    { foto: "ajedrez/jaque", quien: "Gonzo", x: 50, dice: "¿Jaque? Tres salidas: mover el rey, taparlo o comerte a quien lo ataca. Si no hay ninguna, es mate." },
    { foto: "ajedrez/jinete", quien: "Maya", x: 50, dice: "El caballo es el único que salta por encima de otras piezas. Por eso nadie lo ve venir." },
    { foto: "ajedrez/dibujo", quien: "Gonzo", x: 50, dice: "Saca caballos y alfiles antes que la reina. Si sale sola y pronto, se pasa la partida huyendo." },
  ] },
];
