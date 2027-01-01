import "./command-palette.css";
import { MODULO_IDS } from "@agente/domain/fichas";
import { MODELO_APP_IDS } from "@agente/domain/modelos-chat";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {isRealSession, captureSession, getSessionRevision, subscribeToSessionChanges, isSyntheticWorkspace } from "../api/client";
import { isPilotSpace, isSpaceConnected, SPACE_LABELS } from "../lib/connected-spaces";
import { searchEntries, validateHits, destinationFor } from "../product/navigation/search";
import { globalSearch } from "../api/search";
// COMMAND_PALETTE_WORKSPACES_V1
import { WORKSPACE_ENTRIES } from "../workspaces/registry";
import { FileText, Gauge, LayoutDashboard, MessageSquare, Plus, Search, Users , X } from "lucide-react";
import type { AppView } from "./SidebarV2";
import { txt, txtDato } from "../i18n";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelectView: (view: AppView) => void;
  onNewChat: () => void;
}

interface Option {
  id: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export default function CommandPalette({ open, onClose, onSelectView, onNewChat }: Props) {
  const revision = useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  return <ScopedPalette key={revision} open={open} onClose={onClose} onSelectView={onSelectView} onNewChat={onNewChat}/>;
}
function ScopedPalette({open,onClose,onSelectView,onNewChat}:Props){
  const [session]=useState(captureSession);
  const [query, setQuery] = useState("");
  const [searchState,setSearchState]=useState<"idle"|"loading"|"ready"|"failed">("idle");
  // COMMAND_PALETTE_SEARCH_V1 - hits de la busqueda global.
  // Each result set belongs to one query: another query never shows it, not even for one frame.
  const [found, setFound] = useState<{ q: string; hits: ReturnType<typeof validateHits> }>({ q: "", hits: [] });
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      dialogRef.current?.showModal();
      const timer=window.setTimeout(() => inputRef.current?.focus(), 30);
      return ()=>window.clearTimeout(timer);
    } else {
      dialogRef.current?.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  const close = onClose;

  const options: Option[] = [
    {
      id: "new-chat",
      label: txt("Nuevo chat"),
      hint: "Cmd+N",
      icon: <Plus size={14} />,
      run: () => { close(); onNewChat(); },
    },
    {
      id: "today",
      label: txt("Ir a Centro de mando"),
      hint: "",
      icon: <Gauge size={14} />,
      run: () => { close(); onSelectView("today"); },
    },
    {
      id: "chat",
      label: txt("Ir a Chat"),
      hint: "",
      icon: <MessageSquare size={14} />,
      run: () => { close(); onSelectView("chat"); },
    },
    {
      id: "tasks",
      label: txt("Ir a Tareas"),
      hint: "",
      icon: <LayoutDashboard size={14} />,
      run: () => { close(); onSelectView("tasks"); },
    },
    {
      id: "team",
      label: txt("Ir a Equipo"),
      hint: "",
      icon: <Users size={14} />,
      run: () => { close(); onSelectView("team"); },
    },
    {
      id: "documents",
      label: txt("Ir a Archivos de la empresa"),
      hint: "",
      icon: <FileText size={14} />,
      run: () => { close(); onSelectView("documents"); },
    },
    ...(["libro", "patrimonio", "drive", "docs", "hojas", "pdf", "correo", "perfil", ...MODULO_IDS, "projects", "whatsapp", "memory", "formation", "apps", "gaming", "elia", ...MODELO_APP_IDS] as const).map((view) => ({
      id: view,
      label: txt("Ir a {seccion}", { seccion: SPACE_LABELS[view] ? txtDato(SPACE_LABELS[view]) : txt("la sección") }),
      hint: "",
      icon: <LayoutDashboard size={14} />,
      run: () => { close(); onSelectView(view); },
    })),
    // COMMAND_PALETTE_WORKSPACES_V1
    ...WORKSPACE_ENTRIES.filter((w) => w.id === "centro-mando").map((w) => ({
      id: "ws:" + w.id,
      label: txtDato(w.title),
      hint: txtDato(w.family),
      icon: <LayoutDashboard size={14} />,
      run: () => { close(); onSelectView("centro-mando" as never); },
    })),
  ];

  const q = query.trim();
  const canNavigate=(view:AppView)=>session.isCurrent()&&(isSyntheticWorkspace()||isSpaceConnected(view)||isPilotSpace(view,isRealSession(session.session),import.meta.env.VITE_CONNECTION_PILOT==="true",import.meta.env.VITE_KNOWLEDGE_PILOT==="true"));
  const hits = found.q === q ? found.hits : [];
  // COMMAND_PALETTE_SEARCH_V1 - busqueda global con debounce 200ms.
  useEffect(()=>{
    const controller=new AbortController();
    setFound({q,hits:[]});setSearchState("idle");
    if(!open||q.length<2||!session.isCurrent())return;
    setSearchState("loading");
    const handle=window.setTimeout(()=>{
      void globalSearch(q,10,controller.signal).then(list=>{if(!controller.signal.aborted&&session.isCurrent()){setFound({q,hits:validateHits(list)});setSearchState("ready");}}).catch(()=>{if(!controller.signal.aborted&&session.isCurrent()){setFound({q,hits:[]});setSearchState("failed");}});
    },200);
    return ()=>{controller.abort();window.clearTimeout(handle);};
  },[q,open,session]);

  const filtered = searchEntries(options.filter(o=>o.id==="new-chat"?canNavigate("chat"):canNavigate((o.id==="ws:centro-mando"?"centro-mando":o.id) as AppView)),q);
  // COMMAND_PALETTE_SEARCH_V1 - los hits de busqueda global se ofrecen como
  // opciones navegables. Antes se calculaban y se descartaban (import sin usar).
  const searchOptions:Option[]=hits.flatMap(h=>{const dest=destinationFor(h.kind);if(!dest||!canNavigate(dest))return [];return [{id:`search:${h.kind}:${h.id}`,label:h.title,hint:txt("Ir a {seccion}",{seccion:SPACE_LABELS[dest]?txtDato(SPACE_LABELS[dest]!):txt("la sección")}),icon:<Search size={14}/>,run:()=>{if(canNavigate(dest)){close();onSelectView(dest);}}}];});
  const visible = [...filtered, ...searchOptions];

  if(!session.isCurrent())return null;
  return (
    <dialog className="palette" ref={dialogRef} aria-label={txt("Buscar o abrir una sección")} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="palette__search">
        <label className="palette__caja"><Search size={20} aria-hidden="true" />
        <input
          ref={inputRef}
          className="palette__input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && visible[0] && session.isCurrent()) {
              e.preventDefault();
              visible[0].run();
            }
          }}
          placeholder={txt("¿Qué buscas?")}
          aria-label={txt("Buscar o abrir una sección")}
          enterKeyHint="search"
        /></label>
        <button type="button" className="palette__x" aria-label={txt("Cerrar")} onClick={close}><X size={22} aria-hidden="true" /></button>
      </div>
      <div className="palette__list scroll" role="listbox">
        {searchState==="loading"&&<p role="status">{txt("Buscando…")}</p>}
        {searchState==="failed"&&<p role="status">{txt("No se pudo completar la búsqueda de información.")}</p>}
        {visible.length === 0 && searchState!=="loading" ? (
          <p className="palette__group">{txt("Sin resultados")}</p>
        ) : (
          visible.map((o) => (
            <button
              key={o.id}
              className="palette__opt"
              data-atajo={o.hint && /^(cmd|ctrl)/i.test(o.hint) ? "" : undefined}
              role="option"
              onClick={()=>{if(session.isCurrent())o.run();}}
            >
              {o.icon}
              <span>{o.label}</span>
              {o.hint && <span className="palette__hint">{o.hint}</span>}
            </button>
          ))
        )}
      </div>
    </dialog>
  );
}
