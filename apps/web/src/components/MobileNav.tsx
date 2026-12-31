// MOBILE_NAV_V1 - barra inferior con nombres para los destinos diarios. El botón
// central abre el chat con LAIA y sustituye en móvil al botón flotante; conserva
// la clase `chat-fab` porque es el mismo control (foco, pruebas y hoja inferior).
import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import { BrandMark } from "./BrandMark";
import { House, LayoutGrid, ListChecks, MessageCircle } from "lucide-react";
import type { AppView } from "./SidebarV2";
import { txt } from "../i18n";

interface Props {
  activeView: AppView;
  chatOpen: boolean;
  /** La conversación completa ya está en pantalla: el botón solo lleva el foco a ella. */
  chatVisible: boolean;
  chatRef: Ref<HTMLButtonElement>;
  onSelectView: (view: AppView) => void;
  onToggleChat: () => void;
  /** Quien atiende el chat desde esta pantalla. */
  name?: string;
  /** JOYSTICK_V1 - arrastre desde el botón de LAIA: arriba, abajo, izquierda o derecha. */
  onJoystick?: (direction: JoystickDirection) => void;
}

export type JoystickDirection = "up" | "down" | "left" | "right";

/** Distancia mínima (px) para que el arrastre cuente como gesto y no como toque. */
const JOYSTICK_THRESHOLD = 34;
/** Recorrido visible del logo bajo el dedo: se mueve un poco, sin despegarse. */
const JOYSTICK_TRAVEL = 14;

function useJoystick(onJoystick?: (direction: JoystickDirection) => void) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const fired = useRef(false);
  const orb = useRef<HTMLSpanElement>(null);
  const move = (dx: number, dy: number, animate: boolean) => {
    const el = orb.current; if (!el) return;
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, len / JOYSTICK_THRESHOLD) * JOYSTICK_TRAVEL / len;
    el.style.transition = animate ? "transform .22s cubic-bezier(.2,.9,.3,1.3)" : "none";
    el.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  };
  const end = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const s = start.current; start.current = null; move(0, 0, true);
    if (!s || s.id !== event.pointerId || !onJoystick) return;
    const dx = event.clientX - s.x, dy = event.clientY - s.y;
    if (Math.hypot(dx, dy) < JOYSTICK_THRESHOLD) return;
    fired.current = true;
    const direction: JoystickDirection = Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? "up" : "down") : (dx < 0 ? "left" : "right");
    navigator.vibrate?.(12);
    onJoystick(direction);
  };
  return {
    orb,
    /** true si el último toque fue un gesto: el clic que le sigue se ignora. */
    consumeGesture: () => { const g = fired.current; fired.current = false; return g; },
    handlers: onJoystick ? {
      onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
        fired.current = false;
        start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      },
      onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => {
        const s = start.current; if (!s || s.id !== event.pointerId) return;
        move(event.clientX - s.x, event.clientY - s.y, false);
      },
      onPointerUp: end,
      onPointerCancel: (event: ReactPointerEvent<HTMLButtonElement>) => { start.current = null; move(0, 0, true); void event; },
    } : {},
  };
}

const ITEMS = [
  { id: "today", label: txt("Inicio"), icon: House },
  { id: "apps", label: "Apps", icon: LayoutGrid },
  { id: "whatsapp", label: txt("Mensajes"), icon: MessageCircle },
  { id: "tasks", label: txt("Tareas"), icon: ListChecks },
] as const;

/** Marca <html data-keyboard> mientras se escribe en un campo de texto (teclado del móvil abierto). */
function useKeyboardFlag() {
  useEffect(() => {
    const editable = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || t.matches("textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=range])"));
    // Al tocar un botón, el campo pierde el foco antes de que el toque termine. Si la barra
    // volviera en ese instante, empujaría el botón bajo el dedo y el toque se perdería.
    let back = 0;
    const on = (e: FocusEvent) => { if (!editable(e.target)) return; clearTimeout(back); document.documentElement.setAttribute("data-keyboard", ""); };
    const off = (e: FocusEvent) => { if (!editable(e.target) || editable(e.relatedTarget)) return; clearTimeout(back); back = window.setTimeout(() => document.documentElement.removeAttribute("data-keyboard"), 180); };
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => { clearTimeout(back); document.removeEventListener("focusin", on); document.removeEventListener("focusout", off); document.documentElement.removeAttribute("data-keyboard"); };
  }, []);
}

export default function MobileNav({ activeView, chatOpen, chatVisible, chatRef, onSelectView, onToggleChat, onJoystick, name = "LAIA" }: Props) {
  useKeyboardFlag();
  const joystick = useJoystick(onJoystick);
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
    <nav className="mnav" aria-label={txt("Navegación principal")}>
      {ITEMS.slice(0, 2).map(item)}
      <button
        type="button"
        ref={chatRef}
        className={chatOpen ? "mnav-laia" : "mnav-laia chat-fab"}
        onClick={() => { if (!joystick.consumeGesture()) onToggleChat(); }}
        {...joystick.handlers}
        style={onJoystick ? { touchAction: "none" } : undefined}
        aria-label={chatOpen ? txt("Cerrar chat con {nombre}", { nombre: name }) : chatVisible ? txt("Escribir a {nombre}", { nombre: name }) : txt("Hablar con {nombre}", { nombre: name })}
        aria-expanded={chatVisible ? undefined : chatOpen}
        aria-current={chatVisible ? "page" : undefined}
      >
        <span className="mnav-orb" ref={joystick.orb}>{/* Una foto se arrastra y se come el gesto del botón. */}<BrandMark size={26} casa /></span>
        <span>{name}</span>
      </button>
      {ITEMS.slice(2).map(item)}
    </nav>
  );
}
