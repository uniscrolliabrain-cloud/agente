import { txt } from "../i18n/index.ts";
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
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buf = "";
  let finished = false;
  let started = false;
  const consume = (block: string) => {
    const payload = block.split(/\r?\n/).filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).replace(/^ /, "")).join("\n");
    if (!payload || payload === "[DONE]") return;
    assertCurrent();
    const event = JSON.parse(payload) as AgUiEvent;
    if (!event || typeof event.type !== "string" || finished) throw Error(txt("Evento de chat inválido"));
    if ((event.type === "RUN_STARTED" || event.type === "RUN_FINISHED") &&
      (event.runId !== input.runId || (event.threadId !== undefined && event.threadId !== input.threadId) || (event.type === "RUN_STARTED" && event.threadId !== input.threadId))) throw Error(txt("Respuesta de otra conversación"));
    // R3: reject explicit foreign correlation on every event before delivery.
    if ((event.runId !== undefined && event.runId !== input.runId) ||
        (event.threadId !== undefined && event.threadId !== input.threadId)) throw Error(txt("Respuesta de otra conversación"));
    // AG5_A10_SSE_LIFECYCLE_V1: a terminal requires a unique correlated start.
    if (event.type === "RUN_STARTED") {
      if (started) throw Error(txt("Evento de inicio duplicado"));
      started = true;
    }
    if (event.type === "RUN_FINISHED" && !started) throw Error(txt("Respuesta sin evento de inicio"));
    onEvent(event);
    if (event.type === "RUN_ERROR") throw Error(typeof event.message === "string" ? event.message : txt("Error del modelo"));
    if (event.type === "RUN_FINISHED") finished = true;
  };
  try {
    while (true) {
      const { done, value } = await reader.read();
      assertCurrent();
      buf += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const blocks = buf.split(/\r?\n\r?\n/);
      buf = blocks.pop() ?? "";
      for (const block of blocks) {
        consume(block);
        if (finished) break;
      }
      if (finished || done) {
        if (done && !finished && buf.trim()) consume(buf);
        break;
      }
    }
    if (!finished) throw Error(txt("Respuesta interrumpida antes de completarse"));
  } finally {
    // The AG-UI terminal settles the turn even when the transport stays open.
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
