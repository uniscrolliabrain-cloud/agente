// CAMPUS_V1 - las criaturas que se montan: quién es cada una, dónde vive y cómo se mueve. Solo datos.
import { txt } from "../../../../i18n";
export type Medio = "tierra" | "aire" | "agua";
export type Forma = "dragon" | "aguila" | "guacamayo" | "pteranodon" | "tiranosaurio" | "triceratops" | "braquiosaurio" | "elefante" | "leon" | "corcel" | "ballena" | "tiburon" | "koi" | "manta";
/** Cómo se mueve cada forma, en metros y segundos. `vado`: hasta dónde le cubre el agua. */
export interface Porte { medio: Medio; vel: number; giro: number; radio: number; asiento: readonly [number, number, number]; camara: number; vado: number; gesto: string; paso: number }
export const PORTES: Record<Forma, Porte> = {
  dragon: { medio: "aire", vel: 23, giro: 95, radio: 2, asiento: [0, 3.28, 0.75], camara: 17, vado: 0, gesto: "Echar fuego", paso: 4.2 },
  aguila: { medio: "aire", vel: 25, giro: 120, radio: 1.4, asiento: [0, 2.72, 0.1], camara: 14, vado: 0, gesto: "Llamar al viento", paso: 3 },
  guacamayo: { medio: "aire", vel: 19, giro: 135, radio: 1.3, asiento: [0, 2.72, 0.1], camara: 14, vado: 0, gesto: "Llamar al viento", paso: 3 },
  pteranodon: { medio: "aire", vel: 21, giro: 105, radio: 1.4, asiento: [0, 2.12, 0], camara: 15, vado: 0, gesto: "Llamar al viento", paso: 3 },
  tiranosaurio: { medio: "tierra", vel: 13, giro: 85, radio: 2.1, asiento: [0, 5.08, 0.7], camara: 17, vado: 1.6, gesto: "Rugir", paso: 5 },
  triceratops: { medio: "tierra", vel: 10.5, giro: 80, radio: 2, asiento: [0, 3.12, -0.1], camara: 14, vado: 1, gesto: "Rugir", paso: 3.4 },
  braquiosaurio: { medio: "tierra", vel: 7.5, giro: 50, radio: 2.8, asiento: [0, 6.7, 0.5], camara: 23, vado: 2.6, gesto: "Saludar con el cuello", paso: 5.5 },
  elefante: { medio: "tierra", vel: 9, giro: 80, radio: 1.8, asiento: [0, 4.02, 0.3], camara: 14, vado: 1.4, gesto: "Echar agua", paso: 3.2 },
  leon: { medio: "tierra", vel: 14, giro: 150, radio: 1.1, asiento: [0, 2.3, -0.1], camara: 11, vado: 0.6, gesto: "Rugir", paso: 3.4 },
  corcel: { medio: "tierra", vel: 13, giro: 145, radio: 0.9, asiento: [0, 1.74, -0.05], camara: 10.5, vado: 0.7, gesto: "Relinchar", paso: 3.2 },
  ballena: { medio: "agua", vel: 11, giro: 48, radio: 3, asiento: [0, 1.72, 1.4], camara: 21, vado: 5, gesto: "Echar un chorro", paso: 1 },
  tiburon: { medio: "agua", vel: 16, giro: 90, radio: 1.5, asiento: [0, 1.02, 0.5], camara: 14, vado: 3, gesto: "Enseñar los dientes", paso: 1 },
  koi: { medio: "agua", vel: 12, giro: 110, radio: 1.4, asiento: [0, 1.1, 0.2], camara: 13, vado: 3, gesto: "Echar un chorro", paso: 1 },
  manta: { medio: "agua", vel: 13, giro: 85, radio: 2.2, asiento: [0, 0.5, 0], camara: 15, vado: 3, gesto: "Echar un chorro", paso: 1 },
};
/** `casa`: centro y medio lado de su terreno, en coordenadas del campus. Los del agua buscan sitio hondo solos. `ronda`: vuela casi siempre. */
export interface Dato { id: string; nombre: string; forma: Forma; clase: string; color: string; color2: string; talla?: number; casa: readonly [number, number, number, number]; ronda?: { r: number; alto: number; x: number; z: number } }
const D: Dato["casa"] = [-272, -188, 44, 26], S: Dato["casa"] = [-294, 240, 26, 44], N: Dato["casa"] = [250, -206, 24, 16], A: Dato["casa"] = [236, 244, 30, 40], L: Dato["casa"] = [0, 0, 60, 60];
export const CRIATURAS: readonly Dato[] = [
  { id: "brasa", nombre: "Brasa", forma: "dragon", clase: txt("Dragón"), color: "#8a3fd8", color2: "#f0b83c", casa: N, ronda: { r: 175, alto: 62, x: -40, z: 0 } },
  { id: "jade", nombre: "Jade", forma: "dragon", clase: txt("Dragón"), color: "#1f9d78", color2: "#e8dc7a", casa: N },
  { id: "ceniza", nombre: "Ceniza", forma: "dragon", clase: txt("Dragón"), color: "#c8402f", color2: "#f3a24a", talla: 0.8, casa: N },
  { id: "cierzo", nombre: "Cierzo", forma: "aguila", clase: txt("Águila gigante"), color: "#6b4428", color2: "#fbf3e4", casa: A },
  { id: "carnaval", nombre: "Carnaval", forma: "guacamayo", clase: txt("Guacamayo gigante"), color: "#e23b32", color2: "#ffd23f", casa: A },
  { id: "brisa", nombre: "Brisa", forma: "pteranodon", clase: txt("Pteranodon"), color: "#d9793a", color2: "#f7dcae", casa: A, ronda: { r: 120, alto: 40, x: 130, z: 60 } },
  { id: "trueno", nombre: "Trueno", forma: "tiranosaurio", clase: txt("Tiranosaurio"), color: "#5d8a3a", color2: "#e6d79a", casa: D },
  { id: "tambor", nombre: "Tambor", forma: "triceratops", clase: txt("Triceratops"), color: "#c07a3e", color2: "#f0d9b0", casa: D },
  { id: "campanario", nombre: "Campanario", forma: "braquiosaurio", clase: txt("Braquiosaurio"), color: "#4f86a8", color2: "#cfe3e6", casa: D },
  { id: "nube", nombre: "Nube", forma: "elefante", clase: txt("Elefante"), color: "#9a96a6", color2: "#e3b7b4", casa: S },
  { id: "melena", nombre: "Melena", forma: "leon", clase: txt("León gigante"), color: "#dda04a", color2: "#8a4a1e", casa: S },
  { id: "centella", nombre: "Centella", forma: "corcel", clase: txt("Caballo"), color: "#efe8de", color2: "#c9a13a", casa: [-118, 180, 26, 3] },
  { id: "tizon", nombre: "Tizón", forma: "corcel", clase: txt("Caballo"), color: "#4a2c22", color2: "#17110f", casa: [-190, 180, 26, 3] },
  { id: "marea", nombre: "Marea", forma: "ballena", clase: txt("Ballena"), color: "#2f6fa8", color2: "#dfeef5", casa: L },
  { id: "filo", nombre: "Filo", forma: "tiburon", clase: txt("Tiburón"), color: "#6f8796", color2: "#f3f6f7", casa: L },
  { id: "farolillo", nombre: "Farolillo", forma: "koi", clase: txt("Koi gigante"), color: "#fb7a2a", color2: "#fff4e6", casa: L },
  { id: "luna-de-agua", nombre: "Luna de Agua", forma: "koi", clase: txt("Koi gigante"), color: "#f7f1ea", color2: "#8a5be0", talla: 0.85, casa: L },
  { id: "sombra", nombre: "Sombra", forma: "manta", clase: txt("Manta raya"), color: "#33407a", color2: "#f0f4fb", casa: L },
];
