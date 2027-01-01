// CHAT_RUN_ROLE_STATE_V1 - roleId viaja en state.
import type { InterlocutorRef } from "../../../../packages/domain/src/transversal";
import { streamDemoChat } from "../demo/chat";
import { ApiError, captureSession, handleUnauthorized, isSyntheticWorkspace, subscribeToSessionChanges } from "./client";
// CHAT_STREAM_MODULE_V1 (fix main verde): el lector SSE vive en un modulo puro
// sin dependencias de la web, para que los tests del servidor lo importen sin
// arrastrar el cliente, la demo ni sus imports sin extension.
import { readChatEventStream, type AgUiEvent } from "./chat-stream";
export { readChatEventStream, type AgUiEvent } from "./chat-stream";

import { snapshotChatNavigation, type ChatNavigationContext } from "./chat-navigation";
import { txt } from "../i18n";
export { snapshotChatNavigation, type ChatNavigationContext } from "./chat-navigation";

export type WorkspaceReferenceHint = {workspaceId: string; viewId: string; entityId?: string};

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
  workspaceReference?: WorkspaceReferenceHint;
  /** TRANSVERSAL_V3 - elección explícita en este turno; el servidor la decide. */
  interlocutorChoice?: InterlocutorRef;
  /** CALLS_V1 - la respuesta se va a escuchar. */
  call?: boolean;
  /** CORTE_V1 - lo que llegó a oír de la respuesta que interrumpió. */
  cut?: string;
}


export async function streamChat(
  input: RunInput,
  onEvent: (event: AgUiEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const frozenInput = input.navigationContext ? { ...input, navigationContext: snapshotChatNavigation(input.navigationContext) } : input;
  const { session, isCurrent, assertCurrent } = captureSession();
  const sessionAbort = new AbortController();
  // Consultar o cambiar algo lleva varios pasos: se corta por silencio, no por duración.
  const silence = new AbortController();
  let clock: ReturnType<typeof setTimeout> | undefined;
  const heard = () => { clearTimeout(clock); clock = setTimeout(() => silence.abort(new DOMException(txt("Sin respuesta"), "TimeoutError")), 45_000); };
  heard();
  const unsubscribe = subscribeToSessionChanges(() => {
    if (!isCurrent()) sessionAbort.abort();
  });
  try {
    await streamForSession(frozenInput, (event) => { heard(); onEvent(event); }, AbortSignal.any([signal, sessionAbort.signal, silence.signal]), session, assertCurrent);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) assertCurrent();
    if (silence.signal.aborted && !signal.aborted && !sessionAbort.signal.aborted
      && (error instanceof DOMException) && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new Error(txt("El chat tardó demasiado en responder. Comprueba el hilo antes de reintentar."));
    }
    throw error;
  } finally {
    clearTimeout(clock);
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

  if (!session?.tenantId) throw new ApiError(403,txt("Empresa de sesión no resuelta"));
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
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        ...(input.roleId ? { roleId: input.roleId } : {}),
        ...(input.personaId ? { personaId: input.personaId } : {}),
        ...(input.interlocutorChoice ? { interlocutorChoice: input.interlocutorChoice } : {}),
        ...(input.call ? { call: true } : {}),
        ...(input.call && input.cut !== undefined ? { cut: input.cut } : {}),
        ...(input.workspaceReference ? {workspaceReference: input.workspaceReference} : {}),
        ...(input.navigationContext ? { navigationContext: input.navigationContext } : {}),
      },
    }),
    signal,
    cache:"no-store",
    redirect:"error",
  });

  assertCurrent();
  if (res.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, txt("Sesión expirada"));
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    assertCurrent();
    throw new Error(text || `Error ${res.status}`);
  }
  if(res.headers.get("X-Tenant-Id")!==session.tenantId){await res.body?.cancel();throw new ApiError(409,txt("Respuesta de empresa no verificada"));}
  signal.throwIfAborted();
  if (!res.body) throw new Error(txt("Respuesta sin cuerpo"));

  await readChatEventStream(res.body, input, onEvent, assertCurrent);
}
