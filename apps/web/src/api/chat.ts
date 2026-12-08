// CHAT_RUN_ROLE_STATE_V1 - roleId viaja en state.
import { streamDemoChat } from "../demo/chat";
import { ApiError, captureSession, handleUnauthorized, isSyntheticWorkspace, subscribeToSessionChanges } from "./client";

export interface RunInput {
  threadId: string;
  runId: string;
  messages: { id: string; role: string; content: string }[];
  /**
   * Rol activo del run. El backend (ConversationAgent) lo lee de state y antepone el
   * `objetivo` del rol al prompt. Omitirlo deja el comportamiento de siempre.
   */
  roleId?: string;
  /** PERSONA_CHAT_SELECT_V1 - persona gobernada elegida; viaja en state.personaId. */
  personaId?: string;
}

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

export async function streamChat(
  input: RunInput,
  onEvent: (event: AgUiEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const { session, isCurrent, assertCurrent } = captureSession();
  const sessionAbort = new AbortController();
  const unsubscribe = subscribeToSessionChanges(() => {
    if (!isCurrent()) sessionAbort.abort();
  });
  try {
    await streamForSession(input, onEvent, AbortSignal.any([signal, sessionAbort.signal]), session, assertCurrent);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) assertCurrent();
    throw error;
  } finally {
    unsubscribe();
  }
}

async function streamForSession(
  input: RunInput,
  onEvent: (event: AgUiEvent) => void,
  signal: AbortSignal,
  session: ReturnType<typeof captureSession>["session"],
  assertCurrent: () => void,
): Promise<void> {
  // DEMO_TENANT_V1 - respuesta guionizada, mismos eventos que el runtime.
  if (isSyntheticWorkspace()) {
    await streamDemoChat(input, (event) => { assertCurrent(); onEvent(event); }, signal);
    assertCurrent();
    return;
  }

  if (!session) throw new Error("No hay sesión activa");

  const res = await fetch("/api/copilotkit/run", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      threadId: input.threadId,
      runId: input.runId,
      messages: input.messages,
      tools: [],
      context: [],
      // El rol viaja en state: es lo que lee ConversationAgent para anteponer el objetivo
      // del rol al prompt. Sin roleId, state va vacio como antes.
      state: {
        ...(input.roleId ? { roleId: input.roleId } : {}),
        ...(input.personaId ? { personaId: input.personaId } : {}),
      },
    }),
    signal,
  });

  assertCurrent();
  if (res.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "Sesión expirada");
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    assertCurrent();
    throw new Error(text || `Error ${res.status}`);
  }
  if (!res.body) throw new Error("Respuesta sin cuerpo");

  await readChatEventStream(res.body, input, onEvent, assertCurrent);
}

// CHAT_TERMINAL_REQUIRED_V1 (core-07 PS-01, F28/F29): EOF is not completion.
export async function readChatEventStream(
  body: ReadableStream<Uint8Array>,
  input: Pick<RunInput, "threadId" | "runId">,
  onEvent: (event: AgUiEvent) => void,
  assertCurrent: () => void = () => {},
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buf = "";
  let finished = false;
  const consume = (block: string) => {
    const payload = block.split(/\r?\n/).filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).replace(/^ /, "")).join("\n");
    if (!payload || payload === "[DONE]") return;
    assertCurrent();
    const event = JSON.parse(payload) as AgUiEvent;
    if (!event || typeof event.type !== "string" || finished) throw Error("Evento de chat inválido");
    if ((event.type === "RUN_STARTED" || event.type === "RUN_FINISHED") &&
      (event.runId !== input.runId || (event.threadId !== undefined && event.threadId !== input.threadId) || (event.type === "RUN_STARTED" && event.threadId !== input.threadId))) throw Error("Respuesta de otra conversación");
    onEvent(event);
    if (event.type === "RUN_ERROR") throw Error(typeof event.message === "string" ? event.message : "Error del modelo");
    if (event.type === "RUN_FINISHED") finished = true;
  };
  try {
    while (true) {
      const { done, value } = await reader.read();
      assertCurrent();
      buf += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const blocks = buf.split(/\r?\n\r?\n/);
      buf = blocks.pop() ?? "";
      for (const block of blocks) consume(block);
      if (done) {
        if (buf.trim()) consume(buf);
        break;
      }
    }
    if (!finished) throw Error("Respuesta interrumpida antes de completarse");
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}
