// CHAT_RUN_ROLE_STATE_V1 - roleId viaja en state.
import { streamDemoChat } from "../demo/chat";
import { ApiError, captureSession, handleUnauthorized, isSyntheticWorkspace, subscribeToSessionChanges } from "./client";
// CHAT_STREAM_MODULE_V1 (fix main verde): el lector SSE vive en un modulo puro
// sin dependencias de la web, para que los tests del servidor lo importen sin
// arrastrar el cliente, la demo ni sus imports sin extension.
import { readChatEventStream, type AgUiEvent } from "./chat-stream";
export { readChatEventStream, type AgUiEvent } from "./chat-stream";

/** Untrusted navigation references, not authority or prompt text. Session and
 * thread identity are resolved by the server, never taken from these fields. */
export interface ChatNavigationContext {
  surfaceId: string;
  workspaceId?: string;
  sectionId?: string;
  exerciseId?: string;
  resource?: { id: string; revision: string };
  selection?: { resourceId: string; revision: string; blockId: string };
  pinnedSources?: readonly { id: string; revision: string }[];
}
export function snapshotChatNavigation(context: ChatNavigationContext): ChatNavigationContext {
  return {
    surfaceId: context.surfaceId,
    ...(context.workspaceId ? { workspaceId: context.workspaceId } : {}),
    ...(context.sectionId ? { sectionId: context.sectionId } : {}),
    ...(context.exerciseId ? { exerciseId: context.exerciseId } : {}),
    ...(context.resource ? { resource: { id: context.resource.id, revision: context.resource.revision } } : {}),
    ...(context.selection ? { selection: { resourceId: context.selection.resourceId, revision: context.selection.revision, blockId: context.selection.blockId } } : {}),
    ...(context.pinnedSources?.length ? { pinnedSources: context.pinnedSources.slice(0, 20).map(({id, revision}) => ({id, revision})) } : {}),
  };
}

export interface RunInput {
  navigationContext?: ChatNavigationContext;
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
        ...(input.navigationContext ? { navigationContext: snapshotChatNavigation(input.navigationContext) } : {}),
      },
    }),
    signal,
    cache:"no-store",
    redirect:"error",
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
  if(res.headers.get("X-Tenant-Id")!==session.tenantId){await res.body?.cancel();throw new ApiError(409,"Respuesta de empresa no verificada");}
  signal.throwIfAborted();
  if (!res.body) throw new Error("Respuesta sin cuerpo");

  await readChatEventStream(res.body, input, onEvent, assertCurrent);
}
