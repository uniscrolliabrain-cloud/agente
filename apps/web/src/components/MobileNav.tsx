// MOBILE_NAV_V1 - barra inferior con nombres para los destinos diarios. El botón
// central abre el chat con LAIA y sustituye en móvil al botón flotante; conserva
// la clase `chat-fab` porque es el mismo control (foco, pruebas y hoja inferior).
import { useEffect, type Ref } from "react";
import { BrandMark } from "./BrandMark";
import { House, LayoutGrid, ListChecks, MessageCircle } from "lucide-react";
import type { AppView } from "./SidebarV2";

interface Props {
  activeView: AppView;
  chatOpen: boolean;
  /** La conversación completa ya está en pantalla: el botón solo lleva el foco a ella. */
  chatVisible: boolean;
  chatRef: Ref<HTMLButtonElement>;
  onSelectView: (view: AppView) => void;
  onToggleChat: () => void;
}

const ITEMS = [
  { id: "today", label: "Inicio", icon: House },
  { id: "apps", label: "Apps", icon: LayoutGrid },
  { id: "whatsapp", label: "Mensajes", icon: MessageCircle },
  { id: "tasks", label: "Tareas", icon: ListChecks },
] as const;

/** Marca <html data-keyboard> mientras se escribe en un campo de texto (teclado del móvil abierto). */
function useKeyboardFlag() {
  useEffect(() => {
    const editable = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || t.matches("textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=range])"));
    const on = (e: FocusEvent) => { if (editable(e.target)) document.documentElement.setAttribute("data-keyboard", ""); };
    const off = (e: FocusEvent) => { if (editable(e.target) && !editable(e.relatedTarget)) document.documentElement.removeAttribute("data-keyboard"); };
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => { document.removeEventListener("focusin", on); document.removeEventListener("focusout", off); document.documentElement.removeAttribute("data-keyboard"); };
  }, []);
}

export default function MobileNav({ activeView, chatOpen, chatVisible, chatRef, onSelectView, onToggleChat }: Props) {
  useKeyboardFlag();
  const item = ({ id, label, icon: Icon }: (typeof ITEMS)[number]) => (
    <button
      key={id}
      type="button"
      className="mnav-item"
      aria-current={activeView === id ? "page" : undefined}
      onClick={() => onSelectView(id)}
    >
      <Icon size={23} strokeWidth={1.9} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
  return (
    <nav className="mnav" aria-label="Navegación principal">
      {ITEMS.slice(0, 2).map(item)}
      <button
        type="button"
        ref={chatRef}
        className={chatOpen ? "mnav-laia" : "mnav-laia chat-fab"}
        onClick={onToggleChat}
        aria-label={chatOpen ? "Cerrar chat con LAIA" : chatVisible ? "Escribir a LAIA" : "Hablar con LAIA"}
        aria-expanded={chatVisible ? undefined : chatOpen}
        aria-current={chatVisible ? "page" : undefined}
      >
        <span className="mnav-orb" data-tone={chatVisible || chatOpen ? "ink" : "mute"}><BrandMark size={26} tone={chatVisible || chatOpen ? "ink" : "mute"} /></span>
        <span>LAIA</span>
      </button>
      {ITEMS.slice(2).map(item)}
    </nav>
  );
}
