import { txt } from "../../i18n";
import type { RuntimeViewSpec } from "@agente/domain/views";
import { cellText } from "../format";
import { Empty, Frame, type TemplateProps } from "../Frame";

type DetailSpec = Extract<RuntimeViewSpec, { kind: "detail" }>;
/** Solo se avisa cuando el dato no es firme. */
const ORIGIN: Record<string, string> = { sugerido: txt("Sugerido"), missing: txt("Falta") };

export default function DetailTemplate({ spec, bare, limit }: TemplateProps<DetailSpec>) {
  const known = spec.properties.filter((p) => p.value !== null && p.value !== ""), empty = spec.properties.filter((p) => !known.includes(p));
  return (
    <Frame spec={spec} bare={bare}>
      {spec.properties.length === 0 ? <Empty>{txt("No hay datos para mostrar.")}</Empty> : (
        <dl className="vw-props">{known.slice(0, limit).map((p) => (
          <div key={p.key} data-long={String(p.value).length > 60 || undefined}>
            <dt>{p.label}</dt><dd>{cellText(p.value)}{ORIGIN[p.provenance] && <span className="vw-chip">{ORIGIN[p.provenance]}</span>}</dd>
          </div>))}</dl>
      )}
      {!limit && empty.length > 0 && <p className="vw-more">{txt("Sin rellenar:")}{" "}{empty.map((p) => p.label.toLowerCase()).join(", ")}.</p>}
      {!limit && spec.relations.length > 0 && (
        <div className="vw-related"><h4>{txt("Relacionado")}</h4>
          <ul>{spec.relations.map((r) => <li className="vw-item" key={r.id}><strong>{r.targetName}</strong><span>{r.type}</span></li>)}</ul></div>
      )}
    </Frame>
  );
}
