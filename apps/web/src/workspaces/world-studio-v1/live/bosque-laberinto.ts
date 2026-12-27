// Traza el laberinto y sus cruces a partir de la semilla del mundo y la dirección del ramal.
import { RAICES } from "./bosque";

const N = 7, PASO = 9;
const X = RAICES.x + 10, Z = RAICES.z - 27;
const ENTRADA = 3 * N, MEMORIA = N - 1, LAMPARAS = N * N - 1;
export const ANCHO_MURO = 0.8;
export type PuntoRamal = { x: number; z: number };
export type MarcaRamal = PuntoRamal & { id: "vuelta" | "memoria" | "lamparas"; nombre: string };
export type MuroRamal = PuntoRamal & { ancho: number; fondo: number };
export type PasoRamal = { a: number; b: number };
export type LaberintoRamal = {
  marcas: readonly MarcaRamal[];
  muros: readonly MuroRamal[];
  pasos: readonly PasoRamal[];
  atajos: readonly PasoRamal[];
  pasarela: PuntoRamal;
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
  return {
    marcas: [
      { ...punto(ENTRADA), id: "vuelta", nombre: "La raíz de vuelta" },
      { ...punto(MEMORIA), id: "memoria", nombre: "El cruce de la memoria" },
      { ...punto(LAMPARAS), id: "lamparas", nombre: "El cruce de las lámparas" },
    ],
    muros, pasos, atajos,
    pasarela: punto(N + 2 + elegir(N - 2) * N + elegir(N - 4)),
  };
}

export function marcaCercana(marcas: readonly MarcaRamal[], x: number, z: number): MarcaRamal | undefined {
  return marcas.find(marca => Math.hypot(marca.x - x, marca.z - z) < 3.2);
}
