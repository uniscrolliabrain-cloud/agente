// Define los tres recorridos cortos de la isla y los suelos del paso entre las copas suspendidas.
import { txt } from "../../../i18n";
import type { Suelo } from "./campus/solidos";

export type ParadaExcursion = { x: number; z: number; nombre: string; hallazgo: string; despuesDeCarta?: string };
export type ExcursionBosque = {
  id: "tronco" | "copas" | "hoja" | "archivo";
  desde: "alamo" | "mirador" | "vivero";
  nombre: string;
  entrada: string;
  llegas: string;
  paradas: readonly [ParadaExcursion, ParadaExcursion, ParadaExcursion];
};

export const EXCURSIONES_BOSQUE: readonly ExcursionBosque[] = [
  {
    id: "tronco", desde: "alamo", nombre: txt("El otro lado de la corteza"),
    entrada: txt("Entrar en el álamo"), llegas: txt("La corteza se abre y ves árboles por dentro."),
    paradas: [
      { x: 658, z: 148, nombre: txt("El túnel de los anillos"), hallazgo: txt("Cada arco tiene un grosor distinto. En este hubo siete años sin lluvia, pero el árbol siguió creciendo hacia dentro.") },
      { x: 675, z: 148, nombre: txt("El claro del revés"), hallazgo: txt("El bosque del interior recibe su luz de las hojas que cayeron fuera. Hay helechos nuevos sobre hojas de hace cien años.") },
      { x: 689, z: 153, nombre: txt("La semilla de la carta"), hallazgo: txt("Reconoces una carta del buzón de Albo. Aquí tiene raíces. Alguien la plantó por el lado de la despedida."), despuesDeCarta: txt("En el primer brote hay una hoja del color de la bandada. Albo ha dejado una copia aquí para quien llegue cuando él ya esté dormido.") },
    ],
  },
  {
    id: "copas", desde: "mirador", nombre: txt("Las islas de las gotas"),
    entrada: txt("Subir con la corriente"), llegas: txt("La corriente te deja en una isla suspendida entre las copas."),
    paradas: [
      { x: 683, z: 8, nombre: txt("El embarcadero del aire"), hallazgo: txt("Aquí se atan barcas sin casco. Las cuerdas desaparecen hacia arriba, donde sopla la otra orilla.") },
      { x: 703, z: 2, nombre: txt("El jardín suspendido"), hallazgo: txt("Las raíces cuelgan buscando el suelo. Una jardinera ha puesto debajo cubos para recoger lo único que cae: semillas.") },
      { x: 724, z: 12, nombre: txt("La piedra que no cae"), hallazgo: txt("En la última piedra hay una muesca de alguien que dudó y pasó. Desde aquí la isla se ve como un lago entre copas.") },
    ],
  },
  {
    id: "hoja", desde: "vivero", nombre: txt("Debajo de una hoja"),
    entrada: txt("Bajar a la escala de Pizca"), llegas: txt("Una sola hoja cubre todo el camino como un toldo."),
    paradas: [
      { x: 505, z: -102, nombre: txt("La nervadura principal"), hallazgo: txt("Lo que desde arriba era una raya aquí es un camino ancho. Hay señales de tráfico para hormigas.") },
      { x: 518, z: -113, nombre: txt("La plaza de la gota"), hallazgo: txt("Las casas dan la espalda al viento y la cara a una gota que todos llaman lago.") },
      { x: 534, z: -111, nombre: txt("Correos del rocío"), hallazgo: txt("Una carta lleva tu nombre escrito con polen. La entrega tarda una mañana si nadie estornuda.") },
    ],
  },
] as const;

export const RADIO_PARADA = 4;
export const paradaCercana = (excursion: ExcursionBosque, x: number, z: number) =>
  excursion.paradas.find(p => Math.hypot(p.x - x, p.z - z) < RADIO_PARADA);

/** Los claros y el margen inmediato de los recorridos; una salida por el mapa los descarga. */
export function dentroExcursion(excursion: ExcursionBosque, x: number, z: number) {
  const xs = excursion.paradas.map(p => p.x), zs = excursion.paradas.map(p => p.z), m = 18;
  return x >= Math.min(...xs) - m && x <= Math.max(...xs) + m && z >= Math.min(...zs) - m && z <= Math.max(...zs) + m;
}

export function suelosDeLasCopas(excursion: ExcursionBosque, altura: number): Suelo[] {
  if (excursion.id !== "copas") return [];
  const { paradas } = excursion;
  const suelos = paradas.map(({ x, z }) => ({ x, z, hw: 4.7, hd: 4.7, cos: 1, sin: 0, y0: altura, y1: altura }));
  for (let i = 1; i < paradas.length; i++) {
    const a = paradas[i - 1]!, b = paradas[i]!, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    suelos.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hw: 1.5, hd: d / 2, cos: dz / d, sin: dx / d, y0: altura, y1: altura });
  }
  return suelos;
}
