import { talkingTo, useChatViews } from "../product/composition/ChatViews";
import { txt } from "../i18n";
import { MemoryDoubts } from "../workspaces/agenda-v1/MemoryDoubts";
import type { ResponseRevisionSeries } from "../api/threads";
import type { ResponseEdit } from "./chat/InlineResponseEditor";
// SIDEBAR_CHAT_V1 - el chat del agente dentro de la columna izquierda, como el
// panel de Cline en VS Code. No inventa un chat paralelo: usa el mismo hilo y
// el mismo hook que la vista Chat, asi que la conversacion continua estes en la
// pantalla que estes. En movil se monta como hoja a pantalla completa.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { onDraft, takeDraft } from "../lib/app-bridge";
import { Maximize2, PanelLeftClose, Settings, SquarePen } from "lucide-react";
import MessageListUX from "./chat-ux-v2/MessageListUX";
import ChatErrorNotice from "./ChatErrorNotice";
import ChatInput from "./ChatInput";
import { BrandMark } from "./BrandMark";
import CodeWorkDock from "./code-work/CodeWorkDock";
import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import { AgentTimeline, PieceBreak, pieceStarts, type TimelineActions } from "./chat/AgentTimeline";
import { useCodeWork } from "./code-work/useCodeWork";
import MobileAudioNote, { type AudioNote } from "./MobileAudioNote";
import MobileChatCall, { type MobileCallMode, type MobileCallReport } from "./MobileChatCall";
import type { ChatAttachment, ChatMessage } from "../types/api";
import type { ToolCall } from "../lib/toolsReducer";
import { InterlocutorLine, type ChatInterlocutor } from "../transversal/InterlocutorLine";
import TransversalInbox from "../transversal/TransversalInbox";
import "./chat-ux-v2/chat-ux-v2.css";

export interface DockChat {
  responseRevisions?: ResponseRevisionSeries[];
  editResponse?: (edit: ResponseEdit) => Promise<void>;
  messages: ChatMessage[];
  streaming: boolean;
  sendDisabled?: boolean;
  historyBlocked?: boolean;
  reopen?: () => void;
  streamBuf: string;
  tools: ToolCall[];
  error: string | null;
  send: (text: string, attachment?: ChatAttachment) => boolean | void;
  cancel: () => void;
  retry?: () => void;
  threadId: string | null;
  agent?: ChatAgent | null;
  timeline?: TimelineActions;
  interlocutor?: ChatInterlocutor | null;
  /** Quien atiende desde esta pantalla, aunque aún no haya respondido. */
  who?: string | null;
}

interface Props {
  chat: DockChat;
  tenantLabel: string;
  variant?: "dock" | "sheet";
  onClose: () => void;
  onOpenFullChat: () => void;
  onOpenSettings: () => void;
  onRevealMobileBody?: () => void;
  onNewChat?: () => void;
  /** PULGAR_V1 - dónde va la caja de escribir cuando vive fuera del chat, siempre a la vista. */
  pie?: HTMLElement | null;
}

export default function SidebarChat({
  chat,
  variant = "dock",
  onClose,
  onOpenFullChat,
  onOpenSettings,
  onRevealMobileBody,
  onNewChat,
  pie,
}: Props) {
  const [selectedCall, setCall] = useState<{ thread: string | null; mode: MobileCallMode; report?: MobileCallReport } | null>(null);
  const [notes, setNotes] = useState<{ thread: string | null; after: number; note: AudioNote }[]>([]);
  const [reports, setReports] = useState<{ thread: string | null; report: MobileCallReport }[]>([]);
  const [seed, setSeed] = useState("");
  const views = useChatViews(chat.threadId, chat.streaming, chat.messages, setSeed);
  const starts = useMemo(() => pieceStarts(chat.agent ?? null, chat.messages), [chat.agent, chat.messages]);
  const before = <AgentTimeline agent={chat.agent ?? null} threadId={chat.threadId} {...(chat.timeline ? { actions: chat.timeline } : {})} />;
  const suelta = pie !== undefined, nombre = chat.who ?? chat.interlocutor?.name ?? "LAIA";
  // Lo que otra pantalla dejó escrito aparece en la caja, sin enviarse.
  useEffect(() => { if (!suelta) return; const take = () => { const text = takeDraft(); if (text) setSeed(text); }; take(); return onDraft(take); }, [suelta]);
  const mounted = useRef(false);
  const urls = useRef<string[]>([]);
  const callTrigger = useRef<HTMLElement | null>(null);
  const threadRef = useRef(chat.threadId);
  threadRef.current = chat.threadId;
  const bodyRef = useRef<HTMLDivElement>(null);
  const call = selectedCall?.thread === chat.threadId ? selectedCall : null;

  useEffect(() => {
    setCall((current) => current?.thread === chat.threadId ? current : null);
  }, [chat.threadId]);

  useEffect(() => {
    const node = bodyRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [notes.length, reports.length, call]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      urls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const multimodal = {
    onCall: (mode: MobileCallMode) => {
      callTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      onRevealMobileBody?.();
      setCall({ thread: chat.threadId, mode });
    },
    onNote: (blob: Blob, seconds: number) => {
      if (!mounted.current || threadRef.current !== chat.threadId) return;
      const id = crypto.randomUUID();
      const url = URL.createObjectURL(blob);
      urls.current.push(url);
      const extension = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
      setNotes((previous) => [...previous, { thread: chat.threadId, after: chat.messages.length, note: { id, blob, url, seconds, name: `nota-de-voz-${id}.${extension}` } }]);
      onRevealMobileBody?.();
    },
  };
  // CODE_WORK_UI_V1 - trabajos de codigo encargados desde este chat.
  const codeWork = useCodeWork();
  const threadNotes = notes.filter(({ thread }) => thread === chat.threadId);
  const threadReports = reports.filter(({ thread }) => thread === chat.threadId);
  const hasLocalEntries = threadNotes.length > 0 || threadReports.length > 0;

  const footer = (
    <div className="side-chat-foot" hidden={Boolean(call)}>
      {chat.interlocutor && <TransversalInbox />}
      {chat.interlocutor && <InterlocutorLine interlocutor={chat.interlocutor} streaming={chat.streaming} />}
      <CodeWorkDock items={codeWork.items} busy={codeWork.busy} error={codeWork.error} onDecide={codeWork.decide} />
      <ChatInput
        seed={seed} onSeedConsumed={() => setSeed("")} {...(suelta ? { placeholder: txt("Escribe a {app}", { app: nombre }) } : {})}
        {...(codeWork.enabled ? { onDelegateCode: codeWork.delegate } : {})}
        multimodal={multimodal}
        onSend={(text, attachment) => {
                onRevealMobileBody?.();
          return chat.send(text, attachment);
        }}
        onCancel={chat.cancel}
        streaming={chat.streaming}
        sendDisabled={chat.sendDisabled}
        historyBlocked={chat.historyBlocked}
        threadId={chat.threadId}
      />
    </div>
  );

  return (
    <section className={`side-chat minimal-side-chat ${variant === "sheet" ? "sheet" : ""}`} aria-label={txt("Chat con tu agente")}>
      {/* MOBILE_SHEET_V2 - en la hoja los controles viven en la fila del tirador. */}
      {variant === "dock" && (
      <header className="side-chat-head">
        <div className="side-chat-identity">
          <div><b>{chat.who ?? chat.interlocutor?.name ?? txt("Chat")}</b></div>
        </div>
        <div className="side-chat-actions">
          {onNewChat && <button type="button" className="side-chat-icon" onClick={onNewChat} title={txt("Nuevo chat")} aria-label={txt("Nuevo chat")}>
            <SquarePen size={15} />
          </button>}
          <button type="button" className="side-chat-icon" onClick={onOpenSettings} title={txt("Ajustes")} aria-label={txt("Ajustes")}>
            <Settings size={15} />
          </button>
          <button
            type="button"
            className="side-chat-icon"
            onClick={onOpenFullChat}
            title={txt("Abrir chat completo")}
            aria-label={txt("Abrir chat completo")}
          >
            <Maximize2 size={14} />
          </button>
          <button
            type="button"
            className="side-chat-icon"
            onClick={onClose}
            title={txt("Cerrar chat lateral")}
            aria-label={txt("Cerrar chat lateral")}
          >
            <PanelLeftClose size={15} />
          </button>
        </div>
      </header>
      )}

      {call && (
        <MobileChatCall
          mode={call.mode}
          initialReport={call.report}
          onExpand={onRevealMobileBody}
          onReport={(report) => {
            setReports((previous) => [...previous, { thread: chat.threadId, report }]);
            onRevealMobileBody?.();
          }}
          onClose={() => {
            setCall(null);
            requestAnimationFrame(() => callTrigger.current?.focus({ preventScroll: true }));
          }}
        />
      )}
      <div className="side-chat-body" ref={bodyRef} hidden={Boolean(call)}>
        {chat.messages.length === 0 && !hasLocalEntries ? (
          <div className="side-chat-empty"><BrandMark size={60} /><b>{chat.who ?? chat.interlocutor?.name ?? "LAIA"}</b>{before}</div>
        ) : (
          <MessageListUX
            key={chat.threadId ?? "no-thread"}
            scroller={bodyRef}
            responseRevisions={chat.responseRevisions}
            onEdit={chat.editResponse}
            messages={chat.messages}
            streaming={chat.streaming}
            streamBuf={chat.streamBuf}
            tools={chat.tools}
            afterMessages={<><MemoryDoubts threadId={chat.threadId} streaming={chat.streaming} person={talkingTo(undefined, chat.interlocutor?.name)} /></>}
            afterMessage={(index, settled) => <>{views.after(index, settled)}<PieceBreak text={starts.get(index + 1)} />{hasLocalEntries && threadNotes.filter(({ after }) => after === index + 1).map(({ note }) => <MobileAudioNote key={note.id} note={note} />)}</>}
            dressed={views.ready}
            meanwhile={{ cards: views.waiting, person: talkingTo(undefined, chat.interlocutor?.name) }}
            beforeMessages={<>{before}{threadNotes.filter(({ after }) => after === 0 || after > chat.messages.length).map(({ note }) => <MobileAudioNote key={note.id} note={note} />)}</>}
          />
        )}
        {threadReports.map(({ report }) => (
          <button className="mobile-chat-report-link" type="button" key={report.id} onClick={(event) => {
            callTrigger.current = event.currentTarget;
            onRevealMobileBody?.();
            setCall({ thread: chat.threadId, mode: report.mode, report });
          }}>{txt("Ver informe de la")}{" "}{report.mode === "video" ? txt("videollamada") : txt("conversación por voz")}</button>
        ))}
        {chat.error && <ChatErrorNotice error={chat.error} blocked={Boolean(chat.sendDisabled)} className="chat-error" onRetry={chat.retry} onReopen={chat.reopen} />}
      </div>

      {suelta ? pie && createPortal(footer, pie) : footer}
    </section>
  );
}
