// El misterio del álamo usa las reglas y el guardado de las misiones del gran mundo.
import { txt } from "../../../i18n";
import type { WorldQuest } from "../../../../../../packages/domain/src/world-doc";

export const CARTA_DEL_ALAMO: WorldQuest = {
  id: "bosque-carta-regreso",
  title: txt("La carta que aprendió a volver"),
  kind: "mision",
  intro: txt("En el buzón del álamo hay una carta sin dirección. Lena cree que una bandada la trajo del otro lado."),
  steps: [
    { id: "buzon", kind: "hablar", target: "Lena", text: txt("Habla con Lena en el álamo de las cartas") },
    { id: "orilla", kind: "hablar", target: txt("Miga"), text: txt("Pide ayuda a Miga en el estanque de los nombres") },
    { id: "piloto", kind: "hablar", target: "Oriel", text: txt("Busca a Oriel en el mirador del río que subió") },
    { id: "hebra", kind: "pregunta", answer: txt("ámbar"), prompt: txt("¿De qué color brilla la bandada cuando pasa sobre el mirador?"), text: txt("Observa la migración e identifica el color de las alas") },
    { id: "regreso", kind: "hablar", target: "Albo", text: txt("Devuelve la carta a Albo, en el álamo") },
  ],
  reward: txt("El estanque guarda el otoño en recuerdo de la primera carta."),
};

export const PISTAS_CARTA: Readonly<Record<string, { vecino: string; frase: string }>> = {
  buzon: { vecino: "Lena", frase: txt("Fíjate en ese hilo atado al sobre. Miga distingue los hilos que trae el lago de los que vienen del cielo. Pregúntale en el estanque.") },
  orilla: { vecino: txt("Miga"), frase: txt("El agua deja manchas redondas. Esta tiene dos trazos, como alas. Si la marea ha cambiado, la bandada pasará sobre el mirador.") },
  piloto: { vecino: "Oriel", frase: txt("Mira hacia arriba cuando crucen. Todas llevan el mismo resplandor en las alas. Dime cuál ves y sabré en qué estación llegó esta carta.") },
  regreso: { vecino: "Albo", frase: txt("Era para mí. La escribí antes de echar raíces, por si un día se me olvidaba por qué me quedé. Gracias por devolvérmela.") },
};

export const COLORES_CARTA = [txt("Ámbar"), txt("Verde"), txt("Violeta")] as const;
