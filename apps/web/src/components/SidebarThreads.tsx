// SIDEBAR_THREADS_V2 - lista compacta de conversaciones con menu por hilo.
// Cada fila mide una linea + meta, para que la columna no parezca una pila de
// tarjetas. El menu (tres puntos) permite renombrar, mover a proyecto y enviar
// la conversacion a una persona del equipo o a un agente del tenant.
import { useOrderedList } from "../ux/useOrderedList";
import { OrderGhost } from "../ux/OrderGhost";
import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { FolderKanban, MoreHorizontal, Pin, Send, Trash2, UserRound } from "lucide-react";
import type { Thread } from "../api/threads";
import { readPrivacidad } from "../api/privacidad";
import { listProjects, type Project } from "../api/projects";
import { getCompanyOverview, type CompanyAgent, type CompanyMember } from "../api/company";
import { txt } from "../i18n";

export interface ThreadPatch {
  projectId?: string | null;
  assignedTo?: string | null;
  assignedKind?: "human" | "agent" | null;
}

interface Props {
  threads: Thread[];
  activeThreadId: string | null;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => Promise<unknown> | void;
  onPatch: (id: string, patch: ThreadPatch) => Promise<unknown> | void;
  onDelete?: (id: string) => Promise<unknown> | void;
  /** CHATS_PANEL_V1 - fijar conversaciones solo en el clon de demostración. */
  pinned?: string[];
  onTogglePin?: (id: string) => void;
  /** CHATS_ORDER_V1 - pulsación larga para reordenar y triple clic para subir
   *  un chat arriba, también solo en el clon. */
  reorderable?: boolean;
  onReorder?: (ids: string[]) => void;
  onMoveToTop?: (id: string) => void;
  /** SPLIT_PANE_V1 - sacar la fila de la barra abre el chat en el otro panel. */
  onSplitDrop?: (id: string) => void;
  onSplitHover?: (over: boolean) => void;
  /** UN_CHAT_POR_AGENTE_V1 - cada fila es un agente: no se renombra ni se borra, se empieza otro chat con él. */
  onFresh?: (id: string) => void;
  /** Lo que acompaña a una fila en la línea del tiempo: su fecha y lo que se abre al tocarla. */
  when?: (id: string) => string;
  detail?: (id: string) => ReactNode;
  /** Filas que son solo una parte de una conversación: sin menú. */
  part?: (id: string) => boolean;
}

// CHATS_ORDER_V1 - el gesto de reordenar vive en apps/web/src/ux/useOrderedList.
const TRIPLE_MS = 700;

interface MenuAnchor {
  id: string;
  top: number;
  left: number;
}

const MENU_W = 244;

function shortTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "";
  if (ms < 60000) return txt("ahora");
  if (ms < 3600000) return `${Math.floor(ms / 60000)}m`;
  if (ms < 86400000) return `${Math.floor(ms / 3600000)}h`;
  return `${Math.floor(ms / 86400000)}d`;
}

export default function SidebarThreads({
  threads,
  activeThreadId,
  onSelect,
  onRename,
  onPatch,
  onDelete,
  pinned,
  onTogglePin,
  reorderable,
  onReorder,
  onMoveToTop,
  onSplitDrop,
  onSplitHover,
  onFresh,
  when,
  detail,
  part,
}: Props) {
  const isPinned = (id: string) => Boolean(pinned?.includes(id));
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sure, setSure] = useState<{ id: string; olvidar?: boolean } | null>(null);
  useEffect(() => { if (!anchor) setSure(null); }, [anchor]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [humans, setHumans] = useState<CompanyMember[]>([]);
  const [agents, setAgents] = useState<CompanyAgent[]>([]);
  const [loadedPeople, setLoadedPeople] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!renamingId) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [renamingId]);

  // CHATS_ORDER_V1 - reordenar con pulsación larga y subir con triple clic.
  // CHATS_ORDER_V1 - el gesto vive en apps/web/src/ux/useOrderedList; aquí se
  // conecta con las conversaciones y el padre decide el orden final.
  const clicks = useRef<{ id: string; count: number; at: number }>({ id: "", count: 0, at: 0 });
  const order = useOrderedList({
    ids: threads.map((thread) => thread.id),
    storageKey: "agntia_chats_order_v1",
    enabled: Boolean(reorderable),
    railSelector: ".v2-sidebar",
    ...(onReorder ? { onChange: (next) => onReorder(next) } : {}),
    ...(onSplitDrop ? { onDropOutside: (id) => onSplitDrop(id) } : {}),
  });
  // SPLIT_PANE_V1 - la pista de destino sigue al puntero fuera de la barra.
  useEffect(() => {
    onSplitHover?.(order.outside);
  }, [order.outside, onSplitHover]);

  const onRowClick = (thread: Thread) => () => {
    if (order.onRowClick(thread.id)) return;
    if (reorderable && onMoveToTop) {
      const now = performance.now();
      const state = clicks.current;
      const count = state.id === thread.id && now - state.at < TRIPLE_MS ? state.count + 1 : 1;
      clicks.current = { id: thread.id, count, at: now };
      if (count >= 3) {
        clicks.current = { id: thread.id, count: 0, at: 0 };
        onMoveToTop(thread.id);
        return;
      }
    }
    onSelect(thread.id);
  };

  const openMenu = (id: string, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.right - MENU_W, window.innerWidth - MENU_W - 8));
    // En la línea del tiempo la barra de abajo queda por delante: el menú acaba encima de ella.
    const top = Math.min(rect.bottom + 4, Math.max(8, window.innerHeight - (detail ? 500 : 372)));
    setAnchor({ id, top, left });
    // PROJECTS_FOR_THREAD_V1 - se cargan al abrir el menu, no al montar la barra.
    if (!projectsLoaded) {
      void listProjects()
        .then((list) => setProjects(list))
        .catch(() => setProjects([]))
        .finally(() => setProjectsLoaded(true));
    }
    if (!loadedPeople) {
      void getCompanyOverview()
        .then((o) => {
          setHumans(o.members.filter((m) => m.active));
          setAgents(o.agents.filter((a) => a.active));
          setLoadedPeople(true);
        })
        .catch(() => setLoadedPeople(true));
    }
  };

  const closeMenu = () => setAnchor(null);

  const startRename = (thread: Thread) => {
    closeMenu();
    setDraft(thread.title);
    setRenamingId(thread.id);
  };

  const commitRename = async (id: string) => {
    const title = draft.trim();
    setRenamingId(null);
    if (!title) return;
    const current = threads.find((t) => t.id === id);
    if (current && current.title === title) return;
    await onRename(id, title);
  };

  const apply = async (id: string, patch: ThreadPatch) => {
    closeMenu();
    await onPatch(id, patch);
  };

  const menuThread = anchor ? threads.find((t) => t.id === anchor.id) : undefined;
  const projectName = (id?: string | null) => projects.find((p) => p.id === id)?.name ?? "";
  const assignedName = (thread: Thread) => {
    if (!thread.assignedTo) return "";
    const list = thread.assignedKind === "agent" ? agents : humans;
    return list.find((item) => ("id" in item ? item.id : item.userId) === thread.assignedTo)?.name ?? "";
  };

  if (threads.length === 0) {
    return <div className="conv-empty">{txt("Sin conversaciones")}</div>;
  }

  return (
    <div className="conv-list" data-reorder={reorderable ? "true" : undefined}>
      {order.sortList(threads).map((thread) => {
        const active = thread.id === activeThreadId;
        const meta = [assignedName(thread), projectName(thread.projectId)].filter(Boolean).join(" · ");
        return (
          <Fragment key={thread.id}>
          {order.drag && order.dropBefore === thread.id && (
            <span className="conv-slot" style={{ height: order.drag.height }} aria-hidden="true" />
          )}
          <div
            className="conv-row"
            data-active={active || undefined}
          >
            {renamingId === thread.id ? (
              <input
                ref={inputRef}
                className="conv-rename"
                value={draft}
                maxLength={200}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => void commitRename(thread.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void commitRename(thread.id);
                  if (e.key === "Escape") setRenamingId(null);
                }}
                aria-label={txt("Renombrar conversación")}
              />
            ) : (
              <button
                type="button"
                className="conv-main"
                onClick={onRowClick(thread)}
                {...order.bindRow(thread.id, thread.title)}
                title={thread.title}
              >
                <span className="conv-title">
                  {isPinned(thread.id) && (
                    <span className="conv-pin" title={txt("Fijado")}>
                      <Pin size={11} aria-hidden="true" />
                    </span>
                  )}
                  {thread.title}
                </span>
                <span className="conv-meta">{[meta, when?.(thread.id)].filter(Boolean).join(" · ") || shortTime(thread.updatedAt)}</span>
              </button>
            )}
            {!part?.(thread.id) && <button
              type="button"
              className="conv-kebab"
              onClick={(e) => openMenu(thread.id, e)}
              aria-haspopup="menu"
              aria-expanded={anchor?.id === thread.id}
              aria-label={txt("Acciones de {titulo}", { titulo: thread.title })}
              title={txt("Acciones")}
            >
              <MoreHorizontal size={15} />
            </button>}
          </div>
          {detail?.(thread.id)}
          </Fragment>
        );
      })}

      {order.drag && order.dropAtEnd && (
        <span className="conv-slot" style={{ height: order.drag.height }} aria-hidden="true" />
      )}

      <OrderGhost drag={order.drag} />

      {anchor && menuThread && (
        <>
          <button type="button" className="conv-menu-backdrop" aria-label={txt("Cerrar menú")} onClick={closeMenu} />
          <div className="conv-menu" role="menu" style={{ top: anchor.top, left: anchor.left }}>
            {onFresh
              ? <button type="button" className="conv-menu-item" role="menuitem" onClick={() => { closeMenu(); onFresh(menuThread.id); }}>{txt("Empezar un chat nuevo")}</button>
              : <button type="button" className="conv-menu-item" role="menuitem" onClick={() => startRename(menuThread)}>{txt("Renombrar")}</button>}
            {onTogglePin && (
              <button
                type="button"
                className="conv-menu-item"
                role="menuitem"
                onClick={() => {
                  closeMenu();
                  onTogglePin(menuThread.id);
                }}
              >
                <Pin size={12} aria-hidden="true" /> {isPinned(menuThread.id) ? txt("Desfijar de Chats") : txt("Fijar en Chats")}
              </button>
            )}

            {!onFresh && <><div className="conv-menu-label">
              <FolderKanban size={12} aria-hidden="true" /> {txt("Proyecto")}
            </div>
            <div className="conv-menu-scroll">
              {projects.length === 0 && <div className="conv-menu-hint">{txt("Sin proyectos todavía")}</div>}
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  className="conv-menu-item"
                  role="menuitem"
                  data-selected={menuThread.projectId === project.id || undefined}
                  onClick={() => void apply(menuThread.id, { projectId: project.id })}
                >
                  {project.name}
                </button>
              ))}
              {menuThread.projectId && (
                <button
                  type="button"
                  className="conv-menu-item muted"
                  role="menuitem"
                  onClick={() => void apply(menuThread.id, { projectId: null })}
                >
                  {txt("Quitar del proyecto")}
                </button>
              )}
            </div>

            <div className="conv-menu-label">
              <UserRound size={12} aria-hidden="true" /> {txt("Enviar a una persona")}
            </div>
            <div className="conv-menu-scroll">
              {humans.length === 0 && <div className="conv-menu-hint">{txt("Sin personas en el equipo")}</div>}
              {humans.map((member) => (
                <button
                  key={member.userId}
                  type="button"
                  className="conv-menu-item"
                  role="menuitem"
                  data-selected={
                    (menuThread.assignedKind !== "agent" && menuThread.assignedTo === member.userId) || undefined
                  }
                  onClick={() =>
                    void apply(menuThread.id, { assignedTo: member.userId, assignedKind: "human" })
                  }
                >
                  {member.name || member.email}
                </button>
              ))}
            </div>

            <div className="conv-menu-label">
              <Send size={12} aria-hidden="true" /> {txt("Enviar a un agente")}
            </div>
            <div className="conv-menu-scroll">
              {agents.length === 0 && <div className="conv-menu-hint">{txt("Sin agentes activos")}</div>}
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  className="conv-menu-item"
                  role="menuitem"
                  data-selected={
                    (menuThread.assignedKind === "agent" && menuThread.assignedTo === agent.id) || undefined
                  }
                  onClick={() => void apply(menuThread.id, { assignedTo: agent.id, assignedKind: "agent" })}
                >
                  {agent.name}
                </button>
              ))}
            </div>

            {menuThread.assignedTo && (
              <button
                type="button"
                className="conv-menu-item muted"
                role="menuitem"
                onClick={() => void apply(menuThread.id, { assignedTo: null, assignedKind: null })}
              >
                {txt("Quitar responsable")}
              </button>
            )}</>}

            {onDelete && (
              <button
                type="button"
                className="conv-menu-item danger"
                role="menuitem"
                onClick={() => {
                  const id = menuThread.id;
                  if (sure?.id !== id) { setSure({ id }); readPrivacidad().then((p) => setSure((now) => now?.id === id ? { id, olvidar: p.olvidar } : now), () => undefined); return; }
                  closeMenu();
                  void onDelete(id);
                }}
              >
                <Trash2 size={12} aria-hidden="true" /> {sure?.id === menuThread.id ? txt("Sí, borrar") : txt("Borrar conversación")}
              </button>
            )}
            {/* AVISO_AL_BORRAR_V1 - qué pasa con lo que recuerdan, antes de borrar. */}
            {onDelete && sure?.id === menuThread.id && <div className="conv-menu-hint" role="status" key={String(sure.olvidar)} ref={(el) => el?.scrollIntoView({ block: "nearest" })}>{sure.olvidar === undefined ? txt("Se borra para siempre.") : sure.olvidar
              ? txt("Se borra el chat y lo que tus agentes recuerdan de él.") : txt("Se borra el chat. Tus agentes seguirán recordando lo hablado: si no quieres, cámbialo en tu perfil, en Memoria.")}</div>}
          </div>
        </>
      )}
    </div>
  );
}
