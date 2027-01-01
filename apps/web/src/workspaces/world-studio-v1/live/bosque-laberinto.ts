// Traza el laberinto y sus cruces a partir de la semilla del mundo y la dirección del ramal.
import { txt } from "../../../i18n";
import { RAICES } from "./bosque";

const N = 7, PASO = 9;
const X = RAICES.x + 10, Z = RAICES.z - 27;
const ENTRADA = 3 * N, MEMORIA = N - 1, LAMPARAS = N * N - 1;
export const ANCHO_MURO = 0.8;
export type PuntoRamal = { x: number; z: number };
export type MarcaRamal = PuntoRamal & { id: "vuelta" | "memoria" | "lamparas" | "respiro"; nombre: string };
export type MuroRamal = PuntoRamal & { ancho: number; fondo: number };
export type PasoRamal = { a: number; b: number };
const AMBIENTES = [
  { nombre: txt("Musgo de reposo"), corteza: "#536e65", sombra: "#435d5e", hoja: "#8abc91", luz: "#b1e6c6", pausa: txt("En este rellano el musgo amortigua los pasos. Desde el centro se ven las dos luces sin oír el eco.") },
  { nombre: txt("Raíces quebradas"), corteza: "#68576d", sombra: "#454962", hoja: "#829eb0", luz: "#b9dbe5", pausa: txt("Un hilo de agua atraviesa el suelo. Míralo el tiempo suficiente y podrás oír el ruido de un camino distinto.") },
  { nombre: txt("Tierra de ocres"), corteza: "#85614f", sombra: "#65545d", hoja: "#b5a978", luz: "#ffd6a8", pausa: txt("La madera está tibia en el rellano. Alguien lo barrió antes de irse y dejó apoyada una escoba diminuta.") },
  { nombre: txt("Corteza de cristal"), corteza: "#5c6081", sombra: "#454769", hoja: "#a6afd5", luz: "#ded7ff", pausa: txt("Al otro lado de la pasarela, las vetas se encuentran. El cristal refleja una abertura que solo existe desde abajo.") },
] as const;

export type LaberintoRamal = {
  marcas: readonly MarcaRamal[];
  muros: readonly MuroRamal[];
  pasos: readonly PasoRamal[];
  atajos: readonly PasoRamal[];
  pasarela: PuntoRamal;
  ambiente: (typeof AMBIENTES)[number];
};

function azar(seed: number, direccion: bigint) {
  let s = seed >>> 0;
  for (const digito of direccion.toString(16)) s = Math.imul(s ^ digito.charCodeAt(0), 16777619) >>> 0;
  s ||= 1;
  return (maximo: number) => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return (s >>> 0) % maximo;
  };
}

function punto(id: number): PuntoRamal {
  return { x: X + (id % N) * PASO, z: Z + Math.floor(id / N) * PASO };
}

function vecinos(id: number): number[] {
  return [
    ...(id % N > 0 ? [id - 1] : []),
    ...(id % N < N - 1 ? [id + 1] : []),
    ...(id >= N ? [id - N] : []),
    ...(id < N * (N - 1) ? [id + N] : []),
  ];
}

const enlace = (a: number, b: number) => Math.min(a, b) * N * N + Math.max(a, b);

export function trazarRamal(seed: number, direccion: bigint): LaberintoRamal {
  const elegir = azar(seed, direccion);
  const vistos = new Set([ENTRADA]), abiertos = new Set<number>();
  const pila = [ENTRADA], pasos: PasoRamal[] = [], atajos: PasoRamal[] = [];
  while (pila.length) {
    const a = pila[pila.length - 1]!;
    const libres = vecinos(a).filter(b => !vistos.has(b));
    if (!libres.length) { pila.pop(); continue; }
    const b = libres[elegir(libres.length)]!;
    vistos.add(b);
    abiertos.add(enlace(a, b));
    pila.push(b);
    pasos.push({ a, b });
  }

  const cerrados: PasoRamal[] = [];
  for (let a = 0; a < N * N; a++) {
    for (const b of vecinos(a)) if (b > a && !abiertos.has(enlace(a, b))) cerrados.push({ a, b });
  }
  for (let i = 0; i < 3; i++) {
    const [paso] = cerrados.splice(elegir(cerrados.length), 1);
    if (!paso) break;
    atajos.push(paso);
  }

  const muros: MuroRamal[] = cerrados.map(({ a, b }) => {
    const p = punto(a), q = punto(b), vertical = p.z === q.z;
    return { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, ancho: vertical ? ANCHO_MURO : PASO, fondo: vertical ? PASO : ANCHO_MURO };
  });
  const largo = N * PASO, medio = largo / 2, cx = X + (N - 1) * PASO / 2, cz = Z + (N - 1) * PASO / 2;
  muros.push(
    { x: cx, z: cz - medio, ancho: largo + ANCHO_MURO, fondo: ANCHO_MURO },
    { x: cx, z: cz + medio, ancho: largo + ANCHO_MURO, fondo: ANCHO_MURO },
    { x: cx - medio, z: cz, ancho: ANCHO_MURO, fondo: largo },
    { x: cx + medio, z: cz, ancho: ANCHO_MURO, fondo: largo },
  );
  const pasarela = punto(N + 2 + elegir(N - 2) * N + elegir(N - 4));
  const profundidad = direccion.toString(2).length - 1;
  return {
    marcas: [
      { ...punto(ENTRADA), id: "vuelta", nombre: txt("La raíz de vuelta") },
      { ...punto(MEMORIA), id: "memoria", nombre: txt("El cruce de la memoria") },
      { ...punto(LAMPARAS), id: "lamparas", nombre: txt("El cruce de las lámparas") },
      { ...pasarela, id: "respiro", nombre: txt("El rellano de las raíces") },
    ],
    muros, pasos, atajos,
    pasarela,
    ambiente: AMBIENTES[profundidad % AMBIENTES.length]!,
  };
}

export function marcaCercana(marcas: readonly MarcaRamal[], x: number, z: number): MarcaRamal | undefined {
  return marcas.find(marca => Math.hypot(marca.x - x, marca.z - z) < 3.2);
}
