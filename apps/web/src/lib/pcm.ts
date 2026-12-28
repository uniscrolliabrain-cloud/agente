// PCM_V1 - junta el audio que llega por la red. Un trozo puede partir una muestra de dos bytes por la mitad.
export function muestras(): (piece: Uint8Array) => Uint8Array | null {
  let left: number | null = null;
  return (piece) => {
    const all = new Uint8Array((left === null ? 0 : 1) + piece.length); if (left !== null) all[0] = left; all.set(piece, left === null ? 0 : 1);
    const whole = all.length - (all.length % 2); left = whole < all.length ? all[whole]! : null;
    return whole ? all.slice(0, whole) : null;
  };
}
