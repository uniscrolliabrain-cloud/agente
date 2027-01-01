// CHAT_UX_V2_PANEL - estructura de ChatPanel.tsx (main d7260009).
// Conserva saludo, titular, lista y compositor; chips por rol, selectores,
// procedimientos y timeline viven en ChatOptions. El compositor es un unico nodo estable en ambas fases: no se
// remonta, no pierde borrador ni foco, y se desplaza con continuidad espacial
// (FLIP) al pasar de portada a conversacion. Sin cambios de contrato.
import type { ResponseRevisionSeries } from "../../api/threads";
import type { ResponseEdit } from "../chat/InlineResponseEditor";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { onDraft, takeDraft } from "../../lib/app-bridge";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import type { ToolCall } from "../../lib/toolsReducer";
import type { ChatAttachment, ChatMessage } from "../../types/api";
import { BrandMark } from "../BrandMark";
import ChatErrorNotice from "../ChatErrorNotice";
import ChatComposerUX from "./ChatComposerUX";
import ChatOptions from "./ChatOptions";
import MessageListUX from "./MessageListUX";
import { talkingTo, useChatViews } from "../../product/composition/ChatViews";
import { MemoryDoubts } from "../../workspaces/agenda-v1/MemoryDoubts";
import CodeWorkDock from "../code-work/CodeWorkDock";
import type { ChatAgent } from "../../../../../packages/domain/src/agent-timeline";
import { AgentTimeline, PieceBreak, pieceStarts, type TimelineActions } from "../chat/AgentTimeline";
import { useCodeWork } from "../code-work/useCodeWork";
import { InterlocutorLine, type ChatInterlocutor } from "../../transversal/InterlocutorLine";
import TransversalInbox from "../../transversal/TransversalInbox";

import { txt } from "../../i18n";
export interface ChatUXState {
  responseRevisions?: ResponseRevisionSeries[];
  editResponse?: (edit: ResponseEdit) => Promise<void>;
  roleId?: string;
  setRoleId?: (id: string | undefined) => void;
  personaId?: string;
  setPersonaId?: (id: string | undefined) => void;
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
  /** Presente si repetir la última petición es seguro. */
  retry?: () => void;
  threadId: string | null;
  agent?: ChatAgent | null;
  timeline?: TimelineActions;
  interlocutor?: ChatInterlocutor | null;
  /** Quien atiende desde esta pantalla, aunque aún no haya respondido. */
  who?: string | null;
}

interface Props {
  chat: ChatUXState;
  userName?: string;
  upload: (file: File) => Promise<ChatAttachment>;
}

function greetingFor(name?: string): string {
  const hour = new Date().getHours();
  const salutation = hour < 6 || hour >= 21 ? txt("Buenas noches") : hour < 13 ? txt("Buenos días") : txt("Buenas tardes");
  const firstName = (name ?? "").trim().split(" ")[0];
  return firstName ? `${salutation}, ${firstName}` : salutation;
}

export default function ChatPanelUX({ chat, userName, upload }: Props) {
  const [seed, setSeed] = useState("");
  // PUENTE_APP_V1 - lo que otra pantalla dejó escrito aparece en el cajón, sin enviarse.
  useEffect(() => { const take = () => { const text = takeDraft(); if (text) setSeed(text); }; take(); return onDraft(take); }, []);
  // CODE_WORK_UI_V1 - trabajos de codigo encargados desde este chat.
  const codeWork = useCodeWork();
  const views = useChatViews(chat.threadId, chat.streaming, chat.messages, setSeed);
  const starts = useMemo(() => pieceStarts(chat.agent ?? null, chat.messages), [chat.agent, chat.messages]);
  const before = <AgentTimeline agent={chat.agent ?? null} threadId={chat.threadId} {...(chat.timeline ? { actions: chat.timeline } : {})} />;
  const isEmpty = chat.messages.length === 0 && !chat.streaming;
  const phase = isEmpty ? "home" : "conv";
  const reduced = useReducedMotion();
  const dockRef = useRef<HTMLDivElement>(null);
  const lastRect = useRef<DOMRect | null>(null);
  const lastPhase = useRef(phase);
  const [seeded] = useState(chat.messages.length > 0);

  // Continuidad portada -> conversacion: medimos el compositor y lo llevamos
  // desde su posicion central con una animacion breve. Si no hay soporte o se
  // prefiere menos movimiento, no se anima nada.
  useLayoutEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (lastPhase.current !== phase && lastRect.current && !reduced) {
      const delta = lastRect.current.top - rect.top;
      if (Math.abs(delta) > 8 && typeof el.animate === "function") {
        el.animate([{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }], {
          duration: 560,
          easing: "cubic-bezier(.22,1,.36,1)",
        });
      }
    }
    lastRect.current = rect;
    lastPhase.current = phase;
  }, [phase, reduced]);


  return (
    <div className="cux-stage" data-phase={phase}>
      <ChatOptions chat={chat} onIdea={setSeed} />
      {isEmpty && (
        <header className="cux-home" data-enter="true">
          <BrandMark size={92} />
          <h1 className="v2-hero-title cux-title">{chat.who ?? chat.interlocutor?.name ?? "LAIA"}</h1>
          <p>{greetingFor(userName)}</p>
        </header>
      )}
      {isEmpty && before}

      {!isEmpty && (
        <MessageListUX
          key={chat.threadId ?? "no-thread"}
          messages={chat.messages}
          responseRevisions={chat.responseRevisions}
          onEdit={chat.editResponse}
          streaming={chat.streaming}
          streamBuf={chat.streamBuf}
          tools={chat.tools}
          seeded={seeded}
          beforeMessages={before}
          afterMessage={(index, settled) => <>{views.after(index, settled)}<PieceBreak text={starts.get(index + 1)} /></>}
          dressed={views.ready}
          meanwhile={{ cards: views.waiting, person: talkingTo(chat.personaId, chat.interlocutor?.name) }}
          afterMessages={<><MemoryDoubts threadId={chat.threadId} streaming={chat.streaming} person={talkingTo(chat.personaId, chat.interlocutor?.name)} /></>}
        />
      )}

      {chat.interlocutor && !isEmpty && (
        <InterlocutorLine interlocutor={chat.interlocutor} streaming={chat.streaming} />
      )}


      <div className="cux-dock" ref={dockRef} data-phase={phase}>
        {chat.error && <ChatErrorNotice error={chat.error} blocked={Boolean(chat.sendDisabled)} className="cux-chat-error" onRetry={chat.retry} onReopen={chat.reopen} />}
        {chat.interlocutor && <TransversalInbox />}
        <CodeWorkDock items={codeWork.items} busy={codeWork.busy} error={codeWork.error} onDecide={codeWork.decide} />
        <ChatComposerUX
          {...(codeWork.enabled ? { onDelegateCode: codeWork.delegate } : {})}
          onSend={chat.send}
          onCancel={chat.cancel}
          streaming={chat.streaming}
          sendDisabled={chat.sendDisabled}
          historyBlocked={chat.historyBlocked}
          threadId={chat.threadId}
          seed={seed}
          onSeedConsumed={() => setSeed("")}
          upload={upload}
        />
      </div>
    </div>
  );
}
