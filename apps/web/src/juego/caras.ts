// CARA_VIVA_V1 - los retratos que hablan en el espacio de juegos y dónde tienen la boca y los ojos.
import type { Rasgos } from "../lib/cara-viva";
import gonzo from "./img/gonzo.webp";
import maya from "./img/maya.webp";

/** Para cambiar un retrato: otra foto cuadrada, de frente, y sus medidas de 0 a 1 desde arriba a la izquierda. */
export const RETRATOS: Readonly<Record<string, { foto: string; rasgos: Rasgos }>> = {
  maya: { foto: maya, rasgos: {boca: [[0.5129, 0.6], [0.5771, 0.6086], [0.6314, 0.6329]], abierta: 0.6443, barbilla: 0.7464, abre: 1.0, vaiven: 0.8, ojos: [[0.4321, 0.4, 0.5536, 0.4657], [0.6486, 0.4486, 0.7643, 0.5107]], piel: [[0.5286, 0.3943], [0.5286, 0.3943]]} },
  gonzo: { foto: gonzo, rasgos: {boca: [[0.25, 0.7697], [0.3447, 0.7724], [0.4816, 0.7039]], barbilla: 0.825, abre: 0.05, vaiven: 0.8, ojos: [[0.2184, 0.5066, 0.2895, 0.5855], [0.4211, 0.4987, 0.5368, 0.5855]], piel: [[0.3684, 0.5197], [0.3684, 0.5197]]} },
};
