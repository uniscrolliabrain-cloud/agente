// CAMPUS_V1 - qué animales hay, cómo se llaman y por dónde se mueven. Solo datos.
export type Especie = "vaca" | "oveja" | "cabra" | "caballo" | "conejo" | "gallina" | "pato";
/** Un corral o un prado: por dónde se mueven y dónde duermen. `mente` es el hueco para que hablen algún día; ahora, vacío y apagado. */
export interface Rebano { id: string; especie: Especie; colores: readonly (readonly [string, string])[]; n: number; x0: number; z0: number; x1: number; z1: number; cama: readonly [number, number, number, number]; nombres: readonly string[]; agua?: boolean; rueda?: boolean }
export const REBANOS: readonly Rebano[] = [
  { id: "ovejas", especie: "oveja", n: 7, colores: [["#f4ecdf", "#3b3236"], ["#f7f1e6", "#d9bfa3"], ["#7a6658", "#3b3236"]], x0: -62, z0: 244, x1: -40, z1: 256, cama: [-54, 258.8, -48, 262.4], nombres: ["Nube", "Lana", "Copo", "Mota", "Nata", "Algodón", "Brisa"] },
  { id: "cabras", especie: "cabra", n: 5, colores: [["#c89a6a", "#5a3f2e"], ["#efe6d8", "#8a7a6a"], ["#6d5444", "#2f2523"]], x0: -32, z0: 244, x1: -10, z1: 256, cama: [-24, 258.8, -18, 262.4], nombres: ["Trisca", "Canela", "Risco", "Luna", "Salto"] },
  { id: "vacas", especie: "vaca", n: 6, colores: [["#f6f0e8", "#3a2f31"], ["#f6f0e8", "#a35f38"], ["#b9784c", "#f3e4d2"]], x0: -60, z0: 273, x1: 15, z1: 291, cama: [-40, 276, 5, 288], nombres: ["Clavel", "Estrella", "Paloma", "Rubia", "Mora", "Perla"] },
  { id: "gallinas", especie: "gallina", n: 9, colores: [["#f8f3ea", "#e6dccb"], ["#b5652f", "#7a3a1c"], ["#d9a04a", "#8a5a24"], ["#4a4248", "#2b252a"]], x0: 20, z0: 202, x1: 30.5, z1: 220, cama: [31, 209, 40, 212], nombres: ["Pinta", "Canela", "Maíz", "Pluma", "Rubí", "Duna", "Tiza", "Miel", "Cuca"] },
  { id: "conejos", especie: "conejo", n: 7, colores: [["#f4efe8", "#fff"], ["#b48a64", "#fff"], ["#8a8088", "#fff"], ["#4f4448", "#fff"]], x0: -58.6, z0: 200.8, x1: -49.6, z1: 212.4, cama: [-59.4, 201, -58, 212], nombres: ["Trébol", "Bolita", "Nuez", "Pompón", "Chispa", "Coco", "Zanco"] },
  { id: "caballos", especie: "caballo", n: 4, colores: [["#8a4a26", "#2c1a14"], ["#efe8de", "#d8cbbb"], ["#d3a159", "#f6ead0"], ["#3a2a28", "#171113"]], x0: -137, z0: 243, x1: -95, z1: 291, cama: [-134, 246, -100, 262], nombres: ["Bronce", "Alba", "Trigo", "Noche"] },
  { id: "picadero", especie: "caballo", n: 2, colores: [["#a35f34", "#f0dcc0"], ["#cfc8c4", "#6f6a70"]], x0: -231, z0: 241, x1: -155, z1: 289, cama: [-228, 243, -218, 247], nombres: ["Rayo", "Bruma"], rueda: true },
  { id: "patos", especie: "pato", n: 6, colores: [["#fbf8f1", "#efe9dc"], ["#a08a70", "#2f7f56"], ["#c9b08a", "#8a6a48"]], x0: 25.4, z0: 263.4, x1: 38.6, z1: 284.6, cama: [26, 264, 31, 270], nombres: ["Remo", "Charco", "Boya", "Gota", "Ola", "Junco"], agua: true },
];
