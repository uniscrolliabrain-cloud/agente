import { useState } from "react";
import ChatNavigationAnchor from "./ChatNavigationAnchor";
import { CognitionTimeline } from "./chat/CognitionTimeline";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import SuggestionChips from "./SuggestionChips";
import RoleSelector from "./RoleSelector";
import PersonaSelector from "./PersonaSelector";
import type { ChatAttachment, ChatMessage } from "../types/api";
import type { ToolCall } from "../lib/toolsReducer";
import { uploadFile } from "../api/files";
import ChatPanelUX from "./chat-ux-v2/ChatPanelUX";
import type { ChatInterlocutor } from "../transversal/InterlocutorLine";
import { ChatUXFrame } from "./chat-ux-v2/ChatUXFrame";

// CHAT_UX_V2_SWITCH - la composición nueva queda activa salvo que se pida lo
// contrario en build. No cambia ningún contrato: usa el mismo `chat` real.
const USE_CHAT_UX_V2 = import.meta.env.VITE_CHAT_UX_V2 !== "false";

async function uploadForChat(file: File): Promise<ChatAttachment> {
  const uploaded = await uploadFile(file);
  return { id: uploaded.id, name: uploaded.name, size: uploaded.size };
}

interface ChatState {
  navigationContext?: import("../api/chat").ChatNavigationContext;
  lastTurnNavigation?: {context: import("../api/chat").ChatNavigationContext; messageId:string} | null;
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
  send: (text: string) => void;
  cancel: () => void;
  threadId: string | null;
  interlocutor?: ChatInterlocutor | null;
}

interface Props {
  chat: ChatState;
  /** Nombre de la persona para el saludo de la portada. */
  userName?: string;
}

function greetingFor(name?: string): string {
  const hour = new Date().getHours();
  const salutation = hour < 6 || hour >= 21 ? "Buenas noches" : hour < 13 ? "Buenos días" : "Buenas tardes";
  const firstName = (name ?? "").trim().split(" ")[0];
  return firstName ? `${salutation}, ${firstName}` : salutation;
}

const CHIPS_DEFAULT = [
  { id: "resumen", label: "Resumen de mi negocio", prompt: "Dame un resumen de mi negocio." },
  { id: "email", label: "Redactar un email", prompt: "Redacta un email profesional." },
  { id: "doc", label: "Analizar un documento", prompt: "Analiza el ultimo documento que he subido." },
];

// FIX_11_G_CHIPS_BY_ROLE_V1 - chips contextuales por rol.
const CHIPS_BY_ROLE: Record<string, { id: string; label: string; prompt: string }[]> = {
  legal: [
    { id: "clausula", label: "Revisar una clausula", prompt: "Revisa la clausula del ultimo contrato." },
    { id: "riesgo", label: "Analizar riesgo legal", prompt: "Analiza los riesgos legales del ultimo documento." },
    { id: "resumen", label: "Resumen de mi negocio", prompt: "Dame un resumen de mi negocio." },
  ],
  finanzas: [
    { id: "gastos", label: "Resumen de gastos", prompt: "Dame un resumen de gastos del mes." },
    { id: "factura", label: "Revisar una factura", prompt: "Revisa la ultima factura que he subido." },
    { id: "email", label: "Redactar un email", prompt: "Redacta un email profesional." },
  ],
  comercial: [
    { id: "lead", label: "Analizar un lead", prompt: "Analiza el ultimo lead que ha entrado." },
    { id: "propuesta", label: "Preparar propuesta", prompt: "Prepara una propuesta comercial." },
    { id: "email", label: "Redactar un email", prompt: "Redacta un email profesional." },
  ],
  marketing: [
    { id: "campana", label: "Resumen de campana", prompt: "Dame un resumen de la ultima campana." },
    { id: "post", label: "Preparar un post", prompt: "Prepara un post para redes." },
    { id: "doc", label: "Analizar un documento", prompt: "Analiza el ultimo documento que he subido." },
  ],
};

export default function ChatPanel({ chat, userName }: Props) {
  const [seed, setSeed] = useState("");
  const isEmpty = chat.messages.length === 0 && !chat.streaming;

  if (USE_CHAT_UX_V2) {
    return (
      <ChatUXFrame>
        <ChatNavigationAnchor current={chat.navigationContext} sent={chat.lastTurnNavigation?.context} />
        <ChatPanelUX chat={chat} upload={uploadForChat} {...(userName ? { userName } : {})} />
      </ChatUXFrame>
    );
  }

  if (isEmpty) {
    return (
      <div className="v2-home">
        <ChatNavigationAnchor current={chat.navigationContext} sent={chat.lastTurnNavigation?.context} />
        <div className="v2-greeting">✦ {greetingFor(userName)}</div>
        <h1 className="v2-hero-title">¿En qué te ayudo hoy?</h1>
        <ChatInput
          onSend={chat.send}
          onCancel={chat.cancel}
          streaming={chat.streaming}
          sendDisabled={chat.sendDisabled}
          seed={seed}
          onSeedConsumed={() => setSeed("")}
        />
        <SuggestionChips chips={chat.roleId ? (CHIPS_BY_ROLE[chat.roleId] ?? CHIPS_DEFAULT) : CHIPS_DEFAULT} onSelect={(p) => setSeed(p)} /> {/* FIX_11_G_CHIPS_BY_ROLE_V1 */}
      </div>
    );
  }

  return (
    <div className="v2-conv">
      <ChatNavigationAnchor current={chat.navigationContext} sent={chat.lastTurnNavigation?.context} />
      <PersonaSelector value={chat.personaId} onChange={chat.setPersonaId} />
      <RoleSelector value={chat.roleId} onChange={chat.setRoleId} />
      <MessageList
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
          seed=""
          onSeedConsumed={() => {}}
        />
      </div>
    </div>
  );
}