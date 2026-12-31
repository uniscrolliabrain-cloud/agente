// El orden de un mazo de bloques: lo que se aparta a la izquierda importa menos y se va al final. Sin React.
export type Menos = Readonly<Record<string, number>>;
/** Primero lo que menos veces se ha apartado; a igualdad, el orden de siempre. No esconde nada. */
export function baraja<T extends { id: string }>(cartas: readonly T[], menos: Menos): T[] {
  return cartas.map((c, i) => ({ c, i, n: menos[c.id] ?? 0 })).sort((a, b) => a.n - b.n || a.i - b.i).map(({ c }) => c);
}
/** Qué carta sigue. La que se aparta cambia de sitio, por eso se busca la siguiente antes de moverla. */
export function sigue(cartas: readonly { id: string }[], id: string): string | null {
  const at = cartas.findIndex((c) => c.id === id); return cartas.length ? cartas[(at + 1) % cartas.length]!.id : null;
}
export function aparta(menos: Menos, id: string, tope = 400): Menos {
  const n = { ...menos, [id]: (menos[id] ?? 0) + 1 }, k = Object.keys(n);
  return k.length <= tope ? n : Object.fromEntries(k.slice(-tope).map((x) => [x, n[x]!]));
}
