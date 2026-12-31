import type { ResponseRevisionSeries } from "../api/threads";
import { txt } from "../i18n";
import type { ResponseEdit } from "./chat/InlineResponseEditor";
import { useState } from "react";
import { CognitionTimeline } from "./chat/CognitionTimeline";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import SuggestionChips from "./SuggestionChips";
import RoleSelector from "./RoleSelector";
import PersonaSelector from "./PersonaSelector";
import type { ChatAttachment, ChatMessage } from "../types/api";
import type { ToolCall } from "../lib/toolsReducer";
import { uploadForChat } from "../lib/chat-photo";
import ChatPanelUX from "./chat-ux-v2/ChatPanelUX";
import type { ChatInterlocutor } from "../transversal/InterlocutorLine";
import { ChatUXFrame } from "./chat-ux-v2/ChatUXFrame";

// CHAT_UX_V2_SWITCH - la composición nueva queda activa salvo que se pida lo
// contrario en build. No cambia ningún contrato: usa el mismo `chat` real.
const USE_CHAT_UX_V2 = import.meta.env.VITE_CHAT_UX_V2 !== "false";

interface ChatState {
  roleId?: string;
  setRoleId?: (id: string | undefined) => void;
  personaId?: string;
  setPersonaId?: (id: string | undefined) => void;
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
  threadId: string | null;
  interlocutor?: ChatInterlocutor | null;
  who?: string | null;
}

interface Props {
  chat: ChatState;
  /** Nombre de la persona para el saludo de la portada. */
  userName?: string;
}

function greetingFor(name?: string): string {
  const hour = new Date().getHours();
  const salutation = hour < 6 || hour >= 21 ? txt("Buenas noches") : hour < 13 ? txt("Buenos días") : txt("Buenas tardes");
  const firstName = (name ?? "").trim().split(" ")[0];
  return firstName ? `${salutation}, ${firstName}` : salutation;
}

const CHIPS_DEFAULT = [
  { id: "resumen", label: txt("Resumen de mi negocio"), prompt: txt("Dame un resumen de mi negocio.") },
  { id: "email", label: txt("Redactar un email"), prompt: txt("Redacta un email profesional.") },
  { id: "doc", label: txt("Analizar un documento"), prompt: txt("Analiza el ultimo documento que he subido.") },
];

// FIX_11_G_CHIPS_BY_ROLE_V1 - chips contextuales por rol.
const CHIPS_BY_ROLE: Record<string, { id: string; label: string; prompt: string }[]> = {
  legal: [
    { id: "clausula", label: txt("Revisar una clausula"), prompt: txt("Revisa la clausula del ultimo contrato.") },
    { id: "riesgo", label: txt("Analizar riesgo legal"), prompt: txt("Analiza los riesgos legales del ultimo documento.") },
    { id: "resumen", label: txt("Resumen de mi negocio"), prompt: txt("Dame un resumen de mi negocio.") },
  ],
  finanzas: [
    { id: "gastos", label: txt("Resumen de gastos"), prompt: txt("Dame un resumen de gastos del mes.") },
    { id: "factura", label: txt("Revisar una factura"), prompt: txt("Revisa la ultima factura que he subido.") },
    { id: "email", label: txt("Redactar un email"), prompt: txt("Redacta un email profesional.") },
  ],
  comercial: [
    { id: "lead", label: txt("Analizar un lead"), prompt: txt("Analiza el ultimo lead que ha entrado.") },
    { id: "propuesta", label: txt("Preparar propuesta"), prompt: txt("Prepara una propuesta comercial.") },
    { id: "email", label: txt("Redactar un email"), prompt: txt("Redacta un email profesional.") },
  ],
  marketing: [
    { id: "campana", label: txt("Resumen de campana"), prompt: txt("Dame un resumen de la ultima campana.") },
    { id: "post", label: txt("Preparar un post"), prompt: txt("Prepara un post para redes.") },
    { id: "doc", label: txt("Analizar un documento"), prompt: txt("Analiza el ultimo documento que he subido.") },
  ],
};

export default function ChatPanel({ chat, userName }: Props) {
  const [seed, setSeed] = useState("");
  const isEmpty = chat.messages.length === 0 && !chat.streaming;

  if (USE_CHAT_UX_V2) {
    return (
      <ChatUXFrame>
        <ChatPanelUX chat={chat} upload={uploadForChat} {...(userName ? { userName } : {})} />
      </ChatUXFrame>
    );
  }

  if (isEmpty) {
    return (
      <div className="v2-home">
        <div className="v2-greeting">✦ {greetingFor(userName)}</div>
        <h1 className="v2-hero-title">{txt("¿En qué te ayudo hoy?")}</h1>
        <ChatInput
          onSend={chat.send}
          onCancel={chat.cancel}
          streaming={chat.streaming}
          sendDisabled={chat.sendDisabled}
          historyBlocked={chat.historyBlocked}
          seed={seed}
          onSeedConsumed={() => setSeed("")}
        />
        <SuggestionChips chips={chat.roleId ? (CHIPS_BY_ROLE[chat.roleId] ?? CHIPS_DEFAULT) : CHIPS_DEFAULT} onSelect={(p) => setSeed(p)} /> {/* FIX_11_G_CHIPS_BY_ROLE_V1 */}
      </div>
    );
  }

  return (
    <div className="v2-conv">
      <PersonaSelector value={chat.personaId} onChange={chat.setPersonaId} />
      <RoleSelector value={chat.roleId} onChange={chat.setRoleId} />
      <MessageList
        responseRevisions={chat.responseRevisions}
        onEdit={chat.editResponse}
        messages={chat.messages}
        streaming={chat.streaming}
        streamBuf={chat.streamBuf}
        tools={chat.tools}
      />
      <CognitionTimeline refreshKey={`${chat.threadId}:${chat.messages.length}:${chat.streaming}`} />
      <div className="v2-conv-input">
        <ChatInput
          onSend={chat.send}
          onCancel={chat.cancel}
          streaming={chat.streaming}
          sendDisabled={chat.sendDisabled}
          historyBlocked={chat.historyBlocked}
          seed=""
          onSeedConsumed={() => {}}
        />
      </div>
    </div>
  );
}