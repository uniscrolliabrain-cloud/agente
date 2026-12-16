// THREAD_LIST_V1 - concilia la lista del servidor con lo creado mientras llegaba.
export function reconcileThreads<T extends { id: string }>(
  list: readonly T[],
  createdMeanwhile: readonly T[],
  activeId: string | null,
): { threads: T[]; activeId: string | null } {
  const threads = [...createdMeanwhile.filter((item) => !list.some(({ id }) => id === item.id)), ...list];
  return { threads, activeId: threads.some(({ id }) => id === activeId) ? activeId : threads[0]?.id ?? null };
}

/** Espera entre reintentos de la lista: 5 s, 10 s, 20 s, 40 s y después cada minuto. */
export const retryDelay = (attempt: number): number => Math.min(60_000, 5_000 * 2 ** attempt);
