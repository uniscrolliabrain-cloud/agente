// CHAT_UX_V2_PANEL - estructura de ChatPanel.tsx (main d7260009).
// Conserva saludo, titular, chips por rol, selector, timeline, lista y
// compositor. El compositor es un unico nodo estable en ambas fases: no se
// remonta, no pierde borrador ni foco, y se desplaza con continuidad espacial
// (FLIP) al pasar de portada a conversacion. Sin cambios de contrato.
import { useLayoutEffect, useRef, useState } from "react";
import SuggestionChips from "../../components/SuggestionChips";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import type { ToolCall } from "../../lib/toolsReducer";
import type { ChatAttachment, ChatMessage } from "../../types/api";
import ChatComposerUX from "./ChatComposerUX";
import { CognitionTimeline } from "../chat/CognitionTimeline";
import RoleSelector from "../RoleSelector";
import PersonaSelector from "../PersonaSelector";
import { CHIPS_BY_ROLE, CHIPS_DEFAULT } from "./content";
import MessageListUX from "./MessageListUX";
import CodeWorkDock from "../code-work/CodeWorkDock";
import { useCodeWork } from "../code-work/useCodeWork";
import { InterlocutorLine, type ChatInterlocutor } from "../../transversal/InterlocutorLine";
import TransversalInbox from "../../transversal/TransversalInbox";

export interface ChatUXState {
  roleId?: string;
  setRoleId?: (id: string | undefined) => void;
  personaId?: string;
  setPersonaId?: (id: string | undefined) => void;
  messages: ChatMessage[];
  streaming: boolean;
  sendDisabled?: boolean;
  streamBuf: string;
  tools: ToolCall[];
  error: string | null;
  send: (text: string, attachment?: ChatAttachment) => void;
  cancel: () => void;
  threadId: string | null;
  interlocutor?: ChatInterlocutor | null;
}

interface Props {
  chat: ChatUXState;
  userName?: string;
  upload: (file: File) => Promise<ChatAttachment>;
}

function greetingFor(name?: string): string {
  const hour = new Date().getHours();
  const salutation = hour < 6 || hour >= 21 ? "Buenas noches" : hour < 13 ? "Buenos días" : "Buenas tardes";
  const firstName = (name ?? "").trim().split(" ")[0];
  return firstName ? `${salutation}, ${firstName}` : salutation;
}

export default function ChatPanelUX({ chat, userName, upload }: Props) {
  const [seed, setSeed] = useState("");
  // CODE_WORK_UI_V1 - trabajos de codigo encargados desde este chat.
  const codeWork = useCodeWork();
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

  const chips = chat.roleId ? (CHIPS_BY_ROLE[chat.roleId] ?? CHIPS_DEFAULT) : CHIPS_DEFAULT;

  return (
    <div className="cux-stage" data-phase={phase}>
      {isEmpty && (
        <header className="cux-home" data-enter="true">
          <div className="v2-greeting cux-greeting">✦ {greetingFor(userName)}</div>
          <h1 className="v2-hero-title cux-title">¿En qué te ayudo hoy?</h1>
          <PersonaSelector value={chat.personaId} governed={Boolean(chat.interlocutor)} onChange={chat.streaming ? undefined : chat.setPersonaId} />
        </header>
      )}

      {!isEmpty && (
        <div className="cux-conv-top">
          {chat.interlocutor ? (
            // En una conversación se pide hablando; la lista queda a mano sin tapar los mensajes.
            <details style={{ width: "100%" }}>
              <summary style={{ fontSize: 12, cursor: "pointer", color: "var(--v2-text-3)" }}>Elegir con quién hablar</summary>
              <PersonaSelector value={chat.personaId} governed onChange={chat.streaming ? undefined : chat.setPersonaId} />
              <RoleSelector value={chat.roleId} onChange={chat.streaming ? undefined : chat.setRoleId} />
            </details>
          ) : (<>
            <PersonaSelector value={chat.personaId} onChange={chat.streaming ? undefined : chat.setPersonaId} />
            <RoleSelector value={chat.roleId} onChange={chat.streaming ? undefined : chat.setRoleId} />
          </>)}
        </div>
      )}

      {chat.streaming && !chat.interlocutor && <p role="status" className="cux-chat-status">Turno en curso. El interlocutor solicitado no acredita por sí solo la autoría de la respuesta.</p>}

      {!isEmpty && (
        <MessageListUX
          key={chat.threadId ?? "no-thread"}
          messages={chat.messages}
          streaming={chat.streaming}
          streamBuf={chat.streamBuf}
          tools={chat.tools}
          seeded={seeded}
        />
      )}

      {chat.interlocutor && !isEmpty && (
        <InterlocutorLine interlocutor={chat.interlocutor} streaming={chat.streaming} />
      )}

      {!isEmpty && (
        <CognitionTimeline refreshKey={`${chat.threadId}:${chat.messages.length}:${chat.streaming}`} />
      )}

      <div className="cux-dock" ref={dockRef} data-phase={phase}>
        {chat.error && <div role="alert" className="cux-chat-error">{chat.error}</div>}
        {chat.interlocutor && <TransversalInbox />}
        <CodeWorkDock items={codeWork.items} busy={codeWork.busy} error={codeWork.error} onDecide={codeWork.decide} />
        <ChatComposerUX
          {...(codeWork.enabled ? { onDelegateCode: codeWork.delegate } : {})}
          onSend={chat.send}
          onCancel={chat.cancel}
          streaming={chat.streaming}
          sendDisabled={chat.sendDisabled}
          seed={isEmpty ? seed : ""}
          onSeedConsumed={() => setSeed("")}
          upload={upload}
        />
        {isEmpty && (
          <div className="cux-chips">
            <SuggestionChips chips={chips} onSelect={(prompt) => setSeed(prompt)} />
          </div>
        )}
      </div>
    </div>
  );
}
