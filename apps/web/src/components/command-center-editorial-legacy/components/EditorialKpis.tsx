// Cifras abiertas con separadores. Cada KPI escribe el mismo estado de filtro
// que la vista original: no hay dos verdades sobre qué se está mirando.
import { txt } from "../../../i18n";
import type { CommandFilter } from "../../../components/command-center/labels";

interface Props {
  waiting: number;
  failed: number;
  running: number;
  total: number;
  agentsActive: number;
  agentsTotal: number;
  members: number;
  filter: CommandFilter;
  onFilter: (filter: CommandFilter) => void;
}

export function EditorialKpis({
  waiting,
  failed,
  running,
  total,
  agentsActive,
  agentsTotal,
  members,
  filter,
  onFilter,
}: Props) {
  const priorities = waiting + failed;
  const items: {
    id: CommandFilter;
    label: string;
    value: number;
    meta: string;
  }[] = [
    {
      id: "aprobaciones",
      label: txt("Prioridades"),
      value: priorities,
      meta: txt("{waiting} esperando tu OK · {failed} con error", { waiting, failed }),
    },
    { id: "en-marcha", label: txt("En marcha"), value: running, meta: txt("{total} tareas en la empresa", { total }) },
    { id: "agentes", label: txt("Agentes"), value: agentsActive, meta: txt("{agentstotal} en la empresa", { agentstotal: agentsTotal }) },
    { id: "equipo", label: txt("Equipo"), value: members, meta: txt("personas con acceso") },
  ];

  return (
    <section className="cce-legacy-kpis" aria-label={txt("Resumen de la empresa")}>
      {items.map((item) => {
        const active = filter === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className="cce-legacy-kpi"
            aria-pressed={active}
            onClick={() => onFilter(active ? "todo" : item.id)}
          >
            <span className="cce-legacy-kpi-label">{item.label}</span>
            <span className="cce-legacy-kpi-value">{item.value}</span>
            <span className="cce-legacy-kpi-meta">{item.meta}</span>
          </button>
        );
      })}
    </section>
  );
}
