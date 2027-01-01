// VIEW_RENDERER_V3 - los 7 kinds tienen componente.
import { txt } from "../i18n";
import { parseRuntimeViewSpec, type RuntimeViewSpec } from "@agente/domain/views";
import DashboardTemplate from "../templates/dashboard/DashboardTemplate";
import QueueTemplate from "../templates/queue/QueueTemplate";
import InboxTemplate from "../templates/inbox/InboxTemplate";
import BoardTemplate from "../templates/board/BoardTemplate";
import TableTemplate from "../templates/table/TableTemplate";
import DetailTemplate from "../templates/detail/DetailTemplate";
import FormTemplate from "../templates/form/FormTemplate";

interface Props {
  spec: unknown;
  onAction?: (itemId: string, actionId: string) => void;
  /** Sin título: lo pone quien la contiene. */
  bare?: boolean;
  /** Solo las primeras de cada lista. */
  limit?: number;
}

function assertNever(x: never): never {
  throw new Error(`kind sin renderer: ${JSON.stringify(x)}`);
}

export default function ViewRenderer({ spec: raw, onAction, bare, limit }: Props) {
  const spec = parseRuntimeViewSpec(raw);
  if (!spec) {
    return (
      <div className="card" role="alert">
        {txt("No he podido mostrar esta vista.")}
      </div>
    );
  }
  return <Render spec={spec} onAction={onAction} bare={bare} limit={limit} />;
}

function Render({ spec, onAction, ...view }: Omit<Props, "spec"> & { spec: RuntimeViewSpec }) {
  switch (spec.kind) {
    case "dashboard":
      return <DashboardTemplate spec={spec} {...view} />;
    case "queue":
      return <QueueTemplate spec={spec} {...view} onAction={onAction} />;
    case "inbox":
      return <InboxTemplate spec={spec} {...view} onAction={onAction} />;
    case "board":
      return <BoardTemplate spec={spec} {...view} />;
    case "table":
      return <TableTemplate spec={spec} {...view} />;
    case "detail":
      return <DetailTemplate spec={spec} {...view} />;
    case "form":
      return <FormTemplate spec={spec} />;
    default:
      return assertNever(spec);
  }
}
