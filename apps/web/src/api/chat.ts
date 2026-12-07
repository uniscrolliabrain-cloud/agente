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

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      assertCurrent();
      if (done) break;
      buf += decoder.decode(value, { stream: true });

      // SSE: los eventos se separan por una línea en blanco. El encoder del runtime usa
      // CRLF, así que se aceptan ambos finales de línea.
      const blocks = buf.split(/\r?\n\r?\n/);
      buf = blocks.pop() ?? "";
      for (const block of blocks) {
        for (const line of block.split(/\r?\n/)) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          assertCurrent();
          try {
            onEvent(JSON.parse(payload) as AgUiEvent);
          } catch {
            /* ignorar payloads no-JSON */
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
