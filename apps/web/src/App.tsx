import InstallAppNotice from "./components/InstallAppNotice";
import { txt, txtDato } from "./i18n";
import { CompanyBrandContext, useCompanyBrand } from "./lib/company-brand";
import { MODULO_IDS } from "@agente/domain/fichas";
import { MODELO_APP_IDS } from "@agente/domain/modelos-chat";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useVoces } from "./voces/estado";
import { useAuth } from "./hooks/useAuth";
import { useTasks } from "./hooks/useTasks";
import { useChat } from "./hooks/useChat";
import { useThreads } from "./hooks/useThreads";
import { agentOf, useAgentChats } from "./hooks/useAgentChats";
import { useAgenteJuego } from "./hooks/useAgenteJuego";
import { createThread } from "./api/threads";
import { AGENT_NAMES, CHAT_AGENTS, type ChatAgent } from "../../../packages/domain/src/agent-timeline";
import type { InterlocutorRef } from "../../../packages/domain/src/transversal";
import { useViewResolver } from "./hooks/useViewResolver";
import { usePanel } from "./hooks/usePanel";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { useRailSwipe } from "./ux/useRailSwipe";
import SidebarV2, { type AppView } from "./components/SidebarV2";
// DOCK_RAIL_V1 - barra de accesos independiente, solo en el clon de demostración.
import { SpaceNotConnected } from "./components/SpaceNotConnected";
import { switchCompany } from "./api/auth";
import { canUseCompanyNotebook } from "./api/company-notebook";
import { useReturnHome } from "./lib/return-home";
import { useAtras } from "./hooks/useAtras";
import { enciendeOtro } from "./lib/otro";
import { AppBridgeContext, leaveDraft, rememberScreen } from "./lib/app-bridge";
import { isSpaceConnected, isMetaappConnected, isPilotSpace, SPACE_LABELS } from "./lib/connected-spaces";
import TopBarV2 from "./components/TopBarV2";
import ChatPanel from "./components/ChatPanel";
import CommandCenterEditorialView from "./components/CommandCenterEditorialView";
import { inviteToken, takeFirstTime } from "./api/auth";
import LoginV3 from "./components/login-v3/LoginV3";
import Landing from "./landing/Landing.jsx";

// TEAM_VIEW_V1 - "Equipo" sustituye a la antigua vista de agentes.
import { esPuertaSol } from "./portada-sol/puerta";
import {isRealSession, demoEnabled, getSession, isDemoSession, isSyntheticWorkspace } from "./api/client";
import { DEMO_TENANT_NAME } from "./demo/tenant";
import { useStudioChat } from "./workspaces/world-studio-v1/useStudioChat";
import { isGonzo } from "./workspaces/world-studio-v1/studio-chat";
import { visualComposition } from "./config/visual-composition";
import { useChoices } from "./asistente/ajustes";
import { initAccent } from "./lib/accent";
import "./design-system/visual-composition.css";
// BRANDING_V1 - pasada general hacia el patron de Agntia Code; va la ultima.
import "./design-system/branding-v1.css";
import "./design-system/spatial-shell.css";
import "./design-system/brand-v4.css";
// CLARO_V3 - estética clara aprobada (dic 2026); capa final, solo modo claro.
import { flushSync } from "react-dom";
import "./design-system/claro-v3.css";
// MOTION_V1 - movimiento (canon agntia-iamotion): última capa, no cambia colores.
import "./design-system/motion-v1.css";
// RELIEVE_V1 - todo blanco y flotando, con el morado solo en detalles. Va la última.
import "./design-system/relieve-v1.css";
import { installExitGhosts, installPointerLight, withThemeTransition } from "./design-system/motion-light";
import { dismissBoot } from "./design-system/motion-boot";
import { installSceneDirector, withSceneTransition } from "./design-system/motion-director";
// APP_CENTRO_MANDO_V1
// WS_UI_APP_SHELL_V1
import TaskDetailModal from "./components/TaskDetailModal";
import ApprovalModal from "./components/ApprovalModal";
import CommandPalette from "./components/CommandPalette";
import AppShell from "./components/AppShell";
import ContextualPanel from "./components/ContextualPanel";
// SIDEBAR_CHAT_V1 - chat acoplado y ajustes con cierre de sesion.
import SidebarChat from "./components/SidebarChat";
import { endCall, startCall, takeOpening, useCall } from "./lib/call";
import { arrive, giftToken } from "./api/gift";
import { GIFT_WORDS, setGiftStage, useGiftStage } from "./gift/stage";
import SettingsMenu from "./components/SettingsMenu";
import { MessageSquare, X } from "lucide-react";
import Pulgar from "./components/Pulgar";
import { cambiaHoja } from "./lib/pulgar-escena";
import PerfilAgente from "./workspaces/agentes-v1/PerfilAgente";
import { personOf } from "./workspaces/agenda-v1/model";
import { runDemoChatsFromUrl } from "./demo/demoChats";
import MobileChatSheet from "./components/MobileChatSheet";
import MobileSheetDiagnostics from "./components/MobileSheetDiagnostics";
import WorkspaceLoadBoundary from "./components/WorkspaceLoadBoundary";

const Asistente = lazy(() => import("./asistente/Asistente"));
const LiveCall = lazy(() => import("./components/LiveCall"));
// JUEGO_CASA_V1 - el espacio de juegos tiene su propia portada y su propio menú.
import { CARAS as CARAS_JUEGO } from "./juego/Piezas";
const CasaJuego = lazy(() => import("./juego/Casa"));
const Voces = lazy(() => import("./voces/Voces"));
const PortadaSol = lazy(() => import("./portada-sol/PortadaSol"));
const GiftEntry = lazy(() => import("./gift/GiftEntry"));
const GiftCurtain = lazy(() => import("./gift/GiftCurtain"));
const BusinessCommandStudio = lazy(() => import("./workspaces/business-command-studio/BusinessCommandStudio"));
const Estudio = lazy(() => import("./workspaces/estudio-v1/Estudio"));

function useTheme() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("agente_theme");
    if (saved === "dark") return true;
    if (saved === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("agente_theme", dark ? "dark" : "light");
    // La franja del teléfono, del color de la pantalla.
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121013" : "#f5f4f7");
  }, [dark]);
  useEffect(() => installPointerLight(), []);
  useEffect(() => enciendeOtro(), []);
  useEffect(() => installExitGhosts(), []);
  useEffect(() => installSceneDirector(), []);
  // MOTION_V1 - el tema cambia con un círculo de luz que se abre desde el botón.
  const toggle = (origin?: { x: number; y: number }) => withThemeTransition(() => {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    flushSync(() => setDark(next));
  }, origin);
  return { dark, toggle };
}

export const WORKSPACE_VIEW_BY_ROLE: Record<string, AppView> = {
  direccion: "control-center",
  comercial: "tasks",
  atencion: "chat",
  administrativo: "documents",
  finanzas: "control-center",
  marketing: "tasks",
  contenido: "documents",
  operaciones: "tasks",
  compras: "tasks",
  rrhh: "tasks",
  legal: "documents",
  compliance: "documents",
  investigacion: "memory",
  calidad: "tasks",
  it: "tasks",
  producto: "projects",
};

// Canonical presentation: a single composition for every authenticated tenant.
const { demoViews, demoCommandCenterPresentation, companyArea, codeArea, observabilityArea } = visualComposition;

// Old route IDs and search results are translated, never rendered as legacy screens.
function canonicalView(view: string): AppView {
  switch (view) {
    case "users": return "team";
    case "control-center": return "centro-mando";
    case "operations": return "command-studio";
    case "workspace": return "apps";
    case "task": return "tasks";
    case "artifact": return "documents";
    case "thread": return "chat";
    case "project": return "projects";
    case "today": case "chat": case "tasks": case "documents": case "projects":
    case "memory": case "team": case "centro-mando": case "whatsapp":
    case "command-studio": case "apps": case "formation": case "agenda": case "gaming": case "elia": case "correo": case "libro": case "patrimonio": case "hojas": case "drive": case "docs": case "pdf": case "perfil": return view;
    default: return [...MODULO_IDS, ...MODELO_APP_IDS].find((id) => id === view) ?? "today";
  }
}

/** REGALO_V1 - el telón va por encima mientras debajo se abre la aplicación de siempre. */
/** Lo que necesita saber la casa de Gonzo: qué chats hay, uno por agente. */
const GONZO_ROWS = CHAT_AGENTS.map((id) => ({ id, title: AGENT_NAMES[id], messageCount: 0 }));

export default function App() {
  const stage = useGiftStage();
  return <><Application />{stage && <Suspense fallback={null}><GiftCurtain /></Suspense>}</>;
}

function Application() {
  const auth = useAuth();
  const autonomous = document.querySelector('meta[name="agntia-autonomous"]') !== null;
  const brand = useCompanyBrand(
    auth.isAuthenticated && !isSyntheticWorkspace() ? auth.user?.tenantId ?? undefined : undefined,
    !auth.booting && !auth.isAuthenticated && autonomous,
  );
  const visualEnabled = auth.isAuthenticated;
  useEffect(() => {
    if (!visualEnabled) return;
    document.documentElement.dataset.agntiaVisual = "true";
    initAccent();
    return () => { delete document.documentElement.dataset.agntiaVisual; };
  }, [visualEnabled]);
  const enJuego = auth.mode === "live" && auth.user?.tenantId === "juego";
  const tasks = useTasks(auth.isAuthenticated && !enJuego);
  const threads = useThreads(auth.isAuthenticated);
  // DEMO_CHATS_V1 - ?chats-demo=1 crea conversaciones de ejemplo; ?chats-demo=borrar las quita.
  const demoChatsRan = useRef(false);
  useEffect(() => {
    if (!threads.loaded || demoChatsRan.current) return;
    demoChatsRan.current = true;
    void runDemoChatsFromUrl().then((changed) => { if (changed) void threads.refresh(); }).catch(() => undefined);
  }, [threads.loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const theme = useTheme();
  const {
    view: resolvedView,
    loading: viewLoading,
    error: viewError,
    resolve: resolveView,
    clear: clearView,
  } = useViewResolver();

  // COMMAND_CENTER_VIEW_V1 - la sesion abre siempre en Inicio, nunca en el chat.
  const [view, setViewNow] = useState<AppView>("today");
  // MOTION_V1 - cambiar de pantalla: la actual se disuelve y la nueva se materializa.
  const viewNow = useRef(view);
  viewNow.current = view;
  // PULGAR_V1 - en el móvil el chat está siempre detrás y la pantalla, delante: `hoja` dice a qué altura está (0 arriba, 1 abajo).
  const isMobile = useMediaQuery("(max-width: 900px)");
  const [hoja, setHoja] = useState(0), [{ vista: principal, ficha: fijo }, setPrincipal] = useState<{ vista: AppView; ficha: ChatAgent | null }>({ vista: "today", ficha: null }), [ficha, setFicha] = useState<ChatAgent | null>(null);
  const movil = useRef({ isMobile, hoja, ficha }); movil.current = { isMobile, hoja, ficha };
  /** Pone algo delante: si ya había una pantalla arriba, esa se cierra hacia abajo. */
  const delante = useCallback((pinta: () => void) => {
    const apply = () => flushSync(() => { pinta(); setHoja(0); });
    if (movil.current.hoja === 0) cambiaHoja(apply); else queueMicrotask(apply);
  }, []);
  const setView = useCallback((next: AppView | ((prev: AppView) => AppView)) => {
    const target = typeof next === "function" ? next(viewNow.current) : next;
    if (movil.current.isMobile) {
      if (target === "chat") setHoja(1);
      else if (target === viewNow.current && !movil.current.ficha) setHoja(0);
      else delante(() => { setViewNow(target); setFicha(null); });
      return;
    }
    if (target === viewNow.current) return;
    withSceneTransition(() => flushSync(() => setViewNow(target)));
  }, [delante]);
  const [tasksRevision, setTasksRevision] = useState(0);
  const [target, setTarget] = useState<{ view: AppView; id: string } | null>(null);
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  // SIDEBAR_RAIL_V1 - barra plegada y drawer movil.
  const [collapsed, setCollapsed] = usePanel("ui.left.collapsed", false);
  // DOCK_RAIL_TOGGLE_V1 - la barra de accesos sale cerrada por defecto y se
  // recuerda abierta o cerrada entre sesiones.
  const [mobileNav, setMobileNav] = useState(false);
  // MENU_ABAJO_V1 - en el móvil el menú sube desde abajo y el chat queda encima. Al cerrarlo, la pantalla vuelve a su altura.
  const [menu, setMenu] = useState<{ abierto: string | null; hoja: number } | null>(null);
  const abreMenu = (abierto: string | null = null) => { setMobileNav(false); setMenu({ abierto, hoja: menu?.hoja ?? hoja }); if (view !== "gaming") setHoja(1); };
  const cierraMenus = () => { setMobileNav(false); setMenu(null); };
  // Si la pantalla sube, el menú ya no pinta nada debajo.
  useEffect(() => { if (hoja !== 1) setMenu(null); }, [hoja]);
  useRailSwipe({
    open: mobileNav,
    onOpen: () => undefined,
    onClose: () => setMobileNav(false),
    // En el móvil el menú nuevo sale de su botón: abrir desde el borde chocaba con el «Atrás» del teléfono.
    enabled: isMobile && mobileNav,
    panelWidth: 280,
  });
  // SIDEBAR_CHAT_V1 - el chat ocupa la columna izquierda sin cambiar de vista.
  const [chatDock, setChatDock] = useState(false);
  const [mobileChat, setMobileChat] = useState(false);
  const chatFabRef = useRef<HTMLButtonElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installSteps, setInstallSteps] = useState(false);
  // TU_EMPRESA_V1 - la meta-app sustituye el shell mientras está abierta.
  const [companyOpen, setCompanyOpen] = useState(() => auth.personal && new URLSearchParams(location.search).get("empresa") === "1");
  // AGNTIA_CODE_V1 - mismo patrón para el clon de código.
  const [codeOpen, setCodeOpen] = useState(false);
  // OBSERVABILITY_METAAPP_V1 - la meta-app de observabilidad tapa el shell.
  const [observabilityOpen, setObservabilityOpen] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; otra?: () => void; boton?: string } | null>(null);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), aviso.otra ? 9000 : 2600); return () => clearTimeout(t); }, [aviso]);
  // SPLIT_PANE_V1 - arrastrar una entrada de la barra lateral al contenido abre
  // esa vista al lado de la actual: a la derecha en escritorio y arriba en móvil.
  // Solo el clon de demostración lo usa.
  const [split, setSplit] = useState<AppView | null>(null);
  // SPLIT_PANE_V1 - reparto ajustable con el separador; no tiene por qué ser 50/50.
  const [splitRatio, setSplitRatio] = useState(0.5);
  const splitArea = useRef<HTMLDivElement>(null);
  const SPLIT_MIN = 0.2;

  // THREADS_AUTOCREATE_ONCE_V1 - la conversacion inicial solo se crea tras una
  // lectura correcta de la lista y una vez por sesion. Antes, si la lista o la
  // creacion fallaban, el efecto se repetia y creaba conversaciones en bucle.
  // UN_CHAT_POR_AGENTE_V1 - al entrar se abre el chat del último agente; una conversación antigua no es de nadie y se lee en su línea.
  const autoCreatedThread = useRef(false);
  // CUENTA_V1 - quien dijo «es mi primera vez» al entrar llega directo a crear su dirección.
  useEffect(() => {
    if (!auth.isAuthenticated || isSyntheticWorkspace()) return;
    const wanted = takeFirstTime();
    if (wanted === null) return;
    sessionStorage.setItem("agntia_direccion", wanted); sessionStorage.setItem("agntia_perfil", "cuenta");
    setView("perfil");
  }, [auth.isAuthenticated, setView]);
  useAtras({ activo: auth.isAuthenticated, vista: isMobile && hoja === 1 && !menu ? "chat" : view, inicio: "today" as AppView, ir: (v) => { setSplit(null); setView(v); }, avisa: (texto) => setAviso({ texto }) });
  const threadSessionKey = auth.isAuthenticated ? JSON.stringify([auth.user?.id, auth.user?.tenantId]) : null;
  const chats = useAgentChats(threads, threadSessionKey);
  useEffect(() => { autoCreatedThread.current = false; }, [threadSessionKey]);
  useEffect(() => {
    if (!auth.isAuthenticated) return;
    if (chats.agent || threads.loading || !threads.loaded || autoCreatedThread.current) return;
    autoCreatedThread.current = true;
    void chats.open(chats.last() ?? "laia");
  }, [auth.isAuthenticated, threads, chats]);

  useEffect(() => {
    clearView();
  }, [threads.activeId, clearView]);

  const handleResolveView = useCallback(
    (intent: string, messageId: string, threadId: string) => {
      // The API only serves views bound to a workspace and a chat message names none:
      // in a real session this always failed and opened an error panel on every turn.
      if (!isDemoSession()) return;
      void resolveView(intent, {
        messageId,
        threadId,
      });
    },
    [resolveView],
  );

  const [enLlamada, setEnLlamada] = useState<"maya" | "gonzo">("gonzo");
  const call = useCall(), trying = useVoces();
  const assistantOn = useChoices().on;
  // Nadie entra en el chat de otro: «pásame con Marcos» abre el de Marcos, con lo pedido escrito y sin enviar. En llamada, sigue la llamada.
  const handoff = useRef<(to: InterlocutorRef, draft: string) => void>(() => undefined);
  const activeChat = useChat(auth.isAuthenticated, threads.activeId, threads.touch, handleResolveView, undefined, undefined, (to, draft) => handoff.current(to, draft));
  // GONZO_CHAT_V1 - Gaming es la casa de Gonzo: entrar abre su chat, y si alguien te pasa con él, se abre Gaming.
  const openStudio = () => {
    setSplit(null); setCompanyOpen(false);
    if (isMobile) setMobileChat(true); else setChatDock(true);
    setView("gaming");
  };
  const studio = useStudioChat({
    scope: threadSessionKey,
    studio: view === "gaming" || split === "gaming",
    // En el móvil su caja está siempre a la vista.
    chatVisible: isMobile || view === "chat" || split === "chat",
    threads: { loaded: threads.loaded, activeId: chats.agent, threads: GONZO_ROWS, select: (id: string) => { void chats.open(agentOf(id)); },
      createNew: async (title?: string) => { const who = title ? "lucas" : "laia"; return await chats.open(who) ? { id: who } : null; } },
    chat: activeChat,
    onOpen: openStudio,
    onClose: () => { setSplit(null); setView("chat"); },
  });
  const { keep: keepThread } = studio;
  // EQUIPO_EN_JUEGO_V1 - en el juego se habla con los agentes en su chat de siempre, sin salir de él.
  const enElJuego = useAgenteJuego({ chat: activeChat, disponibles: chats.disponibles, abre: (who) => { keepThread(); return chats.open(who); } });
  // CHAT_NUEVO_V1 - abre el chat de un agente. Si el servidor devuelve el que ya estaba (seguía vacío para él porque el último
  // mensaje no llegó a guardarse), se vuelve a leer: en pantalla queda limpio. Si no se puede, se dice.
  const abreChat = (who: ChatAgent, fresh = false) => {
    const was = threads.activeId;
    return chats.open(who, fresh).then((thread) => {
      if (!thread) setAviso({ texto: fresh ? txt("No he podido empezar el chat nuevo.") : txt("No he podido abrir el chat."), otra: () => { void abreChat(who, fresh); } });
      else { setAviso(null); if (fresh && thread.id === was) activeChat.restart(); }
      return thread;
    });
  };
  const talkTo = (id: string | null, draft = "", fresh = false) => {
    setCompanyOpen(false); setSettingsOpen(false); setPaletteOpen(false); cierraMenus();
    if (isGonzo(id) && !fresh) { leaveDraft(draft); openStudio(); return Promise.resolve(null); }
    keepThread(); if (split === "chat") setSplit(null); setView("chat");
    return abreChat(agentOf(id), fresh).then((thread) => { if (thread) leaveDraft(draft); return thread; });
  };
  /** Chat nuevo sin moverse de donde está: hoja del móvil, barra lateral, Agntia Code y Mi Empresa. */
  const nuevoAqui = () => { void abreChat(chats.agent ?? "laia", true); };
  handoff.current = (to, draft) => {
    if (to.kind === "human") return;
    if (enElJuego.pasa(agentOf(to.kind === "persona" ? to.personaId : null), draft)) return;
    const mode = call; if (mode) endCall();
    void talkTo(to.kind === "persona" ? to.personaId : null, draft).then((thread) => { if (mode && thread) startCall(mode); });
  };
  // VOLVER_A_INICIO_V1 - solo sale del chat; cualquier otra pantalla se queda como estaba.
  useReturnHome(Boolean(call) || trying.talking || activeChat.busy, () => { setMobileChat(false); if (isMobile) { setView(principal); return; } if (viewNow.current === "chat") { setSplit(null); setView("today"); } });
  // REGALO_V1 - entrar por el enlace abre una conversación nueva con LAIA y, al terminar la animación, la llamada.
  const [gift, setGift] = useState(giftToken);
  const giftStage = useGiftStage(), giftThread = useRef<string | "opening" | null>(null);
  useEffect(() => {
    if (!giftStage) { giftThread.current = null; return; }
    if (!auth.isAuthenticated || !threads.loaded) return;
    if (!giftThread.current) {
      giftThread.current = "opening"; autoCreatedThread.current = true;
      keepThread(); setView("chat");
      void threads.createNew("Mi regalo", () => createThread("Mi regalo", "laia")).then(async (thread) => {
        if (!thread) { giftThread.current = null; setGiftStage(null); return; }
        await arrive(thread.id).catch(() => undefined);
        if (giftThread.current !== "opening") return;
        giftThread.current = thread.id;
        redrawGift((n) => n + 1);
      });
    } else if (giftStage === "ready" && threads.activeId === giftThread.current && activeChat.ready && !activeChat.sendDisabled) {
      giftThread.current = null;
      setGiftStage(null);
      startCall("video", GIFT_WORDS);
    }
  });
  const [, redrawGift] = useState(0);
  // Si la llamada no llega a abrirse, la bienvenida sigue por escrito.
  const hangUp = () => { const words = takeOpening(); endCall(); if (words) activeChat.send(words); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!auth.isAuthenticated || !(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === "k") { e.preventDefault(); setPaletteOpen((v) => !v); }
      if (k === "n") { e.preventDefault(); void talkTo(chats.agent, "", true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [auth.isAuthenticated, chats.agent, keepThread]);
  const chat = { ...activeChat, who: studio.who ?? (activeChat.agent ? AGENT_NAMES[activeChat.agent] : null), timeline: threads,
    // El selector abre el chat de ese agente; no cambia a quién pertenece este.
    setPersonaId: (id: string | undefined) => { void talkTo(id ?? null); },
    ...(studio.who && activeChat.interlocutor ? { interlocutor: { ...activeChat.interlocutor, name: studio.who } } : {}) };

  // Entering an existing chat closes the alternate presentation rather than
  // leaving a latent drawer that unexpectedly reopens on the next workspace.
  useEffect(() => {
    if (view === "chat" || split === "chat") {
      setChatDock(false);
      setMobileChat(false);
    }
  }, [view, split]);

  // Al pasar de ordenador a móvil, el chat deja de ser una pantalla: es lo que hay detrás.
  useEffect(() => { if (isMobile && view === "chat") { setViewNow(principal); setHoja(1); } if (!isMobile) setFicha(null); }, [isMobile, view, principal]);
  // La hoja que sube es solo de El Mundo.
  useEffect(() => { if (isMobile && view !== "gaming") setMobileChat(false); else if (isMobile) setHoja(0); }, [isMobile, view]);

  // MOTION_V3 - mientras se prepara la sesión se ve la apertura de marca de
  // index.html; al terminar, el emblema viaja a su sitio y aparece la aplicación.
  useEffect(() => {
    if (!auth.booting) dismissBoot({ immediate: !auth.isAuthenticated });
  }, [auth.booting, auth.isAuthenticated]);

  if (gift) return <Suspense fallback={null}><GiftEntry token={gift} login={auth.login} onDone={(entered) => {
    window.history.replaceState(null, "", window.location.pathname);
    if (entered) setGiftStage("playing");
    setGift(null);
  }} /></Suspense>;
  if (auth.booting) return <div className="boot-screen" role="status" aria-label={txt("Preparando tu espacio")} />;

  // CUENTA_V1 - quien llega con su enlace elige antes su contraseña, aunque aquí hubiera otra sesión.
  const invited = Boolean(inviteToken());
  // PORTADA_SOL_V1 - elmundodesol.agntiapro.com es otra puerta a esta misma aplicación.
  const puerta = invited ? null : esPuertaSol(window.location);
  if (puerta === "muestra" || (puerta && !auth.isAuthenticated)) return <Suspense fallback={<div className="boot-screen" />}><PortadaSol /></Suspense>;
  if (!auth.isAuthenticated || invited) {
    if (auth.personal) return (
      <div className="boot-screen">
        <div className="boot-card" role="status">
          {auth.error ?? txt("Abre el chat desde Termux para iniciar la sesión personal.")}
        </div>
      </div>
    );
    // The production site opens real sign-in from both entry URLs.
    if (!autonomous && !invited && demoEnabled && new URLSearchParams(window.location.search).get("acceso") !== "1") return <Landing />;
    return <CompanyBrandContext.Provider value={brand}>
      <LoginV3 autonomous={autonomous} onLogin={auth.login}
        {...(demoEnabled && !autonomous ? { onEnterDemo: auth.loginDemo } : {})} error={auth.error} />
    </CompanyBrandContext.Provider>;
  }

  const handleNewChat = () => {
    void talkTo(chats.agent, "", true);
  };

  const status: "ok" | "working" | "offline" = chat.streaming
    ? "working"
    : tasks.workerRunning
      ? "ok"
      : "offline";
  const statusLabel = chat.streaming
    ? txt("Trabajando...")
    : tasks.workerRunning
      ? txt("Agente activo")
      : txt("Desconectado");
  // SESSION_TENANT_NOTICE_V1 (E18) - la etiqueta del espacio sale del tenant
  // que devuelve /api/auth/me, no del token demo. El sandbox conserva su
  // etiqueta propia porque su tenant sintetico no existe en el backend.
  const demoSession = isDemoSession();
  // USER_COMPANIES_V1 - nombre visible de la empresa activa (selector y estados).
  const companyName = demoSession ? DEMO_TENANT_NAME
    : (brand.brand?.name ?? auth.user?.companies?.find((company) => company.tenantId === auth.user?.tenantId)?.displayName ?? auth.user?.tenantId ?? null);
  const sessionTenant = demoSession ? null : (auth.user?.tenantId ?? null);
  const contextLabel = demoSession ? DEMO_TENANT_NAME : (sessionTenant ? sessionTenant.toUpperCase() : "MI");
  const chatSurfaceVisible = view === "chat" || split === "chat";
  const chatDockActive = !codeOpen && chatDock && !isMobile && !companyOpen && !chatSurfaceVisible;
  const mobileSheetOpen = !codeOpen && isMobile && view === "gaming" && mobileChat && !companyOpen && !chatSurfaceVisible;
  const chatOpen = chatDockActive || mobileSheetOpen;
  // MOBILE_SHEET_V2 - con la hoja abierta sus controles ya ofrecen cerrar; el boton
  // flotante solo hace falta cuando la hoja no esta (si no, queda encima y salta).
  // En móvil la caja del chat ya está siempre abajo.
  // Las apps de modelos ya son un chat: ahí taparía el botón de enviar.
  const showChatFab = !codeOpen && !isMobile && !companyOpen && !mobileNav && !mobileSheetOpen && !chatSurfaceVisible && (chatOpen || !MODELO_APP_IDS.some((id) => id === view));

  const selectView = (next: AppView) => {
    const target = canonicalView(next);
    setTarget(null);
    setView(target);
    // SPLIT_PANE_SAME_VIEW_V1 - seleccionar la vista que ya ocupa el dividido
    // cierra el dividido en lugar de montar la misma superficie dos veces.
    if (split === target) setSplit(null);
    cierraMenus();
  };

  /** El perfil de un agente: se abre delante y la caja de escribir pasa a hablar con él. */
  const abreAgente = (id: string) => {
    const who = agentOf(id);
    cierraMenus(); setSplit(null);
    if (movil.current.ficha === who) setHoja(0); else delante(() => setFicha(who));
    if (who !== chats.agent && (who === "laia" || chats.disponibles.includes(who))) { keepThread(); void abreChat(who); }
  };
  /** La X: esta pantalla se va hacia abajo y detrás queda el chat; en la pestaña espera la principal. */
  const quitaPantalla = () => {
    setHoja(1);
    window.setTimeout(() => { if (movil.current.hoja === 1) { setFicha(fijo); setSplit(null); setViewNow(principal); } }, 460);
  };

  // SPLIT_PANE_V1 - el destino soltado a la derecha: una vista o una conversación.
  const openSplit = (target: { kind: "view" | "thread"; id: string }) => {
    cierraMenus();
    if (target.kind === "thread") {
      keepThread();
      void abreChat(agentOf(target.id));
      // Con el chat ya en pantalla, la conversación se abre ahí: el mismo hilo no va dos veces.
      if (isMobile) setHoja(1);
      else if (view !== "chat") setSplit("chat");
      return;
    }
    const next = canonicalView(target.id);
    // SPLIT_PANE_SAME_VIEW_V1 - soltar la entrada que ya esta en pantalla (o la
    // que ya vive en el dividido) duplicaba la superficie; en movil se veian
    // dos copias apiladas de la misma vista. Se ignora el gesto.
    if (next === view || next === split) return;
    setSplit(next);
  };

  const toggleChat = () => {
    // Ya estás en el chat: LAIA lleva el foco al mensaje. Abrir aquí el panel lo
    // dejaría latente y aparecería solo al cambiar de vista.
    if (chatSurfaceVisible) {
      document.querySelector<HTMLTextAreaElement>(".cux-composer textarea, .chat textarea")?.focus();
      return;
    }
    if (isMobile) {
      setMobileChat((open) => !open);
      return;
    }
    if (chatDock) {
      setChatDock(false);
      return;
    }
    setChatDock(true);
  };

  const dockedChat = chatDockActive ? (
    <SidebarChat
      chat={chat}
      tenantLabel={contextLabel}
      onClose={() => setChatDock(false)}
      onNewChat={nuevoAqui}
      onOpenFullChat={() => { keepThread(); setChatDock(false); setView("chat"); }}
      onOpenSettings={() => setSettingsOpen(true)}
    />
  ) : undefined;

  // SPLIT_PANE_V1 - el separador ajusta el reparto: vertical en escritorio,
  // horizontal cuando los paneles van apilados.
  const startSplitDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const area = splitArea.current?.getBoundingClientRect();
    if (!area) return;
    const move = (pointer: PointerEvent) => {
      const next = isMobile ? (pointer.clientY - area.top) / area.height : (pointer.clientX - area.left) / area.width;
      setSplitRatio(Math.min(1 - SPLIT_MIN, Math.max(SPLIT_MIN, next)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onSplitKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.02;
    const grow = isMobile ? event.key === "ArrowDown" : event.key === "ArrowRight";
    const shrink = isMobile ? event.key === "ArrowUp" : event.key === "ArrowLeft";
    if (!grow && !shrink) return;
    event.preventDefault();
    setSplitRatio((value) => Math.min(1 - SPLIT_MIN, Math.max(SPLIT_MIN, value + (grow ? step : -step))));
  };

  const splitStyle: CSSProperties | undefined = split
    ? isMobile
      ? { gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: `${splitRatio}fr 10px ${1 - splitRatio}fr` }
      : { gridTemplateColumns: `${splitRatio}fr 10px ${1 - splitRatio}fr` }
    : undefined;

  // SPLIT_PANE_V1 - una sola descripción de vistas para los dos paneles, así el
  // panel dividido monta exactamente lo mismo que la vista principal.
  const renderViewContent = (requested: AppView): ReactNode => {
    const current = canonicalView(requested);
    // CONNECTED_SPACES_V1 - en una empresa real, un espacio sin capa de datos
    // real no pinta sus datos de ejemplo: dice que aun no esta conectado.
    if (!auth.personal && !demoSession && !isSpaceConnected(current) && !isPilotSpace(current, auth.mode === "live" && Boolean(sessionTenant), import.meta.env.VITE_CONNECTION_PILOT === "true", import.meta.env.VITE_KNOWLEDGE_PILOT === "true")) {
      return <SpaceNotConnected name={SPACE_LABELS[current] ? txtDato(SPACE_LABELS[current]!) : txt("Este espacio")} tenantLabel={companyName} />;
    }
    if (current === "today") {
      return (
        <CommandCenterEditorialView
          presentation={demoCommandCenterPresentation}
          onOpenTask={(id) => setOpenTaskId(id)}
          onReviewTask={(id) => setReviewTaskId(id)}
          onOpenTasksView={() => setView("tasks")}
          onOpenAgentsView={() => setView("team")}
          onOpenChat={() => setView("chat")}
          {...(auth.user?.role === "admin" ? { onOpenTeamView: () => setView("team") } : {})}
        />
      );
    }
    if (current === "chat" && codeOpen && !demoSession && auth.mode === "live" && auth.user?.tenantId) return null;
    if (current === "chat") return <ChatPanel chat={chat} userName={auth.user?.name} />;
    if (current === "command-studio") {
      return (
        <WorkspaceLoadBoundary>
          <Suspense fallback={<p style={{ padding: 24 }}>{txt("Preparando el estudio…")}</p>}>
            {demoSession ? <BusinessCommandStudio /> : <Estudio />}
          </Suspense>
        </WorkspaceLoadBoundary>
      );
    }
    if (current === "agenda") return visualComposition.agendaArea({ onTalk: (person) => bridge.talk(person) });
    if (current === "whatsapp") {
      // WHATSAPP_PER_TENANT_V1 - la bandeja real es la de la empresa activa de
      // cualquier sesion real; el servidor la resuelve y autoriza por tenant.
      // Antes solo se activaba para agntia-demo y un email concreto.
      const real = isRealSession(getSession());
      return visualComposition.communicationsArea({ real });
    }
    const entry = demoViews[current as keyof typeof demoViews];
    return typeof entry === "function" ? entry(selectView) : entry;
  };

  const sidebar = (
    <SidebarV2
      preferenceOwner={isRealSession(getSession())&&sessionTenant&&auth.user?.id?{tenantId:sessionTenant,actorId:auth.user.id}:undefined}
      activeView={view}
      onSelectView={selectView}
      isAdmin={auth.user?.role === "admin"}
      activeThreadId={chats.agent}
      threads={chats.rows}
      onSelectThread={(id) => { void talkTo(id); }}
      onFreshThread={(id) => { void talkTo(id, "", true); }}
      onRenameThread={(id, title) => threads.rename(id, title)}
      onPatchThread={(id, patch) => threads.patch(id, patch)}
      onOpenPalette={() => { cierraMenus(); setPaletteOpen(true); }}
      onNewChat={() => { cierraMenus(); handleNewChat(); }}
      demo={{
        active: demoSession,
        onExit: () => { void auth.logout(); },
      }}
      showApps
      showFormation
      projectsLabel="Cartera"
      hideLegacyViews
      reorderableNav
      chatsPanel
      onSplitDrop={openSplit}
      collapsed={chatDockActive || (collapsed && !isMobile)}
      onToggleCollapsed={chatDockActive ? undefined : () => setCollapsed((value) => !value)}
      onOpenSettings={() => { cierraMenus(); setSettingsOpen(true); }}
    />
  );

  const panel = view !== "gaming" && (resolvedView || viewLoading || viewError) ? (
    <ContextualPanel
      view={resolvedView}
      loading={viewLoading}
      error={viewError}
      onClose={clearView}
    />
  ) : undefined;

  // ELIA_ACOMPANA_V1 - Elia sabe desde qué pantalla la llaman y a dónde se vuelve.
  if (view !== "elia") rememberScreen(view);
  const bridge = {
    equipo: enElJuego.equipo,
    openTask: (id: string) => setOpenTaskId(id),
    talk: (personaId: string | null, draft = "") => {
      setCompanyOpen(false); void talkTo(personaId, draft);
    },
    openCompany: () => setCompanyOpen(true),
    ...(isMobile ? { agente: abreAgente } : {}),
    open: (layer: "ajustes" | "codigo" | "observabilidad") => {
      if (layer === "ajustes") setSettingsOpen(true);
      else if (layer === "observabilidad") setObservabilityOpen(true);
      else { setMobileChat(false); setChatDock(false); setCodeOpen(true); }
    },
    go: (next: AppView, id?: string) => { selectView(next); if (id) setTarget({ view: next, id }); },
    target,
    tasksRevision,
  };
  if (enJuego) return (
    <CompanyBrandContext.Provider value={brand}>
      <Suspense fallback={<div className="boot-screen" role="status" aria-label={txt("Preparando tu espacio")} />}>
        <CasaJuego nombre={companyName ?? txt("Juegos")} charla={activeChat} hilo={threads.activeId} chatDe={activeChat.agent} abrirChat={abreChat} llamar={(quien, modo) => { setEnLlamada(quien); startCall(modo); }}
          pantalla={(vista) => { const entrada = demoViews[vista as keyof typeof demoViews]; return typeof entrada === "function" ? entrada(selectView) : entrada; }}
          code={(cerrar) => codeArea({ onClose: cerrar, live: true, juego: true, recoveryScope: { tenantId: auth.user!.tenantId!, actorId: auth.user!.id } })}
          ajustes={() => setSettingsOpen(true)} salir={() => { void auth.logout(); }} />
      </Suspense>
      {/* LLAMADA_JUEGO_V1 - el mismo hilo de Maya o de Gonzo, hablado: pasa por el mismo cuidado que lo escrito. */}
      {call && <Suspense fallback={null}><LiveCall key={enLlamada} mode={call} ambiente portraits={CARAS_JUEGO} onClose={hangUp}
        chat={{ ...activeChat, personaId: enLlamada, listen: (oye) => activeChat.listen((e) => oye("key" in e ? { ...e, key: enLlamada } : e)) }} /></Suspense>}
      <SettingsMenu open={settingsOpen} onClose={() => setSettingsOpen(false)} user={auth.user ?? null} tenantLabel={companyName ?? "Juegos"} demo={false}
        onSaved={(u) => { if (u.id === auth.user?.id) localStorage.setItem("agente_user", JSON.stringify(u)); }} onExitDemo={() => undefined} onLogout={() => { void auth.logout(); }} />
    </CompanyBrandContext.Provider>
  );
  const taskChanged = () => { setTasksRevision((n) => n + 1); return tasks.refresh(); };

  return (
    <CompanyBrandContext.Provider value={brand}>
    <InstallAppNotice onSteps={() => { setInstallSteps(true); setSettingsOpen(true); }} />
    <AppBridgeContext.Provider value={bridge}>
      <AppShell
        sidebar={sidebar}
        panel={panel}
        collapsed={collapsed && !isMobile}
        chatDock={dockedChat}
        mobileOpen={mobileNav}
        onCloseMobile={() => setMobileNav(false)}
      >
        {!isMobile && <TopBarV2
          status={status}
          statusLabel={statusLabel}
          contextLabel={companyName ?? contextLabel}
          onNewChat={handleNewChat}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          {...(view !== "elia" && !chatSurfaceVisible ? { onOpenElia: () => bridge.go("elia") } : {})}
          inChat={chatSurfaceVisible}
          onOpenMenu={() => setMobileNav(true)}
          // USER_COMPANIES_V1 - el cambio de empresa emite una sesion nueva y
          // recarga la app: ninguna vista, cache ni stream de la empresa
          // anterior sobrevive al cambio.
          {...(!demoSession && !auth.personal && auth.mode === "live" ? {
            companies: auth.user?.companies ?? [],
            activeTenantId: auth.user?.tenantId ?? null,
            onSwitchCompany: async (tenantId: string) => { await switchCompany(tenantId); window.location.reload(); },
          } : {})}
        />}

        <div className="v2-content" data-split={split ? "true" : undefined} ref={splitArea} style={splitStyle}>
          {split ? (
            <>
              <section className="v2-pane" data-pane="main" aria-label={txt("Vista actual")}>
                {renderViewContent(view)}
              </section>
              <div
                className="v2-split-handle"
                role="separator"
                aria-orientation={isMobile ? "horizontal" : "vertical"}
                aria-label={txt("Ajustar el reparto de la pantalla")}
                aria-valuemin={Math.round(SPLIT_MIN * 100)}
                aria-valuemax={Math.round((1 - SPLIT_MIN) * 100)}
                aria-valuenow={Math.round(splitRatio * 100)}
                tabIndex={0}
                onPointerDown={startSplitDrag}
                onKeyDown={onSplitKeyDown}
              >
                <span aria-hidden="true" />
              </div>
              <section className="v2-pane" data-pane="split" aria-label={txt("Vista dividida")}>
                {renderViewContent(split)}
              </section>
              <button
                type="button"
                className="v2-split-close"
                onClick={() => setSplit(null)}
                aria-label={txt("Cerrar vista dividida")}
                title={txt("Cerrar vista dividida")}
              >
                <X size={14} />
              </button>
            </>
          ) : isMobile && ficha ? (
            <PerfilAgente key={ficha} person={personOf(ficha)} habla={(chats.agent === ficha || chats.disponibles.includes(ficha) || ficha === "laia")} onBack={() => delante(() => setFicha(null))} />
          ) : (
            renderViewContent(view)
          )}
        </div>
        {isMobile && (
          <Pulgar
            vista={view}
            nombre={ficha ? AGENT_NAMES[ficha] : view === "gaming" ? "El Mundo" : txtDato(SPACE_LABELS[view] ?? "Pantalla")}
            ficha={ficha}
            agente={chats.agent ?? "laia"}
            agentes={chats.rows}
            hoja={hoja}
            setHoja={setHoja}
            fijada={view === principal && ficha === fijo}
            onFijar={() => { setPrincipal({ vista: view, ficha }); nuevoAqui(); setAviso({ texto: txt("Pantalla fijada. Tienes un chat nuevo y el de antes está guardado.") }); }}
            onCerrar={quitaPantalla}
            chat={chat}
            tenantLabel={contextLabel}
            juego={view === "gaming" ? { abierto: mobileSheetOpen, toca: toggleChat, nombre: studio.button ?? "Gonzo" } : null}
            propia={!ficha && MODELO_APP_IDS.some((id) => id === view)}
            tapada={companyOpen}
            ir={selectView}
            onAgente={abreAgente}
            onChatNuevo={() => { void talkTo(chats.agent, "", true); }}
            menu={menu}
            onMenu={abreMenu}
            onCierraMenu={() => { const h = menu?.hoja ?? 0; setMenu(null); setHoja(h); }}
            onMenuDeAntes={() => { setMenu(null); setMobileNav(true); }}
            onBuscar={() => { cierraMenus(); setPaletteOpen(true); }}
            onHablar={(id) => { void talkTo(id); }}
            onAviso={setAviso}
            onAjustes={() => setSettingsOpen(true)}
            onTarea={setOpenTaskId}
          />
        )}
      </AppShell>

      {/* SIDEBAR_CHAT_V1 - boton flotante persistente: el agente esta siempre a
          un toque; en movil abre una hoja inferior sin abandonar la pantalla. */}
      {showChatFab && (
        <button
          type="button"
          ref={chatFabRef}
          className={`chat-fab ${chatOpen ? "open" : ""}`}
          onClick={toggleChat}
          aria-label={chatOpen ? txt("Cerrar chat") : txt("Hablar con {agente}", { agente: studio.button ?? "tu agente" })}
          aria-expanded={chatOpen}
        >
          <span className="chat-fab-mark" aria-hidden="true">
            {chatOpen ? <X size={16} /> : <MessageSquare size={16} />}
          </span>
          <span className="chat-fab-label">{chatOpen ? txt("Cerrar chat") : studio.button ?? "Chat"}</span>
        </button>
      )}

      {mobileSheetOpen && (
        <MobileChatSheet
          chat={chat}
          tenantLabel={contextLabel}
          onClose={() => {
            setMobileChat(false);
            requestAnimationFrame(() => chatFabRef.current?.focus({ preventScroll: true }));
          }}
          onOpenFullChat={() => { keepThread(); setMobileChat(false); setView("chat"); }}
          onNewChat={nuevoAqui}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {import.meta.env.DEV && new URLSearchParams(location.search).get("sheetDebug") === "1" && (
        <MobileSheetDiagnostics />
      )}

      {/* ASISTENTE_VOZ_V1 - escucha en cualquier pantalla, también dentro de Agntia Code. */}
      {assistantOn && !demoSession && auth.user && <Suspense fallback={null}><Asistente user={auth.user.id} chat={activeChat} onOpen={(screen) => {
        setSettingsOpen(false); setCompanyOpen(false);
        if (screen === "code") { setMobileChat(false); setChatDock(false); setCodeOpen(true); return; }
        setCodeOpen(false);
        if (screen === "settings") setSettingsOpen(true);
        else if (screen === "gaming") openStudio();
        else selectView(screen as AppView);
      }} /></Suspense>}

      {/* VOZ_DIRECTA_V1 - flota sobre cualquier pantalla y sigue al cambiar de sitio. */}
      {trying.open && !demoSession && auth.user && <Suspense fallback={null}><Voces key={auth.user.id} chat={activeChat} /></Suspense>}

      {call && <Suspense fallback={null}><LiveCall mode={call} chat={chat} onClose={hangUp} /></Suspense>}

      {aviso && <div className="app-aviso" role={aviso.otra && !aviso.boton ? "alert" : "status"}><span>{aviso.texto}</span>{aviso.otra && <button type="button" onClick={() => { const otra = aviso.otra!; setAviso(null); otra(); }}>{aviso.boton ?? txt("Probar otra vez")}</button>}<button type="button" aria-label={txt("Quitar el aviso")} onClick={() => setAviso(null)}><X size={17} /></button></div>}

      <SettingsMenu
        open={settingsOpen}
        startPage={installSteps ? "install" : "home"}
        onClose={() => { setSettingsOpen(false); setInstallSteps(false); }}
        user={auth.user ?? null}
        identityReadOnly={!demoSession && isSyntheticWorkspace()}
        onSaved={(u) => {
          if (u.id === auth.user?.id && u.email === auth.user?.email) localStorage.setItem("agente_user", JSON.stringify(u));
        }}
        tenantLabel={demoSession ? `${DEMO_TENANT_NAME} · demo` : brand.brand?.name ?? contextLabel}
        demo={demoSession}
        onOpenAgenda={() => { setCompanyOpen(false); setSplit(null); setView("agenda"); }}
        onOpenCompany={() => setCompanyOpen(true)}
        {...(demoSession ? {} : { onOpenAccount: () => { setCompanyOpen(false); setSplit(null); sessionStorage.setItem("agntia_perfil", "cuenta"); setView("perfil"); window.dispatchEvent(new Event("agntia:cuenta")); } })}
        onOpenCode={() => {setMobileChat(false);setChatDock(false);setSettingsOpen(false);setCodeOpen(true);}}
        onOpenObservability={() => setObservabilityOpen(true)}
        onExitDemo={() => { void auth.logout(); }}
        onLogout={() => { void auth.logout(); }}
        dark={theme.dark}
        onToggleTheme={theme.toggle}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectView={selectView}
        onNewChat={handleNewChat}
      />

      {openTaskId && (
        <TaskDetailModal
          taskId={openTaskId}
          onClose={() => setOpenTaskId(null)}
          onChanged={taskChanged}
        />
      )}

      {reviewTaskId && (
        <ApprovalModal
          taskId={reviewTaskId}
          onClose={() => setReviewTaskId(null)}
          onChanged={taskChanged}
        />
      )}

      {companyOpen && (auth.personal || demoSession || (canUseCompanyNotebook(getSession()) && isMetaappConnected("company"))
        ? companyArea?.({
          onClose: () => setCompanyOpen(false),
          chat,
          tenantLabel: contextLabel,
          actorId: auth.user?.id,
          threads: chats.rows,
          activeThreadId: chats.agent,
          onSelectThread: (id: string) => { void abreChat(agentOf(id)); },
          onNewThread: nuevoAqui,
          onOpenWorkspaces: () => { setCompanyOpen(false); setView("apps"); },
          onOpenFullChat: () => { setCompanyOpen(false); setView("chat"); },
          onOpenSettings: () => { setCompanyOpen(false); setSettingsOpen(true); },
        })
        : <SpaceNotConnected overlay name="Mi Empresa" tenantLabel={companyName} onClose={() => setCompanyOpen(false)} />)}
      {codeOpen && codeArea?.({ onClose: () => setCodeOpen(false), live: !demoSession && auth.mode === "live", ...(!demoSession && auth.mode === "live" && auth.user?.tenantId ? {canonical:{panel:<ChatPanel chat={chat} userName={auth.user?.name}/>,threads:chats.rows,activeId:chats.agent,onSelect:(id:string)=>{void abreChat(agentOf(id));},onNew:nuevoAqui}}:{}), recoveryScope: auth.mode === "live" && auth.user?.tenantId ? {tenantId:auth.user.tenantId,actorId:auth.user.id} : undefined })}
      {observabilityOpen && (auth.personal || demoSession || (auth.mode === "live" && Boolean(sessionTenant) && isMetaappConnected("observability"))
        ? observabilityArea?.({ onClose: () => setObservabilityOpen(false) })
        : <SpaceNotConnected overlay name="Observabilidad" tenantLabel={companyName} onClose={() => setObservabilityOpen(false)} />)}
    </AppBridgeContext.Provider>
    </CompanyBrandContext.Provider>
  );
}
