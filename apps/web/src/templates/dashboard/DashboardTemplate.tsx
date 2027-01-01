// D3_DASHBOARD_V2 - template dashboard real.
import { txt } from "../../i18n";
import type { RuntimeViewSpec } from "@agente/domain/views"; // FIX_02_D
import { cellText } from "../format";
import { Empty, Frame, type TemplateProps } from "../Frame";

export default function DashboardTemplate({ spec, bare }: TemplateProps<Extract<RuntimeViewSpec, { kind: "dashboard" }>>) {
  return (
    <Frame spec={spec} bare={bare}>
      {spec.kpis.length === 0 ? <Empty>{txt("No hay cifras para mostrar.")}</Empty> : (
        <ul className="vw-figures">{spec.kpis.map((k, i) => (
          <li className="vw-item" key={`${k.label}-${i}`}><b>{cellText(k.value, "number")}</b><strong>{k.label}</strong>{k.delta && <span>{k.delta}</span>}</li>))}</ul>
      )}
    </Frame>
  );
}
