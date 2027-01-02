// CHAT_OPTIONS_V1 - la conversación queda limpia y nada se pierde: profesionales,
// rol, ideas, procedimientos y análisis siguen aquí, en un menú que se abre al pedirlo.
import { useState } from "react";
import { txt } from "../../i18n";
import { Download, SlidersHorizontal } from "lucide-react";
import { exportThread } from "../../api/threads";
import { hacer } from "../../api/sala";
import { CognitionTimeline } from "../chat/CognitionTimeline";
import PersonaSelector from "../PersonaSelector";
import RoleSelector from "../RoleSelector";
import SuggestionChips from "../SuggestionChips";
import SopCatalogChip from "./SopCatalogChip";
import { CHIPS_BY_ROLE, CHIPS_DEFAULT, SIDE_CHAT_IDEAS } from "./content";
import type { ChatUXState } from "./ChatPanelUX";

export default function ChatOptions({ chat, onIdea }: { chat: ChatUXState; onIdea: (prompt: string) => void }) {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [trozo, setTrozo] = useState(false);
  const [marca, setMarca] = useState<Set<string>>(new Set());
  const [formato, setFormato] = useState<"md" | "html" | "json">("md");
  const [proyecto, setProyecto] = useState("");
  const [aviso, setAviso] = useState("");
  const chips = chat.roleId ? (CHIPS_BY_ROLE[chat.roleId] ?? CHIPS_DEFAULT) : CHIPS_DEFAULT;
  const puedeExportar = Boolean(chat.threadId && chat.messages.length > 0);
  // El mismo número que pone el servidor cuando un mensaje no tiene identificador: el de su sitio en la conversación entera.
  const exportables = chat.messages.flatMap((m, i) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim() ? [{ ...m, clave: m.id || `n${i}` }] : []);
  const elegidos = exportables.filter((m) => marca.has(m.clave)).map((m) => m.clave);
  const descargar = (r: { nombre: string; texto: string }) => {
    const type = r.nombre.endsWith(".html") ? "text/html;charset=utf-8" : r.nombre.endsWith(".json") ? "application/json;charset=utf-8" : "text/markdown;charset=utf-8";
    const url = URL.createObjectURL(new Blob([r.texto], { type }));
    const a = document.createElement("a");
    a.href = url; a.download = r.nombre; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  const exportar = async () => {
    if (!chat.threadId) return;
    setExporting(true); setExportError("");
    try {
      descargar(await exportThread(chat.threadId));
    } catch { setExportError(txt("No se ha podido preparar la conversación. Prueba otra vez.")); }
    finally { setExporting(false); }
  };
  /** Exporta solo lo marcado (o todo, si no hay nada marcado) en el formato elegido. */
  const exportarTrozo = async () => {
    if (!chat.threadId) return;
    setExporting(true); setExportError(""); setAviso("");
    try {
      descargar(await exportThread(chat.threadId, formato, elegidos.length ? elegidos : undefined));
    } catch { setExportError(txt("No se ha podido preparar el trozo. Prueba otra vez.")); }
    finally { setExporting(false); }
  };
  /** Lleva lo marcado (o toda la conversación) a un proyecto de Patrimonio. */
  const aProyecto = async () => {
    if (!chat.threadId) return;
    setExporting(true); setExportError(""); setAviso("");
    try {
      const r = await hacer<{ proyecto: { id: string; nombre: string } }>("chat_a_proyecto", {
        chat: `chat:${chat.threadId}`,
        ...(elegidos.length ? { mensajes: elegidos } : {}),
        ...(proyecto.trim() ? { nombre: proyecto.trim() } : {}),
      });
      setAviso(txt("Proyecto «{nombre}» guardado. Lo ves en Patrimonio › Mesas y mapas.", { nombre: r.proyecto.nombre }));
      setProyecto(""); setMarca(new Set());
    } catch { setExportError(txt("No se ha podido crear el proyecto. Prueba otra vez.")); }
    finally { setExporting(false); }
  };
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
          {puedeExportar && <button type="button" className="v2-composer-chip cux-sop" disabled={exporting} onClick={() => void exportar()}><Download size={16} aria-hidden="true" />{exporting ? txt("Preparando…") : txt("Exportar conversación")}</button>}
          {puedeExportar && <button type="button" className="v2-composer-chip cux-sop" aria-expanded={trozo} onClick={() => { setTrozo(!trozo); setExportError(""); setAviso(""); }}><Download size={16} aria-hidden="true" />{trozo ? txt("Cerrar el trozo") : txt("Elegir un trozo…")}</button>}
          {trozo && puedeExportar && <div className="cux-options-body">
            <p className="cux-options-label">{txt("Marca los mensajes. Sin marcar, va la conversación entera.")}</p>
            {exportables.map((m) => <label key={m.clave} className="cux-options-label"><input type="checkbox" checked={marca.has(m.clave)} onChange={(e) => setMarca((s) => { const n = new Set(s); if (e.target.checked) n.add(m.clave); else n.delete(m.clave); return n; })} /> {m.role === "user" ? txt("Tú") : txt("Agente")}: {m.content.slice(0, 80)}{m.content.length > 80 ? "…" : ""}</label>)}
            <label className="cux-options-label">{txt("Formato")} <select value={formato} onChange={(e) => setFormato(e.target.value as typeof formato)}><option value="md">Markdown</option><option value="html">{txt("Página HTML")}</option><option value="json">JSON</option></select></label>
            <button type="button" className="v2-composer-chip cux-sop" disabled={exporting} onClick={() => void exportarTrozo()}><Download size={16} aria-hidden="true" />{elegidos.length ? (elegidos.length === 1 ? txt("Exportar 1 mensaje") : txt("Exportar {n} mensajes", { n: elegidos.length })) : txt("Exportar todo")}</button>
            <label className="cux-options-label">{txt("Proyecto")} <input value={proyecto} maxLength={200} placeholder={txt("Nombre del proyecto")} onChange={(e) => setProyecto(e.target.value)} /></label>
            <button type="button" className="v2-composer-chip cux-sop" disabled={exporting} onClick={() => void aProyecto()}>{elegidos.length ? txt("Llevar el trozo a un proyecto") : txt("Llevar la conversación a un proyecto")}</button>
          </div>}
          {aviso && <p role="status">{aviso}</p>}
          {exportError && <p role="alert">{exportError}</p>}
          <SopCatalogChip disabled={chat.streaming} />
          <CognitionTimeline refreshKey={`${chat.threadId}:${chat.messages.length}:${chat.streaming}`} />
        </div>
      )}
    </details>
  );
}
