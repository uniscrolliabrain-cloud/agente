// CARA_VIVA_V1 - los retratos que hablan en el espacio de juegos y dónde tienen la boca y los ojos.
import type { Rasgos } from "../lib/cara-viva";
import gonzo from "./img/gonzo.webp";
import maya from "./img/maya.webp";

/** Para cambiar un retrato: otra foto cuadrada, de frente, y sus medidas de 0 a 1 desde arriba a la izquierda. */
export const RETRATOS: Readonly<Record<string, { foto: string; rasgos: Rasgos }>> = {
  maya: { foto: maya, rasgos: {boca: [[0.515, 0.615], [0.5975, 0.64], [0.681, 0.6125]], barbilla: 0.735, abre: 0.045, vaiven: 0.5, ojos: [[0.425, 0.419, 0.546, 0.506], [0.656, 0.419, 0.746, 0.5]], piel: [[0.5, 0.53], [0.66, 0.53]]} },
  gonzo: { foto: gonzo, rasgos: {boca: [[0.39, 0.675], [0.569, 0.715], [0.706, 0.675]], abierta: 0.82, barbilla: 0.88, abre: 0.95, vaiven: 0.5, ojos: [[0.335, 0.465, 0.478, 0.612], [0.63, 0.46, 0.75, 0.602]], piel: [[0.49, 0.46], [0.6, 0.46]]} },
};
