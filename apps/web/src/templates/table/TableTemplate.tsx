import { txt } from "../../i18n";
import type { RuntimeViewSpec } from "@agente/domain/views";
import { cellText } from "../format";
import { Empty, Frame, type TemplateProps } from "../Frame";

type TableSpec = Extract<RuntimeViewSpec, { kind: "table" }>;

/** En estrecho cada fila se lee como una ficha: la primera columna manda y el resto va debajo, con su nombre. */
export default function TableTemplate({ spec, bare, limit }: TemplateProps<TableSpec>) {
  return (
    <Frame spec={spec} bare={bare}>
      {spec.rows.length === 0 ? <Empty>{txt("No hay datos para esta vista.")}</Empty> : (
        <div className="vw-table">
          <table role="table">
            <caption className="sr-only">{spec.title}</caption>
            <thead role="rowgroup"><tr role="row">{spec.columns.map((c) => <th key={c.key} role="columnheader" scope="col" data-align={c.align}>{c.label}</th>)}</tr></thead>
            <tbody role="rowgroup">{spec.rows.slice(0, limit).map((row, index) => (
              <tr key={String(row.id ?? index)} role="row">{spec.columns.map((c, i) => {
                const text = cellText(row[c.key], c.type);
                return <td key={c.key} role="cell" data-align={c.align} data-label={i ? c.label : undefined} data-none={text === "—" || undefined}>{c.type === "chip" && text !== "—" ? <span className="vw-chip">{text}</span> : text}</td>;
              })}</tr>))}</tbody>
          </table>
        </div>
      )}
    </Frame>
  );
}
