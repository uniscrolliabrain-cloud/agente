// CHAT_STREAM_MODULE_V1 - lector puro del stream SSE del chat (AG-UI).
// Sin imports: lo usan la web (api/chat.ts) y los tests del servidor.

export interface AgUiEvent {
  type: string;
  messageId?: string;
  delta?: string;
  toolCallId?: string;
  toolCallName?: string;
  content?: string;
  message?: string;
  [key: string]: unknown;
}

// CHAT_TERMINAL_REQUIRED_V1 (core-07 PS-01, F28/F29): EOF is not completion.
export async function readChatEventStream(
  body: ReadableStream<Uint8Array>,
  input: { threadId: string; runId: string },
  onEvent: (event: AgUiEvent) => void,
  assertCurrent: () => void = () => {},
  signal?: AbortSignal,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buf = "";
  let finished = false;
  let started = false;
  const check = () => { signal?.throwIfAborted(); assertCurrent(); signal?.throwIfAborted(); };
  const abort = () => { void reader.cancel(signal?.reason).catch(() => {}); };
  signal?.addEventListener("abort", abort, { once: true });
  const consume = (block: string) => {
    const payload = block.split(/\r?\n/).filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).replace(/^ /, "")).join("\n");
    if (!payload || payload === "[DONE]") return;
    check();
    const event = JSON.parse(payload) as AgUiEvent;
    if (!event || typeof event.type !== "string" || finished) throw Error("Evento de chat inválido");
    if ((event.runId !== undefined && event.runId !== input.runId) ||
      (event.threadId !== undefined && event.threadId !== input.threadId) ||
      ((event.type === "RUN_STARTED" || event.type === "RUN_FINISHED") && event.runId !== input.runId) ||
      (event.type === "RUN_STARTED" && event.threadId !== input.threadId)) throw Error("Respuesta de otra conversación");
    // AG5_A10_SSE_LIFECYCLE_V1: a terminal requires a unique correlated start.
    if (event.type === "RUN_STARTED") {
      if (started) throw Error("Evento de inicio duplicado");
      started = true;
    }
    if (!started && event.type !== "RUN_ERROR") throw Error("Respuesta sin evento de inicio");
    // A consumer callback may synchronously change the active session.
    onEvent(event);
    check();
    if (event.type === "RUN_ERROR") throw Error(typeof event.message === "string" ? event.message : "Error del modelo");
    if (event.type === "RUN_FINISHED") finished = true;
  };
  try {
    check();
    while (true) {
      const { done, value } = await reader.read();
      check();
      buf += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const blocks = buf.split(/\r?\n\r?\n/);
      buf = blocks.pop() ?? "";
      if (buf.length > 1024 * 1024 || blocks.some(block => block.length > 1024 * 1024)) throw Error("Evento de chat demasiado grande");
      for (const block of blocks) consume(block);
      if (done) {
        if (buf.trim()) consume(buf);
        break;
      }
    }
    check();
    if (!finished) throw Error("Respuesta interrumpida antes de completarse");
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    signal?.removeEventListener("abort", abort);
    reader.releaseLock();
  }
}
