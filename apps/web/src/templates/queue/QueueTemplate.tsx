// D3_QUEUE_V1 - template queue real.
import { txt } from "../../i18n";
import type { RuntimeViewSpec } from "@agente/domain/views"; // FIX_02_D
import { Empty, Frame, type TemplateProps } from "../Frame";

type QueueSpec = Extract<RuntimeViewSpec, { kind: "queue" }>;
const STATE = { pending: "", running: txt("En curso"), done: txt("Hecho"), error: txt("No salió") } as const;

export default function QueueTemplate({ spec, bare, limit, onAction }: TemplateProps<QueueSpec> & { onAction?: (itemId: string, actionId: string) => void }) {
  return (
    <Frame spec={spec} bare={bare}>
      {spec.items.length === 0 ? <Empty>{txt("No hay nada en esta lista.")}</Empty> : (
        <ul className="vw-list">{spec.items.slice(0, limit).map((i) => (
          <li className="vw-item vw-row" key={i.id} data-status={i.status}>
            <div><strong>{i.title}</strong>{i.subtitle && <span>{i.subtitle}</span>}</div>
            {STATE[i.status] && <em className="vw-chip" data-status={i.status}>{STATE[i.status]}</em>}
            {onAction && i.actions.length > 0 && <div className="vw-actions">{i.actions.map((a) =>
              <button key={a.id} type="button" data-kind={a.kind} onClick={() => onAction(i.id, a.id)}>{a.label}</button>)}</div>}
          </li>))}</ul>
      )}
    </Frame>
  );
}
