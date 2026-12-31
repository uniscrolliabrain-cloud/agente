// B3_SIDEBAR_LIVE_V1 - LiveItem disponible para usar en la lista de recientes.
// B1_SIDEBAR_V1
// SIDEBAR_RAIL_V1 - con la barra plegada quedan los iconos en un rail con
// tooltip al pasar por encima; los ajustes viven abajo, en color de acento.
import {
  Activity,
  BarChart3,
  Brain,
  CalendarDays,
  ChevronsRight,
  ClipboardList,
  Feather,
  Files,
  FolderKanban,
  Gamepad2,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  MessageSquareText,
  PanelsTopLeft,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
  UserCog,
  Users, MessageCircle, CircleUserRound } from "lucide-react";
import { useOrderedList } from "../ux/useOrderedList";
import { OrderGhost } from "../ux/OrderGhost";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Thread } from "../api/threads";
// SIDEBAR_THREADS_V2 - filas compactas con menu por conversacion.
import SidebarListPanel, { SIDEBAR_LIST_MIN_HEIGHT } from "./SidebarListPanel";
import SidebarThreads, { type ThreadPatch } from "./SidebarThreads";
import {QuickAccess} from "../product/navigation/QuickAccess";
import type {PreferenceOwner} from "../product/navigation/preferences";
import NavGroup from "./NavGroup";
import { MI_ESPACIO } from "./mi-espacio";
import FilaAgentes from "./FilaAgentes";
import { MI_EMPRESA } from "./mi-empresa";
import type { ModuloId } from "@agente/domain/fichas";
import type { ModeloAppId } from "@agente/domain/modelos-chat";
import { txt, txtDato } from "../i18n";

// WS_UI_APPVIEW_V1 - anadida entrada workspace.
// SIDEBAR_BRAND_AGNTIA_V1
export type AppView = "today" | "libro" | "patrimonio" | "chat" | "tasks" | "documents" | "projects" | "control-center" | "memory" | "users" | "team" | "workspace" | "centro-mando" | "whatsapp" | "operations" | "command-studio" | "apps" | "formation" | "agenda" | "gaming" | "elia" | "correo" | "hojas" | "drive" | "docs" | "pdf" | "perfil" | ModuloId | ModeloAppId;

interface Props {
  preferenceOwner?:PreferenceOwner;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  isAdmin: boolean;
  activeThreadId: string | null;
  threads: Thread[];
  onSelectThread: (id: string) => void;
  /** SIDEBAR_THREADS_V2 - acciones del menu de cada conversacion. */
  onRenameThread: (id: string, title: string) => Promise<unknown> | void;
  onPatchThread: (id: string, patch: ThreadPatch) => Promise<unknown> | void;
  onDeleteThread?: (id: string) => Promise<unknown> | void;
  /** Búsqueda y conversación nueva, arriba del menú. */
  onOpenPalette?: () => void;
  onNewChat?: () => void;
  /** UN_CHAT_POR_AGENTE_V1 - las filas son agentes: empezar otro chat con ese. */
  onFreshThread?: (id: string) => void;
  /** DEMO_TENANT_V1 - aviso y salida del tenant sintetico. */
  demo?: { active: boolean; onExit: () => void };
  /** SIDEBAR_RAIL_V1 - plegada deja solo los iconos. */
  collapsed: boolean;
  onToggleCollapsed?: () => void;
  /** SIDEBAR_SETTINGS_V1 - menu de cuenta y cierre de sesion. */
  onOpenSettings: () => void;
  /** DEMO_VIEWS_V1 - el clon de demostracion anade la entrada Apps; en
   *  produccion el prop va apagado y el menu queda igual. */
  showApps?: boolean;
  /** DEMO_VIEWS_V1 - igual que Apps: Formación solo existe en el clon. */
  showFormation?: boolean;
  /** UI_LAB_LEGACY_V1 - el clon retiró Usuarios, Centro de control, Operaciones
   *  y Workspaces: su superficie vive ya en otros workspaces. Producción no
   *  pasa el prop, así que su menú queda exactamente igual. */
  hideLegacyViews?: boolean;
  /** CARTERA_DEMO_V1 - en el clon, Proyectos pasa a llamarse Cartera porque lo
   *  que se monta es la cartera V2. Producción no pasa el prop y el menú queda
   *  exactamente igual. */
  projectsLabel?: string;
  /** SIDEBAR_ORDER_V1 - pulsación larga y arrastre para reordenar el menú.
   *  Solo el clon de demostración lo enciende; producción no pasa el prop y
   *  conserva su menú exactamente igual. */
  reorderableNav?: boolean;
  /** CHATS_PANEL_V1 - panel de Chats redimensionable y fijable. También solo
   *  en el clon de demostración. */
  chatsPanel?: boolean;
  /** SPLIT_PANE_V1 - soltar una entrada fuera de la barra abre la vista dividida,
   *  también solo en el clon de demostración. */
  onSplitDrop?: (target: { kind: "view" | "thread"; id: string }) => void;
}

// UI_LAB_LEGACY_V1 - vistas retiradas solo en el clon de demostración.
const LEGACY_VIEWS: AppView[] = ["control-center", "operations", "workspace"];

// SIDEBAR_ORDER_V1 - orden manual del menú, guardado en el navegador.
type NavEntry = { id: AppView; label: string; icon: typeof MessageSquareText };
const NAV_ORDER_KEY = "agntia_sidebar_order_v1";

// CHATS_PANEL_V1 - altura del panel de Chats y conversaciones fijadas.
const CHATS_HEIGHT_KEY = "agntia_chats_panel_height_v1";
const PINNED_KEY = "agntia_pinned_threads_v1";
// CHATS_ORDER_V1 - orden manual de los chats, guardado en el navegador.
const CHAT_ORDER_KEY = "agntia_chats_order_v1";
function measureChatsMax(top: HTMLElement, panel: HTMLElement) {
  let fixed = 0;
  for (const child of top.children) {
    if (child === panel || child.classList.contains("v2-sidebar-nav")) continue;
    fixed += child.getBoundingClientRect().height;
  }
  return Math.max(SIDEBAR_LIST_MIN_HEIGHT + 60, Math.round(top.clientHeight - fixed));
}

function readPinnedThreads(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}
function readChatOrder(): string[] {
  try {
    const raw = localStorage.getItem(CHAT_ORDER_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}

const PRIMARY: { id: AppView; label: string; icon: typeof MessageSquareText }[] = [
  // COMMAND_CENTER_VIEW_V1 - la entrada que abre la empresa al arrancar.
  { id: "today", label: txt("Centro de mando"), icon: Gauge },
  { id: "command-studio", label: txt("Estudio"), icon: PanelsTopLeft },
  { id: "chat", label: "Chat", icon: MessageSquareText },
  { id: "agenda", label: "Agenda", icon: CalendarDays },
  // ESPACIO_V1 - la página de cada persona con su cuenta. Drive, documentos, hojas, PDF y correo van arriba, en «Mi espacio».
  { id: "perfil", label: txt("Perfil y cuenta"), icon: CircleUserRound },
  // WORLD_STUDIO_V1 - Agntia World Studio, la pantalla de Lucas.
  { id: "gaming", label: "Gaming", icon: Gamepad2 },
  // ELIA_V1 - la charla con Elia, que vive en ese mundo.
  { id: "elia", label: "Elia", icon: Feather },
  { id: "tasks", label: txt("Tareas"), icon: LayoutDashboard },
  { id: "whatsapp", label: txt("Comunicación"), icon: MessageCircle },
  { id: "documents", label: txt("Archivos de la empresa"), icon: Files },
  { id: "memory", label: txt("Conocimiento"), icon: Brain },
  { id: "projects", label: txt("Proyectos"), icon: FolderKanban },
  { id: "control-center", label: txt("Centro de control"), icon: Activity },
  { id: "operations", label: txt("Operaciones"), icon: ClipboardList },
  // TEAM_VIEW_V1 - personas y agentes IA en la misma pantalla.
  { id: "team", label: txt("Equipo"), icon: Users },
  // WS_UI_SIDEBAR_ITEM_V1
  { id: "workspace", label: "Workspaces", icon: PanelsTopLeft },
  // COMMAND_CENTER_VIEW_V1 - la analitica del tenant, separada del centro de mando.
  { id: "centro-mando", label: txt("Analítica"), icon: BarChart3 },
];

const FIXED = [["espacio", txt("Mi espacio"), MI_ESPACIO], ["empresa", txt("Mi empresa"), MI_EMPRESA]] as const;

export default function SidebarV2({
  preferenceOwner,
  activeView,
  onSelectView,
  isAdmin,
  activeThreadId,
  threads,
  onSelectThread,
  onRenameThread,
  onPatchThread,
  onDeleteThread,
  onOpenPalette,
  onNewChat,
  onFreshThread,
  demo,
  collapsed,
  onToggleCollapsed,
  onOpenSettings,
  showApps,
  showFormation,
  hideLegacyViews,
  projectsLabel,
  reorderableNav,
  chatsPanel,
  onSplitDrop,
}: Props) {
  // DEMO_VIEWS_V1 - Apps solo aparece cuando el clon inyecta su workspace.
  const demoItems: { id: AppView; label: string; icon: typeof MessageSquareText }[] = [
    ...(showApps ? [{ id: "apps" as const, label: "Apps", icon: LayoutGrid }] : []),
    ...(showFormation ? [{ id: "formation" as const, label: txt("Formación"), icon: GraduationCap }] : []),
  ];
  const primary = (
    hideLegacyViews ? PRIMARY.filter((item) => !LEGACY_VIEWS.includes(item.id)) : PRIMARY
  ).map((item) => (item.id === "projects" && projectsLabel ? { ...item, label: txtDato(projectsLabel) } : item));
  const navItems: { id: AppView; label: string; icon: typeof MessageSquareText }[] = [
    ...primary.slice(0, 2),
    ...demoItems,
    ...primary.slice(2),
  ];

  // SIDEBAR_ORDER_V1 - el gesto completo vive en apps/web/src/ux/useOrderedList:
  // la app y las meta-apps comparten una única implementación y aquí solo se
  // conecta con el menú. El orden guardado se lee y se escribe igual que antes.
  const navSignature = navItems.map((item) => item.id).join("|");
  const asideEl = useRef<HTMLElement>(null);
  const asideBox = useRef<DOMRect | null>(null);
  const [chatsOver, setChatsOver] = useState(false);
  const navOrder = useOrderedList({
    ids: navSignature.split("|").filter(Boolean),
    storageKey: NAV_ORDER_KEY,
    enabled: reorderableNav,
    railSelector: ".v2-sidebar",
    ...(onSplitDrop ? { onDropOutside: (id) => onSplitDrop({ kind: "view" as const, id }) } : {}),
  });
  const orderedNav: NavEntry[] = reorderableNav ? navOrder.sortList(navItems) : navItems;
  const navDrag = navOrder.drag;
  const navDrop = navOrder.dropBefore;
  // SPLIT_PANE_V1 - la pista de destino se enciende cuando el puntero sale de la barra.
  const navOver = navOrder.outside && Boolean(onSplitDrop);

  const [pinned, setPinned] = useState<string[]>(() => readPinnedThreads());
  const [chatOrder, setChatOrder] = useState<string[]>(() => readChatOrder());

  useEffect(() => {
    if (!chatsPanel) return;
    try {
      localStorage.setItem(PINNED_KEY, JSON.stringify(pinned));
    } catch {
      // Sin almacenamiento, los fijados duran la sesión.
    }
  }, [chatsPanel, pinned]);

  const togglePin = (id: string) =>
    setPinned((previous) => (previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id]));

  const saveChatOrder = (ids: string[]) => {
    setChatOrder(ids);
    try {
      localStorage.setItem(CHAT_ORDER_KEY, JSON.stringify(ids));
    } catch {
      // Sin almacenamiento, el orden dura la sesión.
    }
  };

  // CHATS_ORDER_V1 - al arrastrar, los fijados conservan su bloque arriba pero
  // se recolocan entre ellos para que el gesto no se deshaga al soltar.
  const reorderChats = (ids: string[]) => {
    saveChatOrder(ids);
    setPinned((previous) => {
      const ordered = ids.filter((id) => previous.includes(id));
      return [...ordered, ...previous.filter((id) => !ordered.includes(id))];
    });
  };

  // CHATS_ORDER_V1 - triple clic: el chat sube arriba del todo de su bloque.
  const moveChatToTop = (id: string) => {
    const rest = sortedThreads.map((thread) => thread.id).filter((value) => value !== id);
    setPinned((previous) => (previous.includes(id) ? [id, ...previous.filter((value) => value !== id)] : previous));
    saveChatOrder([id, ...rest]);
  };

  const chatRank = (id: string) => {
    const at = chatOrder.indexOf(id);
    return at < 0 ? Number.MAX_SAFE_INTEGER : at;
  };
  const pinRank = (id: string) => {
    const at = pinned.indexOf(id);
    return at < 0 ? Number.MAX_SAFE_INTEGER : at;
  };
  const orderedThreads = chatsPanel && (pinned.length || chatOrder.length)
    ? [...threads].sort((a, b) => pinRank(a.id) - pinRank(b.id) || chatRank(a.id) - chatRank(b.id))
    : threads;
  const sortedThreads = orderedThreads;

  // SPLIT_PANE_V1 - la zona de destino: media derecha en escritorio, media
  // superior en móvil, que es donde se monta el panel nuevo.
  const dropStyle: CSSProperties | undefined = (() => {
    if (typeof window === "undefined") return undefined;
    const content = document.querySelector(".v2-content")?.getBoundingClientRect() ?? null;
    const edge = asideBox.current?.right ?? 320;
    if (window.matchMedia("(max-width: 900px)").matches) {
      return { left: 8, right: 8, top: (content?.top ?? 56) + 6, height: Math.max(180, (content?.height ?? 480) * 0.46) };
    }
    // La pista dibuja la mitad exacta donde caerá el panel nuevo.
    const half = content ? content.left + content.width / 2 : Math.max(edge, 320);
    return {
      left: half + 6,
      right: 8,
      top: (content?.top ?? 8) + 8,
      bottom: 12,
    };
  })();

  // SIDEBAR_THREADS_V2 - todos los hilos, en una lista que ya hace scroll con
  // la columna. Antes solo se veían tres y los demás desaparecían sin aviso.
  const hasPendingTasks = false;
  // El tooltip del rail se pinta en coordenadas de ventana para que no lo
  // recorte el scroll interno de la barra.
  const [railTip, setRailTip] = useState<{ label: string; x: number; y: number } | null>(null);
  const showTip = (label: string) => (event: MouseEvent<HTMLElement>) => {
    if (!collapsed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setRailTip({ label, x: rect.right + 12, y: rect.top + rect.height / 2 });
  };
  const hideTip = () => setRailTip(null);
  // SIDEBAR_RAIL_V1 - plegada, un clic enseña el nombre y el segundo clic (o el
  // doble clic) abre la vista, como en la aplicación.
  const tipTimer = useRef<number | null>(null);
  const pinTip = (label: string, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setRailTip({ label, x: rect.right + 12, y: rect.top + rect.height / 2 });
    if (tipTimer.current) window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => setRailTip(null), 2600);
  };
  const openFromRail = (id: AppView) => {
    if (tipTimer.current) window.clearTimeout(tipTimer.current);
    setRailTip(null);
    onSelectView(id);
  };

  return (
    <aside
      className="v2-sidebar"
      ref={asideEl}
      data-collapsed={collapsed}
      data-chats={chatsPanel ? "true" : undefined}
      data-split={navOver || chatsOver ? "true" : undefined}
    >
      <div className="v2-sidebar-top">
        {/* SIDEBAR_LIMPIA_V1 - sin marca, empresa ni usuario: solo buscar, navegar y
            los chats. La empresa activa vive arriba y la cuenta, en Ajustes. */}
        {!collapsed && onOpenPalette && (
          <div className="v2-sidebar-head">
            <button type="button" className="v2-sidebar-search" onClick={onOpenPalette}>
              <Search size={17} aria-hidden="true" /> {txt("Buscar")}
            </button>
            {onNewChat && (
              <button type="button" className="v2-sidebar-new" onClick={onNewChat} aria-label={txt("Nueva conversación")} title={txt("Nueva conversación")}>
                <Plus size={19} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {!collapsed && demo?.active && (
          <div className="v2-demo-notice" role="status">
            <span className="v2-demo-dot" aria-hidden="true" />
            <div style={{ minWidth: 0 }}>
              <div className="v2-demo-title">{txt("Tenant demo · Interfaz")}</div>
              <div className="v2-demo-sub">{txt("Datos sintéticos")}</div>
            </div>
            <button type="button" className="v2-demo-exit" onClick={demo.onExit}>
              {txt("Salir")}
            </button>
          </div>
        )}

        <nav
          className="v2-sidebar-nav"
          data-reorder={reorderableNav ? "true" : undefined}
          aria-label={txt("Principal")}
          aria-describedby={reorderableNav ? "v2-nav-order-help" : undefined}
        >
          {/* MI_ESPACIO_V1 - grupos fijos, siempre arriba: cada uno se pliega y se ordena por dentro. */}
          {FIXED.map(([id, title, items]) => (
            <NavGroup key={id} id={id} title={title} items={items} activeView={activeView} rail={collapsed}
              onOpen={collapsed ? openFromRail : onSelectView} onPin={pinTip} showTip={showTip} hideTip={hideTip} />
          ))}
          {orderedNav.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <Fragment key={item.id}>
                {navDrag && navDrop === item.id && (
                  <span className="v2-nav-slot" style={{ height: navDrag.height }} aria-hidden="true" />
                )}
                {!collapsed && (item.id === "chat" || item.id === "team") ? (() => {
                  const { ref: fila, ...gestos } = navOrder.bindRow(item.id, item.label);
                  return <FilaAgentes {...gestos} fila={fila} data-nav-id={item.id} className={`v2-nav-item ${active ? "active" : ""}`} quieto={Boolean(navDrag)}
                    propio={<><Icon className="v2-nav-icon" /><span className="v2-nav-label">{item.label}</span></>}
                    agentes={threads} onAgente={onSelectThread} onClick={() => { if (!navOrder.onRowClick(item.id)) onSelectView(item.id); }} />;
                })() : <button
                  type="button"
                  data-nav-id={item.id}
                  className={`v2-nav-item ${active ? "active" : ""}`}
                  onClick={(event) => {
                    if (navOrder.onRowClick(item.id)) return;
                    if (collapsed) {
                      pinTip(item.label, event.currentTarget);
                      return;
                    }
                    onSelectView(item.id);
                  }}
                  onDoubleClick={() => {
                    if (collapsed) openFromRail(item.id);
                  }}
                  {...navOrder.bindRow(item.id, item.label)}
                  onKeyDown={(event) => {
                    if (collapsed && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      openFromRail(item.id);
                      return;
                    }
                    navOrder.bindRow(item.id, item.label).onKeyDown(event);
                  }}
                  onMouseEnter={showTip(item.label)}
                  onMouseLeave={hideTip}
                  aria-label={collapsed ? item.label : undefined}
                >
                  <span className="v2-nav-main">
                    <Icon className="v2-nav-icon" />
                    {!collapsed && <span className="v2-nav-label">{item.label}</span>}
                  </span>
                  {!collapsed && item.id === "tasks" && hasPendingTasks && <span className="v2-nav-dot" />}
                </button>}
              </Fragment>
            );
          })}
          {reorderableNav && navDrag && navOrder.dropAtEnd && (
            <span className="v2-nav-slot" style={{ height: navDrag.height }} aria-hidden="true" />
          )}
          {isAdmin && !hideLegacyViews && (
            <button
              type="button"
              className={`v2-nav-item ${activeView === "users" ? "active" : ""}`}
              onClick={(event) => {
                if (collapsed) {
                  pinTip(txt("Usuarios"), event.currentTarget);
                  return;
                }
                onSelectView("users");
              }}
              onDoubleClick={() => {
                if (collapsed) openFromRail("users");
              }}
              onMouseEnter={showTip(txt("Usuarios"))}
              onMouseLeave={hideTip}
              aria-label={collapsed ? txt("Usuarios") : undefined}
            >
              <span className="v2-nav-main">
                <UserCog className="v2-nav-icon" />
                {!collapsed && <span className="v2-nav-label">{txt("Usuarios")}</span>}
              </span>
            </button>
          )}
          {preferenceOwner&&<QuickAccess owner={preferenceOwner} activeView={activeView} onSelectView={onSelectView} collapsed={collapsed}/>}
        </nav>

        {!collapsed && (
          <SidebarListPanel label={txt("Chats")} search resize={chatsPanel ? {
            storageKey: CHATS_HEIGHT_KEY,
            measureMax: measureChatsMax,
            onStart: () => { asideBox.current = asideEl.current?.getBoundingClientRect() ?? null; },
          } : undefined}>
              <SidebarThreads
                threads={sortedThreads}
                {...(onFreshThread ? { onFresh: onFreshThread } : {})}
                activeThreadId={activeThreadId}
                onSelect={onSelectThread}
                onRename={onRenameThread}
                onPatch={onPatchThread}
                {...(onDeleteThread ? { onDelete: onDeleteThread } : {})}
                {...(chatsPanel ? { pinned, onTogglePin: togglePin, reorderable: true, onReorder: reorderChats, onMoveToTop: moveChatToTop } : {})}
                {...(onSplitDrop
                  ? {
                      onSplitDrop: (id: string) => onSplitDrop({ kind: "thread" as const, id }),
                      onSplitHover: setChatsOver,
                    }
                  : {})}
              />
          </SidebarListPanel>
        )}
      </div>

      <div className="v2-sidebar-footer">
        <button
          type="button"
          className="v2-foot-btn"
          onClick={onOpenSettings}
          onMouseEnter={showTip(txt("Ajustes"))}
          onMouseLeave={hideTip}
          aria-label={txt("Ajustes y cuenta")}
        >
          <Settings size={20} aria-hidden="true" />
          {!collapsed && <span>{txt("Ajustes")}</span>}
        </button>
        {onToggleCollapsed && (
          <button
            type="button"
            className="v2-foot-btn v2-foot-btn--fold"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? txt("Desplegar menú") : txt("Plegar menú")}
            aria-expanded={!collapsed}
            title={collapsed ? txt("Desplegar menú") : txt("Plegar menú")}
          >
            {collapsed ? <ChevronsRight size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
          </button>
        )}
      </div>

      {(navOver || chatsOver) && (
        <div className="split-drop" style={dropStyle} aria-hidden="true">
          <span>{txt("Suelta para dividir la pantalla")}</span>
        </div>
      )}

      {collapsed && railTip && (
        <span
          className="v2-rail-tip-fixed"
          role="tooltip"
          style={{ left: railTip.x, top: railTip.y }}
        >
          {railTip.label}
        </span>
      )}
      <OrderGhost drag={navDrag} />

      {reorderableNav && (
        <>
          <span id="v2-nav-order-help" className="sr-only">
            {txt("Mantén pulsado un elemento del menú y arrástralo para reordenarlo. Con teclado, Alt y flechas arriba o abajo.")}
          </span>
          <span className="sr-only" role="status" aria-live="polite">
            {navOrder.announce}
          </span>
        </>
      )}
    </aside>
  );
}
