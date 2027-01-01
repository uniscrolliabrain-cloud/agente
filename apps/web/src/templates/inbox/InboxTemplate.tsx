import { txt } from "../../i18n";
import type { RuntimeViewSpec } from "@agente/domain/views";
import { Empty, Frame, type TemplateProps } from "../Frame";

type InboxSpec = Extract<RuntimeViewSpec, { kind: "inbox" }>;

export default function InboxTemplate({ spec, bare, limit, onAction }: TemplateProps<InboxSpec> & { onAction?: (itemId: string, actionId: string) => void }) {
  return (
    <Frame spec={spec} bare={bare}>
      {spec.items.length === 0 ? <Empty>{txt("No hay nada pendiente.")}</Empty> : (
        <ul className="vw-list">{spec.items.slice(0, limit).map((i) => (
          <li className="vw-item vw-row" key={i.id}>
            <div><strong>{i.title}</strong>{i.subtitle && <span>{i.subtitle}</span>}</div>
            {i.priority === "high" && <em className="vw-chip" data-status="error">{txt("Urgente")}</em>}
            {onAction && i.actions.length > 0 && <div className="vw-actions">{i.actions.map((a) =>
              <button key={a.id} type="button" data-kind={a.kind} onClick={() => onAction(i.id, a.id)}>{a.label}</button>)}</div>}
          </li>))}</ul>
      )}
    </Frame>
  );
}
