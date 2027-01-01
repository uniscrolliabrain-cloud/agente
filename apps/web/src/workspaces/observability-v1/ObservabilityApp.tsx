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
import { txt } from "../../i18n";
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

const GROUPS = [txt("Hoy"), txt("Trazas"), txt("Cognición"), txt("Plataforma"), txt("Seguridad")] as const;

// 30 workspaces = puntos de impresión del runtime. Los ids siguen el orden
// en que se leen en una traza: entrada -> contexto -> motores -> plataforma ->
// seguridad.
const SECTIONS: Section[] = [
  { id: "informe", label: txt("Informe"), icon: Activity, group: txt("Hoy"), title: txt("Informe inteligente"), lead: txt("Lo que pasa ahora, con evidencia y sin autoridad operativa. Hallazgos, estado de fuentes, conexiones y los 30 espacios de diagnóstico.") },
  { id: "trazas", label: txt("Traza completa"), icon: Route, group: txt("Trazas"), title: txt("Una traza, de la entrada al recibo"), lead: txt("Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aquí se imprimirá la cadena completa de un turno con una sola clave de correlación.") },
  { id: "thoughts", label: txt("Thoughts"), icon: Brain, group: txt("Trazas"), title: txt("Thoughts con su atención"), lead: txt("Sed do eiusmod tempor incididunt ut labore. Cada pensamiento mostrará rol, actor, vector de atención, aristas y procedencia.") },
  { id: "contexto", label: txt("Contexto y snapshots"), icon: Layers, group: txt("Trazas"), title: txt("Qué vio el modelo, literalmente"), lead: txt("Ut enim ad minim veniam, quis nostrud exercitation. Segmentos, tokens, marcas de agua y por qué entró o quedó fuera cada referencia.") },
  { id: "entregas", label: txt("Entregas y recibos"), icon: FileCheck2, group: txt("Trazas"), title: txt("Reserva, render y ack"), lead: txt("Duis aute irure dolor in reprehenderit. Lease, fence y recibo por tarjeta entregada, con la diferencia entre «consumido» y «recibido».") },
  { id: "panorama", label: txt("Panorama cognitivo"), icon: Activity, group: txt("Cognición"), title: txt("Censo real de la empresa"), lead: txt("Circuito Slow → Kernel → Runtime → Fast, tarjetas, memoria, grafo multicapa, atención y diario: lo que el sistema ha registrado de verdad.") },
  { id: "agentes", label: txt("Agentes"), icon: Brain, group: txt("Cognición"), title: txt("Empleados digitales y su personalidad"), lead: txt("Identidad, tono, objetivo, memorias propias, SOPs, herramientas y permisos de cada agente, y cuántas veces ha cambiado su personalidad en los chats.") },
  { id: "informes", label: txt("Informes"), icon: ClipboardCheck, group: txt("Cognición"), title: txt("Informes a demanda"), lead: txt("Preguntas sobre lo que el sistema ha registrado: circuito, inteligencia distribuida, conocimiento y dogfooding. Se generan, se guardan y se leen cuando hacen falta.") },
  { id: "cuaderno", label: txt("Cuaderno y métodos"), icon: IdCard, group: txt("Cognición"), title: txt("Cómo se está compilando la empresa"), lead: txt("Avance de los 64 ejercicios de Mi Empresa, versiones, últimas ediciones y los métodos que has confirmado o retirado.") },
  { id: "evolucion", label: txt("Empresa en el tiempo"), icon: Activity, group: txt("Cognición"), title: txt("Cómo se recompila la empresa"), lead: txt("Una foto diaria de la empresa compilada y lo que cambió: ejercicios, métodos, SOPs, publicación y capacidades.") },
  { id: "entrenamiento", label: txt("Entrenamiento"), icon: Brain, group: txt("Cognición"), title: txt("¿Aprenden de ti?"), lead: txt("Qué métodos confirmados usan los agentes, con qué revisión, cuáles están obsoletos y cuánto consumimos.") },
  { id: "efectos", label: txt("Efectos y recibos"), icon: FileCheck2, group: txt("Plataforma"), title: txt("Qué se ha hecho de verdad fuera"), lead: txt("Recibos de negocio por capacidad: confirmados, sin confirmar, pendientes o inciertos, y qué reconciliar.") },
  { id: "capacidades", label: txt("Capacidades"), icon: Layers, group: txt("Plataforma"), title: txt("Qué puede hacer de verdad el runtime"), lead: txt("Contratos registrados con riesgo, efectos y aprobación, ejecutores, y lo instalado desde los repos hijos.") },
  { id: "procedimientos", label: txt("SOPs y workflows"), icon: ClipboardCheck, group: txt("Cognición"), title: txt("Qué procedimientos se ejecutan"), lead: txt("SOPs ejecutados y cómo terminaron, disparadores que saltaron, runs por rol con su duración y las operaciones del kernel que los autorizaron.") },
  { id: "consumo", label: txt("Consumo de modelos"), icon: Activity, group: txt("Cognición"), title: txt("Cuánto pensamos"), lead: txt("Llamadas a modelos por carril y día, tokens estimados, coste si hay precios definidos y el trabajo de Slow que generan.") },
  { id: "fast", label: txt("Fast"), icon: Zap, group: txt("Cognición"), title: txt("El prompt que recibió Fast"), lead: txt("Excepteur sint occaecat cupidatat non proident. Prompt registrado, mensajes enviados, latencia, presupuesto y eventos públicos emitidos.") },
  { id: "slow", label: txt("Slow"), icon: Hourglass, group: txt("Cognición"), title: txt("Trabajo durable, paso a paso"), lead: txt("Sunt in culpa qui officia deserunt. Cola, fence, intentos, presupuesto de contexto y de salida, y por qué un job terminó en fallo.") },
  { id: "jev", label: "JEV", icon: ScanSearch, group: txt("Cognición"), title: txt("Las siete preguntas del clasificador"), lead: txt("Mollit anim id est laborum. Respuestas con sus probabilidades, modelo reportado, uso y recibo de salida (egress).") },
  { id: "tarjetas", label: txt("Tarjetas"), icon: IdCard, group: txt("Cognición"), title: txt("De pensamiento a tarjeta"), lead: txt("At vero eos et accusamus. Tarjeta, evidencia, epistemia, familia ontológica y revisión propuesta frente a aprobada.") },
  { id: "rag", label: "RAG", icon: Library, group: txt("Cognición"), title: txt("Qué se recuperó y qué se descartó"), lead: txt("Nam libero tempore, cum soluta nobis. Consulta, aciertos, revisiones obsoletas y estado degradado de la fuente.") },
  { id: "grafo", label: txt("Grafo"), icon: Network, group: txt("Cognición"), title: txt("Aristas y su procedencia"), lead: txt("Temporibus autem quibusdam et aut officiis. Vecinos, profundidad, revisiones enlazadas y aristas rechazadas por cambio.") },
  { id: "memoria", label: txt("Memoria longitudinal"), icon: Brain, group: txt("Cognición"), title: txt("Segmentos, retención y borrado"), lead: txt("Itaque earum rerum hic tenetur. Segmentos por evento, contexto narrativo empaquetado y ejecuciones de purga por antigüedad.") },
  { id: "codigo", label: txt("Código"), icon: Route, group: txt("Plataforma"), title: txt("Desarrollo del código"), lead: txt("Informe diario de main y de las ramas activas, generado por GitHub Actions.") },
  { id: "integraciones", label: txt("Fábrica de integraciones"), icon: Layers, group: txt("Plataforma"), title: txt("Del proveedor a la capacidad"), lead: txt("Almacén de lo que llega de APIs, SDK, Composio, MCP y webhooks, y su embudo hasta capacidad publicada.") },
  { id: "kernel", label: txt("Kernel"), icon: Cpu, group: txt("Plataforma"), title: txt("Turnos, hijos y cierre"), lead: txt("Quis autem vel eum iure reprehenderit. Árbol de turnos, quién abrió y cerró, con qué motivo y qué auditoría dejó cada paso.") },
  { id: "bus", label: txt("Bus de eventos"), icon: Radio, group: txt("Plataforma"), title: txt("Log durable y cursores"), lead: txt("Nemo enim ipsam voluptatem. Secuencia por tenant, causalidad, deduplicación y retraso de cada consumidor.") },
  { id: "metricas", label: txt("Métricas y SLO"), icon: Activity, group: txt("Plataforma"), title: txt("Series, cuantiles y huecos"), lead: txt("Neque porro quisquam est. Latencia por etapa, saturación de carriles y la diferencia entre «cero medido» y «no disparó».") },
  { id: "alertas", label: txt("Alertas y readiness"), icon: Siren, group: txt("Plataforma"), title: txt("Qué está listo y qué no"), lead: txt("Qui dolorem ipsum quia dolor. Preflight de secretos, estado de workers y alertas que distinguen silencio de avería.") },
  { id: "rls", label: txt("Aislamiento y RLS"), icon: ShieldCheck, group: txt("Seguridad"), title: txt("Quién puede ver qué"), lead: txt("Ut enim ad minima veniam. Identidad, política vigente, aislamiento por tenant y pruebas de fuga entre cuentas.") },
  { id: "egress", label: txt("Secretos y egress"), icon: KeyRound, group: txt("Seguridad"), title: txt("Qué sale y con qué permiso"), lead: txt("Quis nostrum exercitationem. Nombres de variables, nunca valores; permisos de salida, cuotas y caducidad de cada concesión.") },
  { id: "auditoria", label: txt("Auditoría y cumplimiento"), icon: ClipboardCheck, group: txt("Seguridad"), title: txt("La cadena que se puede verificar"), lead: txt("At vero eos et accusamus et iusto. Entradas de auditoría con hash, verificación de cadena y límites declarados del sistema.") },
];

const SECTION_IDS = SECTIONS.map((section) => section.id);

/* ------------------------------------------------------------------ chats
 * Igual que en Tu Empresa y Agntia Code, el rail lleva la lista de
 * conversaciones del entorno. Aquí son investigaciones abiertas sobre trazas:
 * ninguna se ejecuta, todas existen para validar el comportamiento del rail. */
type ObsChat = { id: string; title: string; preview: string };

const SEED_CHATS: ObsChat[] = [
  { id: "q1", title: txt("Por qué el turno 4182 tardó 9 s"), preview: txt("Sospecha del carril Fast, sin confirmar.") },
  { id: "q2", title: txt("JEV rechazó tres tarjetas seguidas"), preview: txt("Comparar respuesta del clasificador con el recibo.") },
  { id: "q3", title: txt("Lectura cruzada entre dos tenants"), preview: txt("Solo estructura: ninguna consulta real de datos.") },
];

const LOREM_ROWS = [
  txt("Lorem ipsum dolor sit amet, consectetur adipiscing elit."),
  txt("Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."),
  txt("Ut enim ad minim veniam, quis nostrud exercitation ullamco."),
  txt("Duis aute irure dolor in reprehenderit in voluptate velit esse."),
  txt("Excepteur sint occaecat cupidatat non proident, sunt in culpa."),
  txt("Mollit anim id est laborum, sed ut perspiciatis unde omnis."),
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
            <em>{txt("lorem")}</em>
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
          {section.group}{" "}{txt("· workspace")}{" "}{String(SECTION_IDS.indexOf(section.id) + 1).padStart(2, "0")}{" "}{txt("de")}{" "}{SECTION_IDS.length}
        </span>
        <h1>{section.title}</h1>
        <p>{section.lead}</p>
        <div className="ob-hero-tags">
          <span>{txt("Sin backend")}</span>
          <span>{txt("Texto de relleno")}</span>
          <span>{txt("Estructura validada")}</span>
        </div>
      </article>

      <div className="ob-stats" aria-label={txt("Indicadores de relleno")}>
        {[txt("Eventos"), txt("Traza media"), txt("Latencia p99"), txt("Incidencias")].map((label, index) => (
          <div className="ob-stat" key={label}>
            <small>{label}</small>
            <b>{LOREM_STATS[index]}</b>
            <em>{txt("lorem ipsum")}</em>
          </div>
        ))}
      </div>

      <div className="ob-grid">
        <Block title={txt("Qué se imprimirá aquí")} hint={txt("Contrato de datos previsto")} />
        <Block title={txt("Estado del contrato")} hint={txt("Lo que tiene que existir antes de conectar")} />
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
        group: txt("Ir a"),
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
    { keys: "⌘K", label: txt("Buscar workspace o acción"), group: txt("Navegación") },
    { keys: "/", label: txt("Abrir la búsqueda"), group: txt("Navegación") },
    { keys: "⌘B", label: txt("Plegar o expandir el menú"), group: txt("Navegación") },
    { keys: "?", label: txt("Ver todos los atajos"), group: txt("Navegación") },
    { keys: "esc", label: txt("Cerrar capas y volver a la app"), group: txt("Navegación") },
    { keys: "doble clic", label: txt("Fijar o desfijar un acceso"), group: txt("Accesos") },
    { keys: "alt + ↑↓", label: txt("Mover un acceso fijado"), group: txt("Accesos") },
  ];

  if(!session.isCurrent())return null;
  return (
    <div
      className={"ob-root meta-dock-root" + (collapsed ? " is-collapsed" : "")}
      role="dialog"
      aria-modal="true"
      aria-label={demo?txt("Observabilidad y Ciberseguridad · meta-app de laboratorio"):txt("Observabilidad y Ciberseguridad · piloto")}
    >
      <MetaDock entries={SECTIONS} activeView={section.id} onSelectView={go} namespace="agntia_obs" />
      <OrderGhost drag={orderDrag} />
      <OrderAnnounce text={orderAnnounce} />
      <SplitDropHint active={orderOutside} />
      <button
        type="button"
        className={"ob-scrim" + (drawer ? " is-on" : "")}
        aria-label={txt("Cerrar menú")}
        onClick={() => setDrawer(false)}
      />

      <aside className={"ob-rail" + (drawer ? " is-open" : "")}>
        <div className="ob-brand">
          <div className="ob-brand-mark" aria-hidden="true">
            <span />
          </div>
          <div className="ob-brand-text">
            <small>AgntiaPro</small>
            <strong>{txt("Observabilidad")}</strong>
            <em>{txt("y Ciberseguridad")}</em>
          </div>
          <button type="button" className="ob-rail-close" aria-label={txt("Cerrar menú")} onClick={() => setDrawer(false)}>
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
                title: txt("Nueva investigación"),
                preview: txt("Solo interfaz: aquí se abrirá una traza concreta."),
              },
              ...list,
            ])
          }
        />}

        <nav className="ob-nav" aria-label={txt("Workspaces de observabilidad")}>
          {pins.length > 0 && (
            <div className="ob-nav-group">
              <small>
                <Pin size={10} aria-hidden="true" />{" "}{txt("Fijados")}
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
              <span>{txt("Workspaces")}</span>
              <b>{demo ? SECTIONS.length : WORKSPACE_TOTALS.ready} / {demo ? SECTIONS.length : WORKSPACE_TOTALS.total}</b>
            </div>
            <span className="ob-track">
              <i style={{ width: demo ? "100%" : `${Math.round((WORKSPACE_TOTALS.ready / WORKSPACE_TOTALS.total) * 100)}%` }} />
            </span>
            <small>{demo?txt("Estructura lista · contenido lorem ipsum"):txt("{ready} listos · {partial} parciales · {nosource} sin fuente", { ready: WORKSPACE_TOTALS.ready, partial: WORKSPACE_TOTALS.partial, nosource: WORKSPACE_TOTALS.noSource })}</small>
          </div>
          <button type="button" className="ob-back" onClick={onClose}>
            <ArrowLeft size={15} />
            <span>{txt("Volver a la app")}</span>
          </button>
          <div className="ob-user">
            <span className="ob-avatar">{txt("OW")}</span>
            <div>
              <b>{demo?txt("Agntia Demo"):txt("Sesión actual")}</b>
              <small>{demo?txt("Propietario · demo"):txt("Acceso según servidor")}</small>
            </div>
            <PanelLeft size={15} />
          </div>
        </div>
      </aside>

      <div className="ob-stage">
        <header className="ob-top">
          <div className="ob-top-left">
            <button type="button" className="ob-icon-btn ob-only-mobile" aria-label={txt("Abrir menú")} onClick={() => setDrawer(true)}>
              <Menu size={17} />
            </button>
            <button
              type="button"
              className="ob-icon-btn ob-only-desktop"
              aria-label={collapsed ? txt("Expandir menú") : txt("Plegar menú")}
              onClick={() => setCollapsed((value) => !value)}
            >
              <PanelLeft size={17} />
            </button>
            <nav className="ob-crumb" aria-label={txt("Ruta")}>
              <button type="button" className="ob-crumb-root" onClick={() => go("informe")}>
                {txt("Observabilidad")}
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
              aria-label={txt("Buscar en observabilidad")}
              aria-haspopup="dialog"
              onClick={openPalette}
            >
              <Search size={16} />
            </button>
            <span className="ob-demo">
              <span /> {demo?txt("Lorem ipsum"):txt("Piloto de diagnóstico")}
            </span>
            <button
              type="button"
              className="ob-top-search"
              onClick={openPalette}
              aria-haspopup="dialog"
              aria-keyshortcuts="Meta+K Control+K"
              title={txt("Buscar workspaces y acciones (⌘K)")}
            >
              <Search size={14} />
              <span>{txt("Buscar en los")}{" "}{SECTIONS.length}{" "}{txt("workspaces…")}</span>
              <kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              className="ob-btn ob-btn--ghost ob-only-desktop"
              disabled={!demo}
              onClick={() => setNotice(txt("El dump real llegará cuando el runtime exponga la traza."))}
            >
              {txt("Exportar traza")}
            </button>
            <button
              type="button"
              className="ob-btn ob-btn--solid"
              onClick={() => togglePin(section.id)}
              aria-pressed={isPinned(section.id)}
            >
              <Pin size={14} /> {isPinned(section.id) ? txt("Fijado") : txt("Fijar")}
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
            {demo?<><b>{txt("Contenido de relleno.")}</b>{" "}{txt("Este workspace existe para validar navegación, densidad y comportamiento. Ningún texto ni cifra de esta pantalla describe el sistema real.")}</>:<><b>{txt("Diagnóstico parcial.")}</b>{" "}{txt("Sin autoridad operativa. No se muestran logs globales ni se ejecutan recuperaciones.")}</>}
          </footer>
        </div>
      </div>

      {notice && (
        <div className="ob-toast" role="status">
          <span>{notice}</span>
          <button type="button" aria-label={txt("Cerrar aviso")} onClick={() => setNotice(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <SmartCommandPalette
        open={nav.paletteOpen}
        tone="code"
        title={txt("Observabilidad y Ciberseguridad")}
        subtitle={`${SECTIONS.length} workspaces`}
        placeholder={txt("Buscar workspace o acción…")}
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
        title={txt("Atajos · Observabilidad")}
        shortcuts={shortcuts}
        onClose={nav.closeShortcuts}
      />
    </div>
  );
}
