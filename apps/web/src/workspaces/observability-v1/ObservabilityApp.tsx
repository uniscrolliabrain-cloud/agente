// OBSERVABILITY_METAAPP_V1 - tercer clon del laboratorio.
//
// Hermano de Tu Empresa (company-v2) y Agntia Code (code-v1): se abre desde
// Ajustes > Observabilidad y Ciberseguridad y tapa el shell mientras está
// abierto. Tiene 30 workspaces: en sesión real cada uno pinta RealObservability
// y 6 están en construcción; en sesión demo todo se describe con relleno
// (lorem ipsum) a propósito.
//
// Qué NO hace: no consulta el backend, no pide métricas, no ejecuta ningún
// comando y no presenta los textos de relleno como datos medidos.
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {captureSession,getSessionRevision,isDemoSession,subscribeToSessionChanges} from "../../api/client";
import RealObservability from "./RealObservability";
import {
  Activity,
  ArrowLeft,
  Brain,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  Hourglass,
  IdCard,
  KeyRound,
  Layers,
  Library,
  Menu,
  Network,
  PanelLeft,
  Pin,
  Radio,
  Route,
  ScanSearch,
  Search,
  ShieldCheck,
  Siren,
  X,
  Zap,
} from "lucide-react";
import "../../design-system/editorial-tokens.css";
import MetaChats from "../smart-ux/MetaChats";
import MetaDock from "../smart-ux/MetaDock";
import { OrderAnnounce, OrderGhost } from "../../ux/OrderGhost";
import { useRailSwipe } from "../../ux/useRailSwipe";
import SplitPane, { SplitDropHint } from "../../ux/SplitPane";
import {
  SmartCommandPalette,
  SmartShortcuts,
  useSmartNav,
  type SmartCommand,
  type SmartShortcut,
} from "../smart-ux/smart-ux";
import { WORKSPACE_TOTALS } from "./workspace-registry";
import "./observability.css";

type Icon = typeof Route;

export type ObservabilitySectionId =
  | "informe"
  | "panorama"
  | "agentes"
  | "informes"
  | "procedimientos"
  | "cuaderno"
  | "evolucion"
  | "entrenamiento"
  | "efectos"
  | "capacidades"
  | "consumo"
  | "codigo"
  | "integraciones"
  | "trazas"
  | "thoughts"
  | "contexto"
  | "entregas"
  | "fast"
  | "slow"
  | "jev"
  | "tarjetas"
  | "rag"
  | "grafo"
  | "memoria"
  | "kernel"
  | "bus"
  | "metricas"
  | "alertas"
  | "rls"
  | "egress"
  | "auditoria";

type Section = {
  id: ObservabilitySectionId;
  label: string;
  icon: Icon;
  group: string;
  title: string;
  lead: string;
};

const GROUPS = ["Hoy", "Trazas", "Cognición", "Plataforma", "Seguridad"] as const;

// 30 workspaces = puntos de impresión del runtime. Los ids siguen el orden
// en que se leen en una traza: entrada -> contexto -> motores -> plataforma ->
// seguridad.
const SECTIONS: Section[] = [
  { id: "informe", label: "Informe", icon: Activity, group: "Hoy", title: "Informe inteligente", lead: "Lo que pasa ahora, con evidencia y sin autoridad operativa. Hallazgos, estado de fuentes, conexiones y los 30 espacios de diagnóstico." },
  { id: "trazas", label: "Traza completa", icon: Route, group: "Trazas", title: "Una traza, de la entrada al recibo", lead: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aquí se imprimirá la cadena completa de un turno con una sola clave de correlación." },
  { id: "thoughts", label: "Thoughts", icon: Brain, group: "Trazas", title: "Thoughts con su atención", lead: "Sed do eiusmod tempor incididunt ut labore. Cada pensamiento mostrará rol, actor, vector de atención, aristas y procedencia." },
  { id: "contexto", label: "Contexto y snapshots", icon: Layers, group: "Trazas", title: "Qué vio el modelo, literalmente", lead: "Ut enim ad minim veniam, quis nostrud exercitation. Segmentos, tokens, marcas de agua y por qué entró o quedó fuera cada referencia." },
  { id: "entregas", label: "Entregas y recibos", icon: FileCheck2, group: "Trazas", title: "Reserva, render y ack", lead: "Duis aute irure dolor in reprehenderit. Lease, fence y recibo por tarjeta entregada, con la diferencia entre «consumido» y «recibido»." },
  { id: "panorama", label: "Panorama cognitivo", icon: Activity, group: "Cognición", title: "Censo real de la empresa", lead: "Circuito Slow → Kernel → Runtime → Fast, tarjetas, memoria, grafo multicapa, atención y diario: lo que el sistema ha registrado de verdad." },
  { id: "agentes", label: "Agentes", icon: Brain, group: "Cognición", title: "Empleados digitales y su personalidad", lead: "Identidad, tono, objetivo, memorias propias, SOPs, herramientas y permisos de cada agente, y cuántas veces ha cambiado su personalidad en los chats." },
  { id: "informes", label: "Informes", icon: ClipboardCheck, group: "Cognición", title: "Informes a demanda", lead: "Preguntas sobre lo que el sistema ha registrado: circuito, inteligencia distribuida, conocimiento y dogfooding. Se generan, se guardan y se leen cuando hacen falta." },
  { id: "cuaderno", label: "Cuaderno y métodos", icon: IdCard, group: "Cognición", title: "Cómo se está compilando la empresa", lead: "Avance de los 64 ejercicios de Mi Empresa, versiones, últimas ediciones y los métodos que has confirmado o retirado." },
  { id: "evolucion", label: "Empresa en el tiempo", icon: Activity, group: "Cognición", title: "Cómo se recompila la empresa", lead: "Una foto diaria de la empresa compilada y lo que cambió: ejercicios, métodos, SOPs, publicación y capacidades." },
  { id: "entrenamiento", label: "Entrenamiento", icon: Brain, group: "Cognición", title: "¿Aprenden de ti?", lead: "Qué métodos confirmados usan los agentes, con qué revisión, cuáles están obsoletos y cuánto consumimos." },
  { id: "efectos", label: "Efectos y recibos", icon: FileCheck2, group: "Plataforma", title: "Qué se ha hecho de verdad fuera", lead: "Recibos de negocio por capacidad: confirmados, sin confirmar, pendientes o inciertos, y qué reconciliar." },
  { id: "capacidades", label: "Capacidades", icon: Layers, group: "Plataforma", title: "Qué puede hacer de verdad el runtime", lead: "Contratos registrados con riesgo, efectos y aprobación, ejecutores, y lo instalado desde los repos hijos." },
  { id: "procedimientos", label: "SOPs y workflows", icon: ClipboardCheck, group: "Cognición", title: "Qué procedimientos se ejecutan", lead: "SOPs ejecutados y cómo terminaron, disparadores que saltaron, runs por rol con su duración y las operaciones del kernel que los autorizaron." },
  { id: "consumo", label: "Consumo de modelos", icon: Activity, group: "Cognición", title: "Cuánto pensamos", lead: "Llamadas a modelos por carril y día, tokens estimados, coste si hay precios definidos y el trabajo de Slow que generan." },
  { id: "fast", label: "Fast", icon: Zap, group: "Cognición", title: "El prompt que recibió Fast", lead: "Excepteur sint occaecat cupidatat non proident. Prompt registrado, mensajes enviados, latencia, presupuesto y eventos públicos emitidos." },
  { id: "slow", label: "Slow", icon: Hourglass, group: "Cognición", title: "Trabajo durable, paso a paso", lead: "Sunt in culpa qui officia deserunt. Cola, fence, intentos, presupuesto de contexto y de salida, y por qué un job terminó en fallo." },
  { id: "jev", label: "JEV", icon: ScanSearch, group: "Cognición", title: "Las siete preguntas del clasificador", lead: "Mollit anim id est laborum. Respuestas con sus probabilidades, modelo reportado, uso y recibo de salida (egress)." },
  { id: "tarjetas", label: "Tarjetas", icon: IdCard, group: "Cognición", title: "De pensamiento a tarjeta", lead: "At vero eos et accusamus. Tarjeta, evidencia, epistemia, familia ontológica y revisión propuesta frente a aprobada." },
  { id: "rag", label: "RAG", icon: Library, group: "Cognición", title: "Qué se recuperó y qué se descartó", lead: "Nam libero tempore, cum soluta nobis. Consulta, aciertos, revisiones obsoletas y estado degradado de la fuente." },
  { id: "grafo", label: "Grafo", icon: Network, group: "Cognición", title: "Aristas y su procedencia", lead: "Temporibus autem quibusdam et aut officiis. Vecinos, profundidad, revisiones enlazadas y aristas rechazadas por cambio." },
  { id: "memoria", label: "Memoria longitudinal", icon: Brain, group: "Cognición", title: "Segmentos, retención y borrado", lead: "Itaque earum rerum hic tenetur. Segmentos por evento, contexto narrativo empaquetado y ejecuciones de purga por antigüedad." },
  { id: "codigo", label: "Código", icon: Route, group: "Plataforma", title: "Desarrollo del código", lead: "Informe diario de main y de las ramas activas, generado por GitHub Actions." },
  { id: "integraciones", label: "Fábrica de integraciones", icon: Layers, group: "Plataforma", title: "Del proveedor a la capacidad", lead: "Almacén de lo que llega de APIs, SDK, Composio, MCP y webhooks, y su embudo hasta capacidad publicada." },
  { id: "kernel", label: "Kernel", icon: Cpu, group: "Plataforma", title: "Turnos, hijos y cierre", lead: "Quis autem vel eum iure reprehenderit. Árbol de turnos, quién abrió y cerró, con qué motivo y qué auditoría dejó cada paso." },
  { id: "bus", label: "Bus de eventos", icon: Radio, group: "Plataforma", title: "Log durable y cursores", lead: "Nemo enim ipsam voluptatem. Secuencia por tenant, causalidad, deduplicación y retraso de cada consumidor." },
  { id: "metricas", label: "Métricas y SLO", icon: Activity, group: "Plataforma", title: "Series, cuantiles y huecos", lead: "Neque porro quisquam est. Latencia por etapa, saturación de carriles y la diferencia entre «cero medido» y «no disparó»." },
  { id: "alertas", label: "Alertas y readiness", icon: Siren, group: "Plataforma", title: "Qué está listo y qué no", lead: "Qui dolorem ipsum quia dolor. Preflight de secretos, estado de workers y alertas que distinguen silencio de avería." },
  { id: "rls", label: "Aislamiento y RLS", icon: ShieldCheck, group: "Seguridad", title: "Quién puede ver qué", lead: "Ut enim ad minima veniam. Identidad, política vigente, aislamiento por tenant y pruebas de fuga entre cuentas." },
  { id: "egress", label: "Secretos y egress", icon: KeyRound, group: "Seguridad", title: "Qué sale y con qué permiso", lead: "Quis nostrum exercitationem. Nombres de variables, nunca valores; permisos de salida, cuotas y caducidad de cada concesión." },
  { id: "auditoria", label: "Auditoría y cumplimiento", icon: ClipboardCheck, group: "Seguridad", title: "La cadena que se puede verificar", lead: "At vero eos et accusamus et iusto. Entradas de auditoría con hash, verificación de cadena y límites declarados del sistema." },
];

const SECTION_IDS = SECTIONS.map((section) => section.id);

/* ------------------------------------------------------------------ chats
 * Igual que en Tu Empresa y Agntia Code, el rail lleva la lista de
 * conversaciones del entorno. Aquí son investigaciones abiertas sobre trazas:
 * ninguna se ejecuta, todas existen para validar el comportamiento del rail. */
type ObsChat = { id: string; title: string; preview: string };

const SEED_CHATS: ObsChat[] = [
  { id: "q1", title: "Por qué el turno 4182 tardó 9 s", preview: "Sospecha del carril Fast, sin confirmar." },
  { id: "q2", title: "JEV rechazó tres tarjetas seguidas", preview: "Comparar respuesta del clasificador con el recibo." },
  { id: "q3", title: "Lectura cruzada entre dos tenants", preview: "Solo estructura: ninguna consulta real de datos." },
];

const LOREM_ROWS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa.",
  "Mollit anim id est laborum, sed ut perspiciatis unde omnis.",
];

const LOREM_STATS = ["00", "—", "0 ms", "n/d"];

function Block({ title, hint }: { title: string; hint: string }) {
  return (
    <section className="ob-panel">
      <header>
        <h2>{title}</h2>
        <small>{hint}</small>
      </header>
      <ul className="ob-rows">
        {LOREM_ROWS.map((row, index) => (
          <li key={row}>
            <span className="ob-dot" aria-hidden="true" data-i={index} />
            <span>{row}</span>
            <em>lorem</em>
          </li>
        ))}
      </ul>
    </section>
  );
}

// SPLIT_PANE_V1 - el cuerpo de un workspace, extraído para poder pintar dos a
// la vez sin duplicar contenido.
function Workspace({ section, demo, onNavigate }: { section: Section; demo:boolean; onNavigate:(id:string)=>void }) {
  if(!demo)return <RealObservability key={section.id} section={section.id} title={section.title} onNavigate={onNavigate}/>;
  return (
    <>
      <article className="ob-hero">
        <span className="ob-kicker">
          {section.group} · workspace {String(SECTION_IDS.indexOf(section.id) + 1).padStart(2, "0")} de {SECTION_IDS.length}
        </span>
        <h1>{section.title}</h1>
        <p>{section.lead}</p>
        <div className="ob-hero-tags">
          <span>Sin backend</span>
          <span>Texto de relleno</span>
          <span>Estructura validada</span>
        </div>
      </article>

      <div className="ob-stats" aria-label="Indicadores de relleno">
        {["Eventos", "Traza media", "Latencia p99", "Incidencias"].map((label, index) => (
          <div className="ob-stat" key={label}>
            <small>{label}</small>
            <b>{LOREM_STATS[index]}</b>
            <em>lorem ipsum</em>
          </div>
        ))}
      </div>

      <div className="ob-grid">
        <Block title="Qué se imprimirá aquí" hint="Contrato de datos previsto" />
        <Block title="Estado del contrato" hint="Lo que tiene que existir antes de conectar" />
      </div>
    </>
  );
}

export default function ObservabilityApp({ onClose }: { onClose: () => void }) {
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedObservability key={revision} onClose={onClose}/>;
}
function ScopedObservability({ onClose }: { onClose: () => void }) {
 const demo=isDemoSession();
 const [session]=useState(captureSession);
  const nav = useSmartNav<ObservabilitySectionId>({
    storageKey: "agntia_obs_nav_v1",
    ids: SECTION_IDS,
    initial: "informe",
    onDropOutside: (id) => setSplitId(id as ObservabilitySectionId),
    railSelector: ".ob-rail",
  });
  // SPLIT_PANE_V1 - el workspace que se mira al lado.
  const [splitId, setSplitId] = useState<ObservabilitySectionId | null>(null);
  const splitSection = splitId ? (SECTIONS.find((entry) => entry.id === splitId) ?? null) : null;
  const [drawer, setDrawer] = useState(false);
  // RAIL_SWIPE_V1 - el mismo gesto de borde que en Conocimiento.
  useRailSwipe({ open: drawer, onOpen: () => setDrawer(true), onClose: () => setDrawer(false) });
  const [notice, setNotice] = useState<string | null>(null);
  const [chats, setChats] = useState<ObsChat[]>(demo?SEED_CHATS:[]);
  const [chatId, setChatId] = useState<string | null>(null);

  const section = SECTIONS.find((entry) => entry.id === nav.sectionId) ?? SECTIONS[0];
  const { go, pins, isPinned, togglePin, collapsed, setCollapsed, openPalette, openShortcuts, sortSections, bindRow, orderDrag, orderAnnounce, orderOutside } = nav;
  const navigateTo = (id: string) => { if (SECTION_IDS.includes(id as ObservabilitySectionId)) { go(id as ObservabilitySectionId); setDrawer(false); } };

  // Mismo contrato que los otros dos clones: la meta-app escucha en captura y
  // corta la propagación para que el shell que queda debajo no abra a la vez su
  // propia paleta ni intercepte Esc. Después, precedencia de capas al cerrar.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          Boolean(target.isContentEditable));
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && key === "k") {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (nav.paletteOpen) nav.closePalette();
        else openPalette();
        return;
      }
      if (mod && key === "b") {
        event.preventDefault();
        event.stopImmediatePropagation();
        setCollapsed((value) => !value);
        return;
      }
      if (!mod && !typing && (event.key === "/" || event.key === "?")) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.key === "?") openShortcuts();
        else openPalette();
        return;
      }
      if (event.key !== "Escape") return;
      event.stopImmediatePropagation();
      if (nav.paletteOpen) nav.closePalette();
      else if (nav.shortcutsOpen) nav.closeShortcuts();
      else if (drawer) setDrawer(false);
      else onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [
    drawer,
    onClose,
    openPalette,
    openShortcuts,
    setCollapsed,
    nav.paletteOpen,
    nav.closePalette,
    nav.shortcutsOpen,
    nav.closeShortcuts,
  ]);

  const commands = useMemo<SmartCommand[]>(
    () =>
      SECTIONS.map((entry) => ({
        id: entry.id,
        label: entry.label,
        group: "Ir a",
        hint: entry.group,
        keywords: entry.title,
        canPin: true,
        run: () => {
          go(entry.id);
          setDrawer(false);
        },
      })),
    [go],
  );

  const shortcuts: SmartShortcut[] = [
    { keys: "⌘K", label: "Buscar workspace o acción", group: "Navegación" },
    { keys: "/", label: "Abrir la búsqueda", group: "Navegación" },
    { keys: "⌘B", label: "Plegar o expandir el menú", group: "Navegación" },
    { keys: "?", label: "Ver todos los atajos", group: "Navegación" },
    { keys: "esc", label: "Cerrar capas y volver a la app", group: "Navegación" },
    { keys: "doble clic", label: "Fijar o desfijar un acceso", group: "Accesos" },
    { keys: "alt + ↑↓", label: "Mover un acceso fijado", group: "Accesos" },
  ];

  if(!session.isCurrent())return null;
  return (
    <div
      className={"ob-root meta-dock-root" + (collapsed ? " is-collapsed" : "")}
      role="dialog"
      aria-modal="true"
      aria-label={demo?"Observabilidad y Ciberseguridad · meta-app de laboratorio":"Observabilidad y Ciberseguridad · piloto"}
    >
      <MetaDock entries={SECTIONS} activeView={section.id} onSelectView={go} namespace="agntia_obs" />
      <OrderGhost drag={orderDrag} />
      <OrderAnnounce text={orderAnnounce} />
      <SplitDropHint active={orderOutside} />
      <button
        type="button"
        className={"ob-scrim" + (drawer ? " is-on" : "")}
        aria-label="Cerrar menú"
        onClick={() => setDrawer(false)}
      />

      <aside className={"ob-rail" + (drawer ? " is-open" : "")}>
        <div className="ob-brand">
          <div className="ob-brand-mark" aria-hidden="true">
            <span />
          </div>
          <div className="ob-brand-text">
            <small>AgntiaPro</small>
            <strong>Observabilidad</strong>
            <em>y Ciberseguridad</em>
          </div>
          <button type="button" className="ob-rail-close" aria-label="Cerrar menú" onClick={() => setDrawer(false)}>
            <X size={16} />
          </button>
        </div>

        {demo&&<MetaChats
          namespace="agntia_obs"
          items={chats}
          active={chatId}
          onSelect={(id) => {
            setChatId(id);
            setDrawer(false);
          }}
          onRename={(id, title) => setChats((list) => list.map((chat) => (chat.id === id ? { ...chat, title } : chat)))}
          onNew={() =>
            setChats((list) => [
              {
                id: `q${Date.now()}`,
                title: "Nueva investigación",
                preview: "Solo interfaz: aquí se abrirá una traza concreta.",
              },
              ...list,
            ])
          }
        />}

        <nav className="ob-nav" aria-label="Workspaces de observabilidad">
          {pins.length > 0 && (
            <div className="ob-nav-group">
              <small>
                <Pin size={10} aria-hidden="true" /> Fijados
              </small>
              {pins.map((id) => {
                const pinned = SECTIONS.find((entry) => entry.id === id);
                if (!pinned) return null;
                const Icon = pinned.icon;
                return (
                  <button
                    type="button"
                    key={`pin-${id}`}
                    className={id === section.id ? "is-active" : ""}
                    aria-current={id === section.id ? "page" : undefined}
                    onClick={() => {
                      go(pinned.id);
                      setDrawer(false);
                    }}
                  >
                    <Icon size={16} />
                    <span>{pinned.label}</span>
                    <Pin size={11} className="ob-nav-pinmark" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
          {GROUPS.map((group) => (
            <div className="ob-nav-group" key={group}>
              <small>{group}</small>
              {sortSections(SECTIONS.filter((entry) => entry.group === group)).map(({ id, label, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  {...bindRow(id, label)}
                  className={id === section.id ? "is-active" : ""}
                  aria-current={id === section.id ? "page" : undefined}
                  title={label}
                  onClick={() => {
                    go(id);
                    setDrawer(false);
                  }}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {isPinned(id) && <Pin size={11} className="ob-nav-pinmark" aria-hidden="true" />}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="ob-rail-foot">
          <div className="ob-progress">
            <div>
              <span>Workspaces</span>
              <b>{demo ? SECTIONS.length : WORKSPACE_TOTALS.ready} / {demo ? SECTIONS.length : WORKSPACE_TOTALS.total}</b>
            </div>
            <span className="ob-track">
              <i style={{ width: demo ? "100%" : `${Math.round((WORKSPACE_TOTALS.ready / WORKSPACE_TOTALS.total) * 100)}%` }} />
            </span>
            <small>{demo?"Estructura lista · contenido lorem ipsum":`${WORKSPACE_TOTALS.ready} listos · ${WORKSPACE_TOTALS.partial} parciales · ${WORKSPACE_TOTALS.noSource} sin fuente`}</small>
          </div>
          <button type="button" className="ob-back" onClick={onClose}>
            <ArrowLeft size={15} />
            <span>Volver a la app</span>
          </button>
          <div className="ob-user">
            <span className="ob-avatar">OW</span>
            <div>
              <b>{demo?"Agntia Demo":"Sesión actual"}</b>
              <small>{demo?"Propietario · demo":"Acceso según servidor"}</small>
            </div>
            <PanelLeft size={15} />
          </div>
        </div>
      </aside>

      <div className="ob-stage">
        <header className="ob-top">
          <div className="ob-top-left">
            <button type="button" className="ob-icon-btn ob-only-mobile" aria-label="Abrir menú" onClick={() => setDrawer(true)}>
              <Menu size={17} />
            </button>
            <button
              type="button"
              className="ob-icon-btn ob-only-desktop"
              aria-label={collapsed ? "Expandir menú" : "Plegar menú"}
              onClick={() => setCollapsed((value) => !value)}
            >
              <PanelLeft size={17} />
            </button>
            <nav className="ob-crumb" aria-label="Ruta">
              <button type="button" className="ob-crumb-root" onClick={() => go("informe")}>
                Observabilidad
              </button>
              <ChevronRight size={13} />
              <span>{section.group}</span>
              <ChevronRight size={13} />
              <b aria-current="page">{section.label}</b>
            </nav>
          </div>
          <div className="ob-top-right">
            <button
              type="button"
              className="ob-icon-btn"
              aria-label="Buscar en observabilidad"
              aria-haspopup="dialog"
              onClick={openPalette}
            >
              <Search size={16} />
            </button>
            <span className="ob-demo">
              <span /> {demo?"Lorem ipsum":"Piloto de diagnóstico"}
            </span>
            <button
              type="button"
              className="ob-top-search"
              onClick={openPalette}
              aria-haspopup="dialog"
              aria-keyshortcuts="Meta+K Control+K"
              title="Buscar workspaces y acciones (⌘K)"
            >
              <Search size={14} />
              <span>Buscar en los {SECTIONS.length} workspaces…</span>
              <kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              className="ob-btn ob-btn--ghost ob-only-desktop"
              disabled={!demo}
              onClick={() => setNotice("El dump real llegará cuando el runtime exponga la traza.")}
            >
              Exportar traza
            </button>
            <button
              type="button"
              className="ob-btn ob-btn--solid"
              onClick={() => togglePin(section.id)}
              aria-pressed={isPinned(section.id)}
            >
              <Pin size={14} /> {isPinned(section.id) ? "Fijado" : "Fijar"}
            </button>
          </div>
        </header>

        <div className="ob-scroll">
          <SplitPane
            label={splitSection?.title ?? ""}
            {...(splitSection ? { side: <Workspace section={splitSection} demo={demo} onNavigate={navigateTo} /> } : {})}
            onClose={() => setSplitId(null)}
          >
            <Workspace section={section} demo={demo} onNavigate={navigateTo} />
          </SplitPane>

          <footer className="ob-note">
            {demo?<><b>Contenido de relleno.</b> Este workspace existe para validar navegación, densidad y comportamiento. Ningún texto ni cifra de esta pantalla describe el sistema real.</>:<><b>Diagnóstico parcial.</b> Sin autoridad operativa. No se muestran logs globales ni se ejecutan recuperaciones.</>}
          </footer>
        </div>
      </div>

      {notice && (
        <div className="ob-toast" role="status">
          <span>{notice}</span>
          <button type="button" aria-label="Cerrar aviso" onClick={() => setNotice(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <SmartCommandPalette
        open={nav.paletteOpen}
        tone="code"
        title="Observabilidad y Ciberseguridad"
        subtitle={`${SECTIONS.length} workspaces`}
        placeholder="Buscar workspace o acción…"
        commands={commands}
        recents={nav.recents}
        pins={pins}
        onTogglePin={togglePin}
        onClose={nav.closePalette}
        onShowShortcuts={nav.openShortcuts}
      />
      <SmartShortcuts
        open={nav.shortcutsOpen}
        tone="code"
        title="Atajos · Observabilidad"
        shortcuts={shortcuts}
        onClose={nav.closeShortcuts}
      />
    </div>
  );
}
