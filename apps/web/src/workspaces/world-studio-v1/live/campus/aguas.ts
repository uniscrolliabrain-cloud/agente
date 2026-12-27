// CAMPUS_V1 - dónde hay agua en el campus. El suelo deja el hueco y cada zona pone su estanque.
export interface Agua { id: string; x0: number; z0: number; x1: number; z1: number; r?: number; /** Refleja lo que tiene alrededor. */ espejo?: boolean }
export const AGUAS: readonly Agua[] = [
  { id: "entrada", x0: -308, z0: -4, x1: -214, z1: 4, espejo: true },
  { id: "estanque", x0: 58, z0: -5, x1: 110, z1: 5, espejo: true },
  { id: "jardin-1", x0: 188, z0: -2, x1: 206, z1: 2 }, { id: "jardin-2", x0: 254, z0: -2, x1: 262, z1: 2 }, { id: "jardin-3", x0: 272, z0: -2, x1: 286, z1: 2 },
  { id: "jardin-n", x0: 160, z0: -48, x1: 176, z1: -26 }, { id: "jardin-s", x0: 160, z0: 26, x1: 176, z1: 48 },
  { id: "patos", x0: 24, z0: 262, x1: 40, z1: 286 },
];
export const agua = (id: string): Agua => AGUAS.find((a) => a.id === id)!;
