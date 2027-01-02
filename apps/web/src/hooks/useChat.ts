// BUG02_USECHAT_V2 - tools[] + typewriter en la API publica.
import { txt, local } from "../i18n";
import { toldToAgent } from "../lib/attachment-mark";
import { sentText } from "../components/chat/sent-text";
import type { AheadState } from "../api/calls";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";
import { streamChat, snapshotChatNavigation, type ChatNavigationContext, type AgUiEvent, type WorkspaceReferenceHint } from "../api/chat";
import { getThread, saveThreadMessages, getResponseRevisions, commitResponseRevision, type ResponseEditRequest, type ResponseRevisionSeries, type ThreadInterlocutor } from "../api/threads";
import { useInterlocutor } from "../transversal/useInterlocutor";
import { parseInterlocutorEvent } from "../transversal/custom-event";
import { initialInterlocutorState, reduce as reduceInterlocutor } from "../transversal/interlocutor-reducer";
import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import type { InterlocutorCandidate, InterlocutorRef } from "../../../../packages/domain/src/transversal";
import { CANCELLED_BY_USER, HISTORY_NOT_SAVED } from "../lib/chat-errors";
import { requestOf, type AskedTurn } from "../lib/asked-turn";
import { toolFailed, toolsReducer, type ToolCall } from "../lib/toolsReducer";
import type { ChatAttachment, ChatMessage } from "../types/api";
import { CALL_TIMING_EVENT, parseCallTiming, type CallServerTiming } from "../../../../packages/domain/src/call-timing";

// AUTOMATION_THREAD_PANEL_V1 (campana 13) - el panel muestra a que automatizacion
// y ejecucion esta vinculado el hilo que esta mirando.
/** CALLS_V1 - lo que se va diciendo y quién lo dice, en orden, para poder escucharlo. */
export type SpokenEvent =
  | { type: "start" | "speaker"; key: string }
  | { type: "text"; delta: string }
  | { type: "timing"; value: CallServerTiming }
  | { type: "end"; ok: boolean };
const speakerKey = (ref: InterlocutorRef): string | null => ref.kind === "persona" ? ref.personaId : ref.kind === "home" ? "home" : null;

interface ThreadAutomation {
  automationId: string;
  personaId: string;
  executionId?: string;
  entityId?: string;
}

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
function now(): string {
  return new Date().toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" });
}

export function useChat(
  enabled: boolean,
  threadId: string | null,
  onSaved?: (id: string) => void,
  onUserIntent?: (text: string, messageId: string, threadId: string) => void,
  workspaceReference?: WorkspaceReferenceHint,
  navigationContext?: ChatNavigationContext,
  /** UN_CHAT_POR_AGENTE_V1 - la persona ha pedido hablar con otro: se abre su chat. */
  onHandoff?: (to: InterlocutorRef, draft: string) => void,
) {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  const loadedRevision = useRef<number | null>(null);
  const threadVersion = useRef<string | null>(null);
  const [responseRevisions, setResponseRevisions] = useState<ResponseRevisionSeries[]>([]);
  const [revisionsReady, setRevisionsReady] = useState(false);
  const editFlight = useRef<object | null>(null);
  /** Se está guardando una edición: el envío espera a que termine. */
  const [editing, setEditing] = useState(false);
  const editScope = useRef<object | null>(null);
  const [historyBlocked, setHistoryBlocked] = useState(false);
  /** Volver a abrir la misma conversación: se lee otra vez lo que consta guardado. */
  const [reopened, setReopened] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  /** La respuesta ya está completa y solo falta el recibo de guardado: no hay nada que detener. */
  const [saving, setSaving] = useState(false);
  const [streamBuf, setStreamBuf] = useState("");
  const [tools, setTools] = useState<ToolCall[]>([]);
  const [error, setError] = useState<string | null>(null);
  // CHAT_PARTIAL_VIEW_V1 - lo recibido de una respuesta detenida o cortada sigue a la vista.
  // Vive solo en pantalla: ni se guarda en el hilo ni vuelve al modelo como si fuera válida.
  const [partials, setPartials] = useState<{ after: string; message: ChatMessage }[]>([]);
  /** Repetir es seguro si el turno fallido no llegó a usar ninguna herramienta. */
  const [retryable, setRetryable] = useState(false);
  const [automation, setAutomation] = useState<ThreadAutomation | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [loadedThreadId, setLoadedThreadId] = useState<string | null>(null);
  const activeThreadRef = useRef(threadId);
  activeThreadRef.current = threadId;

  // TRANSVERSAL_V3 - el servidor dice quién atiende este hilo; la web lo muestra y solo
  // envía una elección cuando la persona la hace. Sin instantánea, todo sigue como antes.
  const [line, setLine] = useState<ThreadInterlocutor | null>(null);
  const [agent, setAgent] = useState<ChatAgent | null>(null);
  const [choice, setChoice] = useState<InterlocutorRef | null>(null);
  const interlocutor = useInterlocutor(threadId ?? "", line?.current ?? { kind: "home" }, line?.revision ?? 0, revision);
  const onInterlocutorEvent = interlocutor.onAgUiEvent;
  const speaker = useRef<string | null>(null);
  const call = useRef<((event: SpokenEvent) => void) | null>(null);
  /** CORTE_V1 - hasta dónde oyó la persona la respuesta que ha interrumpido. Va con lo siguiente que diga, una vez. */
  const cut = useRef<string | null>(null);
  const interrupted = useCallback((heard: string) => { cut.current = heard.slice(-300); }, []);
  /** Durante una llamada, las respuestas se piden habladas y se entregan según llegan. */
  const listen = useCallback((listener: (event: SpokenEvent) => void) => {
    call.current = listener;
    return () => { if (call.current === listener) { call.current = null; cut.current = null; } };
  }, []);

  useEffect(() => {
    setLine(null);
    setAgent(null);
    setChoice(null);
    speaker.current = null;
    const scope = {};
    editScope.current = scope;
    editFlight.current = null;
    setEditing(false);
    setResponseRevisions([]);
    setRevisionsReady(false);
    loadedRevision.current = null;
    threadVersion.current = null;
    setHistoryBlocked(false);
    setRoleId(undefined);
    setPersonaId(undefined);
    setMessages([]);
    setPartials([]);
    setRetryable(false);
    setAutomation(null);
    setStreaming(false);
    setSaving(false);
    setStreamBuf("");
    setTools([]);
    setError(null);
    setLoadedThreadId(null);
    if (!enabled || !threadId) return;

    const session = captureSession();
    let cancelled = false;
    void (async () => {
      try {
        const thread = await getThread(threadId);
        if (cancelled || !session.isCurrent()) return;
        if (thread.id !== threadId || !thread.updatedAt) throw new Error("Identidad o versión del hilo no verificable");
        loadedRevision.current = revision;
        threadVersion.current = thread.updatedAt;
        setLoadedThreadId(threadId);
        setMessages(thread.messages ?? []);
        setAgent(thread.agent ?? null);
        setLine(thread.transversalInterlocutor?.threadId === threadId ? thread.transversalInterlocutor : null);
        setAutomation((thread as { automation?: ThreadAutomation | null }).automation ?? null);
        setError(null);
        try {
          const result = await getResponseRevisions(threadId);
          if (!cancelled && session.isCurrent() && editScope.current === scope) {
            setResponseRevisions(result.series);
            setRevisionsReady(true);
          }
        } catch { /* History remains readable; editing fails closed. */ }
      } catch (err) {
        if (cancelled || !session.isCurrent()) return;
        setError(err instanceof Error ? err.message : txt("No se pudo cargar la conversación"));
      }
    })();
    return () => {
      cancelled = true;
      if (editScope.current === scope) editScope.current = null;
      const previousRun = abortRef.current;
      abortRef.current = null;
      previousRun?.abort();
    };
  }, [enabled, threadId, revision, reopened]);

  const [roleId, setRoleId] = useState<string | undefined>(undefined);
  // PERSONA_CHAT_SELECT_V1 - profesional digital elegido (LAIA, Marcos...). El
  // servidor lo sirve por Cognition V2 solo si esta publicado y activado para ti.
  const [personaId, setPersonaId] = useState<string | undefined>(undefined);

  // RESPUESTA_ADELANTADA_V1 - lo que llevará el turno. null: hay algo elegido o abierto que solo entiende el turno de verdad.
  const aheadState = useCallback((): AheadState | null => roleId || choice || workspaceReference ? null : {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, ...(navigationContext ? { navigationContext: snapshotChatNavigation(navigationContext) } : {}),
    ...(cut.current !== null ? { cut: cut.current } : {}),
  }, [roleId, choice, workspaceReference, navigationContext]);

  // Lo que de verdad se pidió en el último envío: el texto visible puede ser solo el nombre elegido.
  const asked = useRef<AskedTurn | null>(null);
  const runTurn = useCallback(
    async (threadId: string, expectedUpdatedAt: string, text: string, attachment?: ChatAttachment, chosen?: InterlocutorRef, again?: ChatMessage, shownAs?: string) => {
      const session = captureSession();
      const turnNavigation = navigationContext ? snapshotChatNavigation(navigationContext) : undefined;
      const trimmed = text.trim();
      const userMsg: ChatMessage = {
        id: uid(),
        role: "user",
        content: shownAs ?? (trimmed || `Adjunto: ${attachment?.name ?? "archivo"}`),
        timestamp: now(),
        ...(shownAs ? {} : { attachment }),
      };
      asked.current = { id: userMsg.id, text: trimmed, attachment, chosen, shownAs };
      // Reintentar sustituye la petición sin respuesta; no la duplica.
      const history = [...(again ? messages.filter((m) => m !== again) : messages), userMsg];
      if (again) setPartials((old) => old.filter((p) => p.after !== again.id));
      setRetryable(false);
      setMessages(history);
      setStreaming(true);
      setStreamBuf("");
      setTools([]);
      setError(null);

      const controller = new AbortController();
      abortRef.current = controller;
      const isCurrentRun = () => abortRef.current === controller && session.isCurrent() && activeThreadRef.current === threadId;

      const llmContent = toldToAgent(trimmed, attachment);

      const runId = uid(), heardUntil = cut.current;
      cut.current = null;
      let assistantText = "";
      let author = speaker.current ?? line?.display?.displayName;
      let attribution = initialInterlocutorState(threadId, interlocutor.current, interlocutor.revision);
      let interrupted = true;
      let handoff: { to: InterlocutorRef; draft: string } | null = null;
      const selection = line ? chosen ?? choice : null;
      // Con alguien recién elegido (Gonzo en Gaming), la llamada no vuelve a la voz de LAIA mientras contesta.
      call.current?.({ type: "start", key: (line ? speakerKey(selection ?? interlocutor.current) : personaId) ?? "home" });
      let localTools: ToolCall[] = [];
      let runErrorMessage: string | null = null;
      // CHAT_STREAM_THROTTLE_V1 - un setState por token re-renderizaba toda la app
      // (barra, vista activa, sidebar y chat). Se agrupa a ~12 pintados por segundo;
      // el typewriter interpola igual y el texto sigue saliendo fluido.
      let pendingText = "";
      let flushHandle: ReturnType<typeof setTimeout> | null = null;
      let lastFlush = 0;
      const unfinished = (partial: "stopped" | "failed") => {
        setRetryable(localTools.length === 0);
        const content = assistantText.trim();
        if (content) setPartials((old) => [...old, { after: userMsg.id, message: { id: uid(), role: "assistant", content, timestamp: now(), partial, ...(line && author ? { author } : {}) } }]);
      };
      const flushText = () => {
        flushHandle = null;
        lastFlush = Date.now();
        if (isCurrentRun()) setStreamBuf(pendingText);
      };
      const pushText = (text: string) => {
        pendingText = text;
        const elapsed = Date.now() - lastFlush;
        if (elapsed >= 80) {
          flushText();
          return;
        }
        if (flushHandle === null) flushHandle = setTimeout(flushText, 80 - elapsed);
      };

      try {
        if (trimmed && !again && !shownAs) onUserIntent?.(trimmed, userMsg.id, threadId);
        await streamChat(
          {
            threadId,
            runId,
            ...(roleId ? { roleId } : {}),
            ...(call.current ? { call: true, ...(heardUntil !== null ? { cut: heardUntil } : {}) } : {}),
            ...(line ? (selection ? { interlocutorChoice: selection } : {}) : personaId ? { personaId } : {}),
            ...(workspaceReference ? { workspaceReference } : {}),
            ...(turnNavigation ? { navigationContext: turnNavigation } : {}),
            // V2 limita el sobre del turno (100 mensajes / 24 KB): con persona se
            // envia la cola reciente, el hilo completo sigue guardado.
            messages: history.map((m, i) =>
              i === history.length - 1
                ? { id: m.id, role: m.role, content: llmContent }
                : { id: m.id, role: m.role, content: toldToAgent(m.attachment ? sentText(m) : m.content, m.attachment) },
            ).slice(personaId ? -16 : 0),
          },
          (event: AgUiEvent) => {
            if (!isCurrentRun()) return;
            const at = Date.now();
            if (event.type === "CUSTOM" && event.name === CALL_TIMING_EVENT) {
              call.current?.({ type: "timing", value: parseCallTiming(event.value) });
              return;
            }
            if (line && event.type === "CUSTOM") {
              const shown = parseInterlocutorEvent(event);
              if (shown?.phase === "opens" && shown.to) handoff = { to: shown.to, draft: shown.draft ?? "" };
              if (shown) {
                const next = reduceInterlocutor(attribution, shown);
                if (next !== attribution && next.revision > attribution.revision &&
                    (shown.phase === "connected" || shown.phase === "returned")) {
                  author = shown.display?.displayName;
                  speaker.current = author ?? null;
                  const key = speakerKey(next.current);
                  if (key) call.current?.({ type: "speaker", key });
                }
                attribution = next;
              }
              onInterlocutorEvent(event);
            }
            if (
              (event.type === "TEXT_MESSAGE_CONTENT" || event.type === "TEXT_MESSAGE_CHUNK") &&
              typeof event.delta === "string"
            ) {
              assistantText += event.delta;
              call.current?.({ type: "text", delta: event.delta });
              pushText(assistantText);
            } else if (event.type === "RUN_STARTED") {
              localTools = toolsReducer(localTools, { type: "RUN_STARTED" });
              setTools([...localTools]);
            } else if (event.type === "TOOL_CALL_START" && typeof event.toolCallName === "string") {
              localTools = toolsReducer(localTools, {
                type: "TOOL_CALL_START",
                id: String(event.toolCallId ?? uid()),
                name: event.toolCallName,
                at,
              });
              setTools([...localTools]);
            } else if (event.type === "TOOL_CALL_END") {
              localTools = toolsReducer(localTools, {
                type: "TOOL_CALL_END",
                id: String(event.toolCallId ?? ""),
                at,
              });
              setTools([...localTools]);
            } else if (event.type === "TOOL_CALL_RESULT") {
              if (toolFailed(event.content)) {
                localTools = toolsReducer(localTools, { type: "TOOL_CALL_END", id: String(event.toolCallId ?? ""), at, error: true });
                setTools([...localTools]);
              }
            } else if (event.type === "RUN_ERROR") {
              runErrorMessage = String(event.message ?? "Error del modelo");
            }
          },
          controller.signal,
        );

        if (!isCurrentRun()) return;
        // CHAT_NO_PARTIAL_COMMIT_V1 (core-07 PS-03, F29): error always defeats partial text.
        if (runErrorMessage) {
          setError(runErrorMessage);
          unfinished("failed");
          return;
        }

        if (!assistantText.trim()) {
          setError(txt("La respuesta terminó sin texto"));
          unfinished("failed");
          return;
        }
        const finalAssistant: ChatMessage = {
          id: uid(),
          role: "assistant",
          content: assistantText.trim(),
          timestamp: now(),
          tools: localTools.length > 0 ? localTools : undefined,
          ...(line && author ? { author } : {}),
        };
        interrupted = false;
        call.current?.({ type: "end", ok: true });
        setChoice(null);
        const finalHistory = [...history, finalAssistant];
        setMessages(finalHistory);
        setSaving(true);
        setStreamBuf("");
        setTools([]);
        try {
          session.assertCurrent();
          const saveDeadline = AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]);
          const saved = await saveThreadMessages(threadId, finalHistory, expectedUpdatedAt, saveDeadline);
          if (isCurrentRun()) {
            if (saved.id !== threadId || !saved.updatedAt) throw new Error("Recibo de historial no verificable");
            threadVersion.current = saved.updatedAt;
            if (!threadVersion.current) setHistoryBlocked(true);
            onSaved?.(threadId);
            const next = handoff as { to: InterlocutorRef; draft: string } | null;
            if (next) onHandoff?.(next.to, next.draft);
          }
        } catch {
          if (isCurrentRun()) {
            threadVersion.current = null;
            setHistoryBlocked(true);
            setError(HISTORY_NOT_SAVED);
          }
        }
      } catch (err) {
        if (!isCurrentRun()) return;
        if (controller.signal.aborted) setError(CANCELLED_BY_USER);
        else setError(err instanceof Error ? err.message : "Error en el stream");
        unfinished(controller.signal.aborted ? "stopped" : "failed");
      } finally {
        if (flushHandle !== null) clearTimeout(flushHandle);
        flushHandle = null;
        if (interrupted) call.current?.({ type: "end", ok: false });
        if (isCurrentRun()) {
          setStreaming(false);
          setSaving(false);
          setStreamBuf("");
          setTools([]);
          abortRef.current = null;
          // Un turno cortado puede haber cambiado de interlocutor: se pregunta al servidor, no se supone.
          if (line && interrupted) void getThread(threadId).then((fresh) => {
            if (session.isCurrent() && activeThreadRef.current === threadId && !abortRef.current && fresh.transversalInterlocutor?.threadId === threadId) { speaker.current = fresh.transversalInterlocutor.display?.displayName ?? null; setLine(fresh.transversalInterlocutor); }
          }).catch(() => undefined);
        }
      }
    },
    [line, choice, onInterlocutorEvent, interlocutor.current, interlocutor.revision, messages, onSaved, onHandoff, onUserIntent, roleId, personaId, workspaceReference, navigationContext],
  );

  // CHAT_SEND_RECEIPT_V1 - dice al momento si el mensaje se admite: sin un sí, el cajón conserva el texto.
  const send = useCallback((text: string, attachment?: ChatAttachment, chosen?: InterlocutorRef, again?: ChatMessage, shownAs?: string): boolean => {
    if (loadedRevision.current !== getSessionRevision()) return false;
    if ((!text.trim() && !attachment) || streaming || historyBlocked || !threadId || loadedThreadId !== threadId || abortRef.current || editFlight.current || !threadVersion.current) return false;
    void runTurn(threadId, threadVersion.current, text, attachment, chosen, again, shownAs);
    return true;
  }, [runTurn, streaming, historyBlocked, threadId, loadedThreadId]);

  // Botón de «¿a quién te refieres?»: continúa la petición pendiente, con su archivo, hacia la
  // persona elegida. En el hilo se lee la respuesta («Marcos»), no la petición repetida.
  const clarify = useCallback((candidate: InterlocutorCandidate) => {
    const last = messages.filter((m) => m.role === "user").at(-1);
    if (!last) return;
    const request = requestOf(last, asked.current);
    send(request.text, request.attachment, candidate.ref, undefined, candidate.display.displayName);
  }, [messages, send]);

  const retry = useCallback(() => {
    const last = messages.at(-1);
    if (last?.role !== "user") return;
    const request = requestOf(last, asked.current);
    send(request.text, request.attachment, request.chosen, last, request.shownAs);
  }, [messages, send]);
  const shown = useMemo(() => partials.length === 0 ? messages
    : messages.flatMap((m) => [m, ...partials.filter((p) => p.after === m.id).map((p) => p.message)]), [messages, partials]);

  const editResponse = useCallback(async (edit: Omit<ResponseEditRequest, "revisionId">) => {
    const session = captureSession();
    const scope = editScope.current;
    if (!enabled || !scope || !session.isCurrent() || loadedRevision.current !== getSessionRevision() ||
        !threadId || loadedThreadId !== threadId || !revisionsReady || historyBlocked ||
        streaming || abortRef.current || editFlight.current)
      throw new Error(txt("Edición no disponible en este momento"));
    const original = messages.find(m => m.id === edit.messageId && m.role === "assistant");
    const previous = responseRevisions.find(s => s.messageId === edit.messageId && s.originalContent === original?.content);
    if (!original || (previous?.revisions.at(-1)?.content ?? original.content) !== edit.expectedContent)
      throw new Error(txt("La respuesta cambió; vuelve a abrir la edición"));
    const revisionId = crypto.randomUUID();
    const flight = {};
    editFlight.current = flight;
    setEditing(true);
    try {
      const result = await commitResponseRevision(threadId, { ...edit, revisionId });
      if (!session.isCurrent() || editScope.current !== scope) throw new Error(txt("La conversación cambió"));
      const series = result.series;
      if (series.messageId !== original.id || series.originalContent !== original.content ||
          series.revisions.at(-1)?.id !== revisionId || series.revisions.at(-1)?.content !== edit.content)
        throw new Error("Recibo de revisión no verificable");
      setResponseRevisions(old => [...old.filter(s => s.messageId !== series.messageId), series]);
    } catch (err) {
      // Reconcile on ambiguous failure before enabling another write.
      if (session.isCurrent() && editScope.current === scope) {
        try {
          const result = await getResponseRevisions(threadId);
          if (session.isCurrent() && editScope.current === scope) {
            setResponseRevisions(result.series);
            const saved = result.series.find(s => s.messageId === edit.messageId && s.originalContent === original.content);
            if (saved?.revisions.at(-1)?.id === revisionId && saved.revisions.at(-1)?.content === edit.content) return;
          }
        } catch {
          if (session.isCurrent() && editScope.current === scope) setRevisionsReady(false);
        }
      }
      throw err;
    } finally {
      if (editFlight.current === flight) { editFlight.current = null; setEditing(false); }
    }
  }, [enabled, threadId, loadedThreadId, revisionsReady, historyBlocked, streaming, messages, responseRevisions]);

  const reopen = useCallback(() => setReopened((n) => n + 1), []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    messages: loadedRevision.current === revision && loadedThreadId === threadId ? shown : [],
    streaming: loadedRevision.current === revision && loadedThreadId === threadId && streaming && !saving,
    sendDisabled: !enabled || saving || editing || historyBlocked || !threadVersion.current || !threadId || threadId !== loadedThreadId || loadedRevision.current !== revision,
    /** El historial no se pudo guardar: esperar no lo arregla, hay que volver a abrir la conversación. */
    historyBlocked: loadedRevision.current === revision && loadedThreadId === threadId && historyBlocked,
    streamBuf: loadedRevision.current === revision && loadedThreadId === threadId ? streamBuf : "",
    tools: loadedRevision.current === revision && loadedThreadId === threadId ? tools : [],
    error: loadedRevision.current === revision || loadedRevision.current === null ? error : null,
    automation: loadedRevision.current === revision && loadedThreadId === threadId ? automation : null,
    responseRevisions: loadedRevision.current === revision && loadedThreadId === threadId ? responseRevisions : [],
    // Keep the editor mounted during a run or reconciliation; the callback itself denies unsafe writes.
    editResponse: enabled && loadedRevision.current === revision && loadedThreadId === threadId ? editResponse : undefined,
    send,
    aheadState,
    interrupted,
    cancel,
    /** Vuelve a leer la conversación desde el principio: lo que no se guardó desaparece. */
    restart: reopen,
    ...(historyBlocked && !streaming ? { reopen } : {}),
    ...(error && retryable && !streaming && messages.at(-1)?.role === "user" ? { retry } : {}),
    listen,
    threadId,
    /** De quién es el chat abierto; nulo en una conversación antigua. */
    agent: loadedRevision.current === revision && loadedThreadId === threadId ? agent : null,
    roleId: loadedRevision.current === revision ? roleId : undefined,
    setRoleId,
    personaId: loadedRevision.current !== revision ? undefined
      : line ? (choice ?? interlocutor.current).kind === "persona" ? ((choice ?? interlocutor.current) as { personaId: string }).personaId : undefined
      : personaId,
    /** La conversación activa está cargada y ya consta quién la atiende. */
    ready: Boolean(threadId) && loadedRevision.current === revision && loadedThreadId === threadId,
    /** Hay una respuesta en curso o guardándose. */
    busy: streaming || saving || editing,
    /** Quien consta que atiende, sin contar una elección aún sin enviar. */
    confirmedPersonaId: loadedRevision.current !== revision ? undefined
      : line ? interlocutor.current.kind === "persona" ? interlocutor.current.personaId : undefined
      : personaId,
    setPersonaId: line ? (id: string | undefined) => setChoice(id ? { kind: "persona", personaId: id } : null) : setPersonaId,
    /** TRANSVERSAL_V3 - null con la función apagada. */
    interlocutor: line && loadedRevision.current === revision && loadedThreadId === threadId ? {
      name: interlocutor.presentation?.display && interlocutor.presentation.revision !== null ? interlocutor.presentation.display.displayName
        : interlocutor.revision === line.revision ? line.display?.displayName ?? null : null,
      presentation: interlocutor.presentation, clarify,
    } : null,
  };
}
