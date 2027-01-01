// COMMAND_CENTER_SAMPLE_V1 - contenido de ejemplo del centro de mando.
//
// Es el mockup que paso el owner, traducido a componentes y tokens del producto.
// Todos los numeros son inventados: solo se pinta cuando el tenant no tiene
// actividad todavia (o en el tenant demo) y siempre bajo el aviso "Datos de
// ejemplo". Las tarjetas no disparan acciones de backend que no existan.
import { useState, type ReactNode } from "react";
import { txt } from "../../i18n";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  Inbox,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

type SampleFilter = "todo" | "urgentes" | "aprobaciones" | "agentes";
type SampleTone = "warn" | "danger" | "ok" | "";

interface SampleItem {
  id: string;
  tag: string;
  tone: SampleTone;
  title: string;
  body: string;
  meta: string;
  sections: SampleFilter[];
}

interface SampleBlock {
  id: string;
  icon: ReactNode;
  title: string;
  desc: string;
  num: string;
  detail: string;
}

const BRIEFING =
  txt(  "Buenos días. Durante la noche se han atendido 12 conversaciones, se han preparado 3 propuestas y hay 2 decisiones que necesitan tu autorización. Tenemos una factura vencida y una oportunidad comercial importante. Te he organizado las prioridades.");

const ATTENTION: SampleItem[] = [
  {
    id: "cliente",
    tag: txt("Prioridad alta · Aprobación"),
    tone: "warn",
    title: txt("Un cliente espera respuesta"),
    body: txt("Consultoría Norte solicita confirmar una propuesta comercial. LAIA ha preparado un borrador con los cambios comentados."),
    meta: txt("Propuesta · 5.400 € · hace 8 min"),
    sections: ["urgentes", "aprobaciones"],
  },
  {
    id: "agenda",
    tag: txt("Agenda"),
    tone: "warn",
    title: txt("Conflicto de agenda"),
    body: txt("Dos reuniones se solapan mañana a las 11:00. Hay una propuesta de cambio de horario lista para revisar."),
    meta: txt("Mañana · 11:00 → 12:30"),
    sections: ["urgentes"],
  },
  {
    id: "factura",
    tag: txt("Factura vencida"),
    tone: "danger",
    title: txt("Factura vencida"),
    body: txt("Laura Méndez · 4.800 € · vencida hace 2 días."),
    meta: txt("Cobros"),
    sections: ["urgentes", "aprobaciones"],
  },
];

const LOST: SampleItem[] = [
  {
    id: "teams",
    tag: txt("Proyecto comercial"),
    tone: "ok",
    title: txt("Actualización del proyecto comercial"),
    body: txt("Una decisión relevante en una conversación de Microsoft Teams. Revisa el contexto y los próximos pasos."),
    meta: txt("Hace 3 h"),
    sections: ["todo"],
  },
  {
    id: "propuestas",
    tag: txt("LAIA"),
    tone: "ok",
    title: txt("Propuesta preparada"),
    body: txt("LAIA preparó 3 propuestas durante la noche. 2 están listas para enviar."),
    meta: txt("Hace 1 h"),
    sections: ["todo"],
  },
];

const LATER: SampleItem[] = [
  {
    id: "informe",
    tag: txt("Informativo"),
    tone: "",
    title: txt("Informe mensual disponible"),
    body: txt("El resumen de actividad del mes ya está generado."),
    meta: txt("Google Workspace"),
    sections: ["todo"],
  },
  {
    id: "plantilla",
    tag: txt("Informativo"),
    tone: "",
    title: txt("Plantilla actualizada"),
    body: txt("Nueva plantilla disponible para propuestas comerciales."),
    meta: txt("Hace 2 h"),
    sections: ["todo"],
  },
  {
    id: "recordatorio",
    tag: txt("Informativo"),
    tone: "",
    title: txt("Recordatorio suave"),
    body: txt("Revisa tus preferencias de notificaciones cuando puedas."),
    meta: txt("Hace 5 h"),
    sections: ["todo"],
  },
];

const BLOCKS: SampleBlock[] = [
  {
    id: "empresa",
    icon: <Building2 size={16} />,
    title: txt("Empresa"),
    desc: txt("Ingresos, cobros, facturas y gastos"),
    num: txt("48.200 € ingresos"),
    detail:
      txt("Ingresos este mes 48.250 € · Gastos 31.480 € · Beneficio 16.770 € · 1 factura vencida por 4.800 €."),
  },
  {
    id: "clientes",
    icon: <Users size={16} />,
    title: txt("Clientes"),
    desc: txt("Leads, oportunidades y seguimientos"),
    num: txt("14 oportunidades"),
    detail:
      txt("Consultoría Norte esperando respuesta · Laura Méndez, reunión mañana · 1 lead nuevo de ayer."),
  },
  {
    id: "agentes",
    icon: <Bot size={16} />,
    title: txt("Agentes"),
    desc: txt("Trabajos completados, activos y bloqueados"),
    num: txt("4 agentes activos"),
    detail:
      txt("LAIA atendió 12 conversaciones · Antonio dejó el informe de caja listo · Ana preparó 2 fichajes · Manolo renderizó 1 clip."),
  },
  {
    id: "aprobaciones",
    icon: <CheckCircle2 size={16} />,
    title: txt("Aprobaciones"),
    desc: txt("Decisiones pendientes del propietario"),
    num: txt("3 pendientes"),
    detail: txt("Propuesta comercial, cambio de horario y gasto de material. Todas esperan tu decisión."),
  },
  {
    id: "comunicaciones",
    icon: <MessageSquare size={16} />,
    title: txt("Comunicaciones"),
    desc: txt("WhatsApp, correo, llamadas y reuniones"),
    num: txt("27 mensajes gestionados"),
    detail: txt("12 conversaciones atendidas · 12 correos recibidos · 3 pendientes · 4 reuniones hoy."),
  },
  {
    id: "salud",
    icon: <ShieldCheck size={16} />,
    title: txt("Salud operativa"),
    desc: txt("Incidencias, riesgos y alertas"),
    num: txt("1 alerta activa"),
    detail: txt("1 factura vencida. Sin incidencias de ciberseguridad. Todo lo demás operativo."),
  },
];

const OS_TIMELINE = [
  { who: "L", name: "LAIA", text: txt("Atendió 12 conversaciones y clasificó 9 correos.") },
  { who: "A", name: "Antonio", text: txt("Preparó el informe de caja con cobros y gastos.") },
  { who: "A", name: "Ana", text: txt("Dejó 2 fichajes listos para tu revisión.") },
  { who: "M", name: "Manolo", text: txt("Renderizó 1 clip de 32 segundos.") },
];

const APPROVALS = [
  {
    id: "ap1",
    title: txt("Propuesta comercial · Consultoría Norte"),
    detail: txt("Importe propuesto 5.400 € · LAIA preparó el borrador · Hace 38 min"),
  },
  {
    id: "ap2",
    title: txt("Cambio de horario · Reunión comercial"),
    detail: txt("Mover la reunión de las 11:00 a las 12:30 para evitar el solape · Hace 1 h"),
  },
  {
    id: "ap3",
    title: txt("Gasto · Material para proyecto"),
    detail: txt("320 € · Proveedor habitual · Justificante adjunto · Hace 2 h"),
  },
];

const FILTERS: { id: SampleFilter; label: string }[] = [
  { id: "todo", label: txt("Todo") },
  { id: "urgentes", label: txt("Solo urgentes") },
  { id: "aprobaciones", label: txt("Solo aprobaciones") },
  { id: "agentes", label: txt("Solo agentes") },
];

function visible(items: SampleItem[], filter: SampleFilter): boolean {
  return filter === "todo" || items.some((item) => item.sections.includes(filter));
}

function SampleCard({ item }: { item: SampleItem }) {
  return (
    <article className="cc-card">
      <span className={`cc-tag ${item.tone}`.trim()}>{item.tag}</span>
      <h3>{item.title}</h3>
      <p>{item.body}</p>
      <span className="cc-timeline-meta">{item.meta}</span>
    </article>
  );
}

export default function SampleDashboardLegacy({ onOpenChat }: { onOpenChat?: () => void }) {
  const [filter, setFilter] = useState<SampleFilter>("todo");
  const [block, setBlock] = useState<string | null>(null);
  const currentBlock = BLOCKS.find((item) => item.id === block) ?? null;
  const seeWork = () =>
    document.getElementById("cc-timeline")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const showAttention = visible(ATTENTION, filter);
  const showLost = filter === "todo";
  const showLater = filter === "todo";
  const showBlocks = filter === "todo" || filter === "agentes";
  const showOs = filter === "todo" || filter === "agentes";
  const showApprovals = filter === "todo" || filter === "aprobaciones";

  return (
    <>
      <section className="cc-briefing" aria-label={txt("Briefing de LAIA (ejemplo)")}>
        <div className="cc-briefing-head">
          <Sparkles size={14} />
          {txt("Briefing de LAIA")}</div>
        <p className="cc-briefing-text">{BRIEFING}</p>
        <div className="cc-briefing-actions">
          {onOpenChat && (
            <button type="button" className="cc-btn primary" onClick={onOpenChat}>
              <MessageSquare size={14} /> {" "}{txt("Preguntar a LAIA")}</button>
          )}
          <button type="button" className="cc-btn" onClick={seeWork}>
            {txt("Ver qué hizo")}</button>
        </div>
      </section>

      <section className="cc-kpis" aria-label={txt("Resumen de ejemplo")}>
        <button
          type="button"
          className={`cc-kpi ${filter === "urgentes" ? "active" : ""}`}
          onClick={() => setFilter(filter === "urgentes" ? "todo" : "urgentes")}
        >
          <span className="cc-kpi-label">{txt("Prioridades")}</span>
          <span className="cc-kpi-value">3</span>
          <span className="cc-kpi-meta">{txt("Requieren tu decisión")}</span>
        </button>
        <button
          type="button"
          className={`cc-kpi ${filter === "aprobaciones" ? "active" : ""}`}
          onClick={() => setFilter(filter === "aprobaciones" ? "todo" : "aprobaciones")}
        >
          <span className="cc-kpi-label">{txt("Borradores")}</span>
          <span className="cc-kpi-value">2</span>
          <span className="cc-kpi-meta">{txt("Listos para revisar")}</span>
        </button>
        <button
          type="button"
          className="cc-kpi"
          onClick={() => setFilter("todo")}
        >
          <span className="cc-kpi-label">{txt("Reuniones")}</span>
          <span className="cc-kpi-value">4</span>
          <span className="cc-kpi-meta">{txt("Hoy en tu agenda")}</span>
        </button>
        <button
          type="button"
          className={`cc-kpi ${filter === "agentes" ? "active" : ""}`}
          onClick={() => setFilter(filter === "agentes" ? "todo" : "agentes")}
        >
          <span className="cc-kpi-label">{txt("Conversaciones")}</span>
          <span className="cc-kpi-value">12</span>
          <span className="cc-kpi-meta">{txt("Atendidas por LAIA")}</span>
        </button>
      </section>

      <div className="cc-filters" role="group" aria-label={txt("Filtrar el ejemplo")}>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`v2-pill ${filter === item.id ? "active" : ""}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {showAttention && (
        <section className="cc-section">
          <div className="cc-section-head">
            <h2 className="cc-section-title">
              <AlertTriangle size={16} /> {" "}{txt("Requiere tu atención")}</h2>
            <span className="cc-section-sub">{txt("Prioridad alta · LAIA ya dejó el trabajo preparado")}</span>
          </div>
          <div className="cc-grid">
            {ATTENTION.filter((item) => filter === "todo" || item.sections.includes(filter)).map(
              (item) => (
                <SampleCard key={item.id} item={item} />
              ),
            )}
          </div>
        </section>
      )}

      {showLost && (
        <section className="cc-section">
          <div className="cc-section-head">
            <h2 className="cc-section-title">
              <Clock size={16} /> {" "}{txt("Lo que te has perdido")}</h2>
            <span className="cc-section-sub">{txt("Qué ocurrió mientras no estabas")}</span>
          </div>
          <div className="cc-grid">
            {LOST.map((item) => (
              <SampleCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {showLater && (
        <section className="cc-section">
          <div className="cc-section-head">
            <h2 className="cc-section-title">{txt("Puedes dejarlo para después")}</h2>
            <span className="cc-section-sub">{txt("Actualizaciones informativas sin acciones urgentes")}</span>
          </div>
          <div className="cc-grid">
            {LATER.map((item) => (
              <SampleCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {showBlocks && (
        <section className="cc-section">
          <div className="cc-section-head">
            <h2 className="cc-section-title">{txt("Estado operativo de la empresa")}</h2>
            <span className="cc-section-sub">
              {txt("Toda la empresa, no solo correo y calendario")}</span>
          </div>
          <div className="cc-blocks">
            {BLOCKS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`cc-block ${block === item.id ? "selected" : ""}`}
                aria-expanded={block === item.id}
                onClick={() => setBlock(block === item.id ? null : item.id)}
              >
                <span className="cc-block-icon">{item.icon}</span>
                <span className="cc-block-title">{item.title}</span>
                <span className="cc-block-desc">{item.desc}</span>
                <span className="cc-block-num">{item.num}</span>
              </button>
            ))}
          </div>
          {currentBlock && (
            <div className="cc-block-detail">
              <strong style={{ fontSize: 13 }}>
                {currentBlock.title} · {currentBlock.num}
              </strong>
              <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.55, color: "var(--v2-text-2)" }}>
                {currentBlock.detail}
              </p>
            </div>
          )}
        </section>
      )}

      {showOs && (
        <section className="cc-section" id="cc-timeline">
          <div className="cc-section-head">
            <h2 className="cc-section-title">
              <CheckCircle2 size={16} /> {" "}{txt("Qué hizo tu OS agéntico")}</h2>
            <span className="cc-section-sub">{txt("Trazabilidad: quién hizo qué y con qué prueba")}</span>
          </div>
          <div className="cc-timeline">
            {OS_TIMELINE.map((item) => (
              <div key={item.name + item.text} className="cc-timeline-row">
                <span className="cc-timeline-avatar">{item.who}</span>
                <span className="cc-timeline-body">
                  <span className="cc-timeline-title">
                    <b>{item.name}</b> · {item.text}
                  </span>
                </span>
                <span className="cc-tag ok">{txt("Completado")}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {showApprovals && (
        <section className="cc-section">
          <div className="cc-section-head">
            <h2 className="cc-section-title">
              <Inbox size={16} /> {" "}{txt("Aprobaciones")}</h2>
            <span className="cc-section-sub">
              {APPROVALS.length} {" "}{txt("pendientes · vista de ejemplo")}</span>
          </div>
          <div className="cc-timeline">
            {APPROVALS.map((item) => (
              <div key={item.id} className="cc-timeline-row">
                <span className="cc-timeline-avatar">
                  <Mail size={14} />
                </span>
                <span className="cc-timeline-body">
                  <span className="cc-timeline-title">{item.title}</span>
                  <span className="cc-timeline-meta">{item.detail}</span>
                </span>
                <span className="cc-tag warn">{txt("Pendiente")}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="cc-section-sub" style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 6 }}>
        <ArrowUpRight size={13} /> {" "}{txt("Los importes, clientes y conversaciones de esta vista son inventados.")}</p>
    </>
  );
}
