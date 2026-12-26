// CHAT_RUN_ROLE_STATE_V1 - roleId viaja en state.
import { streamDemoChat } from "../demo/chat";
import { ApiError, captureSession, handleUnauthorized, isSyntheticWorkspace, subscribeToSessionChanges } from "./client";
// CHAT_STREAM_MODULE_V1 (fix main verde): el lector SSE vive en un modulo puro
// sin dependencias de la web, para que los tests del servidor lo importen sin
// arrastrar el cliente, la demo ni sus imports sin extension.
import { readChatEventStream, type AgUiEvent } from "./chat-stream";
export { readChatEventStream, type AgUiEvent } from "./chat-stream";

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
    const combined = AbortSignal.any([signal, sessionAbort.signal]);
    const check = () => { combined.throwIfAborted(); assertCurrent(); };
    check();
    await streamForSession(input, onEvent, combined, session, check);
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
    await streamDemoChat(input, (event) => { assertCurrent(); onEvent(event); assertCurrent(); }, signal);
    assertCurrent();
    return;
  }

  if (!session?.tenantId) throw new ApiError(403,"Empresa de sesión no resuelta");
  signal.throwIfAborted();

  const res = await fetch("/api/copilotkit/run", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
      Accept: "text/event-stream",
      "X-Tenant-Id": session.tenantId,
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
    cache:"no-store",
    redirect:"error",
  });

  try { assertCurrent(); } catch (error) {
    await res.body?.cancel().catch(() => {});
    throw error;
  }
  if (res.status === 401) {
    await res.body?.cancel().catch(() => {});
    assertCurrent();
    handleUnauthorized();
    throw new ApiError(401, "Sesión expirada");
  }
  if(res.headers.get("X-Tenant-Id")!==session.tenantId){await res.body?.cancel().catch(() => {});assertCurrent();throw new ApiError(409,"Respuesta de empresa no verificada");}
  if (!res.ok) {
    // Never display an unbounded or cross-tenant error body as chat content.
    await res.body?.cancel().catch(() => {});
    assertCurrent();
    throw new ApiError(res.status, `Error de chat ${res.status}`);
  }
  if (!res.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase().match(/^text\/event-stream$/)) {
    await res.body?.cancel().catch(() => {});
    throw new ApiError(502, "Formato de respuesta de chat inválido");
  }
  if (signal.aborted) { await res.body?.cancel().catch(() => {}); signal.throwIfAborted(); }
  if (!res.body) throw new Error("Respuesta sin cuerpo");

  await readChatEventStream(res.body, input, onEvent, assertCurrent, signal);
}
