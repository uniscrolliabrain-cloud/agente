// SEGUNDO_INTENTO_V1 - el proveedor deja a veces una petición en cola: la mitad empieza en un segundo y una de cada
// tres tarda entre 4 y 15. Si a los cuatro segundos no ha empezado, se pide otra vez y vale la primera que abra.
// Se decide antes de leer nada: ninguna palabra ni herramienta ha salido todavía, así que no se repite ningún efecto.
export const SECOND_TRY_MS = 4000;
/** En una llamada, cuatro segundos callado ya es demasiado: se pide otra vez antes. Cuesta como mucho una petición de más. */
export const CALL_SECOND_TRY_MS = 1500;

export async function openStream<T extends { stream: ReadableStream<unknown> }>(open: (signal: AbortSignal) => PromiseLike<T>, signal: AbortSignal, afterMs = SECOND_TRY_MS): Promise<T> {
  signal.throwIfAborted();
  const tries: AbortController[] = [];
  let winner: AbortController | undefined, timer: ReturnType<typeof setTimeout> | undefined;
  const start = async (): Promise<T> => {
    const own = new AbortController();
    tries.push(own);
    const opened = await open(AbortSignal.any([signal, own.signal]));
    if (winner) { void opened.stream.cancel().catch(() => {}); throw Error("SECOND_TRY_NOT_NEEDED"); }
    winner = own;
    return opened;
  };
  const first = start();
  const second = new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => { if (signal.aborted) reject(signal.reason); else start().then(resolve, reject); }, afterMs);
    // Si falla antes de tiempo es un error, no una cola: lo trata la reserva de siempre.
    first.catch((error: unknown) => { if (tries.length === 1) reject(error); });
  });
  try { return await Promise.any([first, second]); }
  catch (error) { throw error instanceof AggregateError ? error.errors[0] : error; }
  finally { clearTimeout(timer); for (const attempt of tries) if (attempt !== winner) attempt.abort(); }
}
