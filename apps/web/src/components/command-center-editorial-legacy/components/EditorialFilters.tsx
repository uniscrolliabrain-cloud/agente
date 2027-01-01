// Perspectivas del día. Mismos cinco filtros que la vista original, con el
// mismo estado y las mismas etiquetas: solo cambia la lectura visual.
import { txt } from "../../../i18n";
import type { CommandFilter } from "../../../components/command-center/labels";

const FILTERS: { id: CommandFilter; label: string }[] = [
  { id: "todo", label: txt("Todo") },
  { id: "aprobaciones", label: txt("Solo aprobaciones") },
  { id: "en-marcha", label: txt("En marcha") },
  { id: "agentes", label: txt("Agentes") },
  { id: "equipo", label: txt("Equipo") },
];

export function EditorialFilters({
  filter,
  onFilter,
}: {
  filter: CommandFilter;
  onFilter: (filter: CommandFilter) => void;
}) {
  return (
    <div className="cce-legacy-filters-wrap">
      <div className="cce-legacy-filters" role="group" aria-label={txt("Filtrar el centro de mando")}>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="cce-legacy-filter"
            aria-pressed={filter === item.id}
            onClick={() => onFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
