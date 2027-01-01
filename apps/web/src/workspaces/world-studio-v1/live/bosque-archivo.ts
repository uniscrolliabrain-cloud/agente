// Reúne las tallas físicas, los glifos y la misión del archivo dentro del álamo.
import { txt } from "../../../i18n";
import type { WorldQuest } from "../../../../../../packages/domain/src/world-doc";
import type { ExcursionBosque } from "./bosque-excursiones";

export const GLIFOS_ARCHIVO = [
  { id: "hoja", muestra: "◇", nombre: txt("Hoja") },
  { id: "anillo", muestra: "○", nombre: txt("Anillo") },
  { id: "raiz", muestra: "⋔", nombre: txt("Raíz") },
] as const;
export type GlifoArchivo = (typeof GLIFOS_ARCHIVO)[number]["id"];

export const TALLAS_ARCHIVO = [
  { id: "raiz", nombre: txt("Talla de la raíz"), relacion: ["raiz", "hoja"], grabado: txt("La raíz está a la izquierda de la hoja. Entre ambas hay una hendidura que va hacia la derecha.") },
  { id: "hoja", nombre: txt("Talla de la hoja"), relacion: ["hoja", "anillo"], grabado: txt("La hoja conduce al anillo. La misma hendidura continúa hacia la derecha.") },
  { id: "anillo", nombre: txt("Sello del anillo"), relacion: ["anillo"], grabado: txt("El anillo tiene la misma muesca que el cierre. Aquí termina el recorrido de la hendidura.") },
] as const satisfies readonly { id: GlifoArchivo; nombre: string; relacion: readonly GlifoArchivo[]; grabado: string }[];

export const EXCURSION_ARCHIVO: ExcursionBosque = {
  id: "archivo", desde: "alamo", nombre: txt("Archivo de lo olvidado"),
  entrada: txt("Abrir el último anillo"), llegas: txt("Las paredes del archivo son los años que el álamo ya no cuenta."),
  paradas: [
    { x: 697, z: 207, nombre: txt("El estante de las raíces"), hallazgo: txt("Hay dos relieves tallados a la altura de la mano. Una lámpara ilumina el surco que los une.") },
    { x: 712, z: 207, nombre: txt("El estante de las hojas"), hallazgo: txt("Un herbario ocupa toda la tablilla. Una nervadura baja hasta dos figuras de madera.") },
    { x: 728, z: 207, nombre: txt("El cierre de los anillos"), hallazgo: txt("El cierre tiene tres huecos y una muesca. Sobre él queda la última marca del tallador.") },
  ],
};

export const MISION_ARCHIVO: WorldQuest = {
  id: "bosque-archivo-tallas",
  title: txt("Lo que el árbol se reservó"),
  kind: "mision",
  intro: txt("En el interior del álamo hay tres tallas. Sigue su surco para reconstruir el orden de los glifos."),
  steps: [
    ...TALLAS_ARCHIVO.map(talla => ({ id: talla.id, kind: "objeto" as const, target: `archivo-${talla.id}`, text: txt("Lee el grabado de «{nombre}»", { nombre: talla.nombre }) })),
    { id: "orden", kind: "codigo", answer: "raiz hoja anillo", text: txt("Coloca los tres glifos en el cierre de los anillos") },
  ],
  reward: txt("El archivo se abre y devuelve una memoria del bosque."),
};
