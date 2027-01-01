// CHAT_OPTIONS_V1 - la conversación queda limpia y nada se pierde: profesionales,
// rol, ideas, procedimientos y análisis siguen aquí, en un menú que se abre al pedirlo.
import { useState } from "react";
import { txt } from "../../i18n";
import { SlidersHorizontal } from "lucide-react";
import { CognitionTimeline } from "../chat/CognitionTimeline";
import PersonaSelector from "../PersonaSelector";
import RoleSelector from "../RoleSelector";
import SuggestionChips from "../SuggestionChips";
import SopCatalogChip from "./SopCatalogChip";
import { CHIPS_BY_ROLE, CHIPS_DEFAULT, SIDE_CHAT_IDEAS } from "./content";
import type { ChatUXState } from "./ChatPanelUX";

export default function ChatOptions({ chat, onIdea }: { chat: ChatUXState; onIdea: (prompt: string) => void }) {
  const [open, setOpen] = useState(false);
  const chips = chat.roleId ? (CHIPS_BY_ROLE[chat.roleId] ?? CHIPS_DEFAULT) : CHIPS_DEFAULT;
  return (
    <details
      className="cux-options"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        setOpen(false);
        event.currentTarget.querySelector("summary")?.focus();
      }}
    >
      <summary><SlidersHorizontal size={17} aria-hidden="true" /> {" "}{txt("Opciones")}</summary>
      {open && (
        <div className="cux-options-body">
          <PersonaSelector value={chat.personaId} governed={Boolean(chat.interlocutor)} onChange={chat.streaming ? undefined : chat.setPersonaId} />
          <RoleSelector value={chat.roleId} onChange={chat.streaming ? undefined : chat.setRoleId} />
          <p className="cux-options-label">{txt("Ideas para empezar")}</p>
          <SuggestionChips chips={[...SIDE_CHAT_IDEAS, ...chips]} onSelect={(prompt) => { onIdea(prompt); setOpen(false); }} />
          <SopCatalogChip disabled={chat.streaming} />
          <CognitionTimeline refreshKey={`${chat.threadId}:${chat.messages.length}:${chat.streaming}`} />
        </div>
      )}
    </details>
  );
}
