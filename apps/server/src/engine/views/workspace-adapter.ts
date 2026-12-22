// WORKSPACE_VIEW_ADAPTER_V1 - traduce una declaracion de workspace y el
// resultado real de su query a ViewEnvelope. No inventa filas: si la query
// devuelve vacio, la vista queda vacia y la UI lo dice.
import type { QueryResult, WorkspaceViewDeclaration } from "@agente/workspaces";
import {
  parseRuntimeViewSpec,
  type RuntimeViewSpec,
} from "../../../../../packages/domain/src/views.ts";
import { parseViewEnvelope, type ViewEnvelope } from "../../../../../packages/domain/src/view-envelope.ts";

import { VIEW_LINK, viewAction } from "../../../../../packages/domain/src/view-actions.ts";

type Row = Record<string, unknown>;

function asRow(value: unknown): Row {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Row)
    : { value };
}

function humanize(key: string): string {
  const text = key.replace(/[_-]+/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : key;
}

function primitive(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function columnType(key: string, values: unknown[]): "text" | "number" | "date" | "chip" | "action" {
  if (/status|state|stage|priority/i.test(key)) return "chip";
  if (values.some((value) => typeof value === "number")) return "number";
  if (values.some((value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value))) {
    return "date";
  }
  return "text";
}

function tableColumns(rows: Row[]) {
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))].slice(0, 20);
  return keys.map((key) => ({
    key,
    label: humanize(key),
    type: columnType(key, rows.map((row) => row[key])),
    align: "left" as const,
  }));
}

function queueStatus(value: unknown): "pending" | "running" | "done" | "error" {
  const status = String(value ?? "").toLowerCase();
  if (/error|fail|reject|blocked/.test(status)) return "error";
  if (["done", "complete", "completed", "closed", "success", "succeeded", "sent", "paid"].includes(status)) return "done";
  if (/run|active|working|progress|open/.test(status)) return "running";
  return "pending";
}

function inboxPriority(value: unknown): "low" | "medium" | "high" {
  const priority = String(value ?? "").toLowerCase();
  if (/high|urgent|critical/.test(priority)) return "high";
  if (/low|minor/.test(priority)) return "low";
  return "medium";
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sin-estado";
}

function fieldType(key: string, value: unknown): "text" | "number" | "date" | "select" | "textarea" | "checkbox" {
  if (typeof value === "boolean") return "checkbox";
  if (typeof value === "number") return "number";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return "date";
  if (typeof value === "string" && value.length > 120) return "textarea";
  if (/status|state|stage|kind|type/i.test(key)) return "select";
  return "text";
}

/** Solo acciones de navegación conocidas; lo demás que declare un módulo no llega a la pantalla. */
const navigation = (declaration: WorkspaceViewDeclaration) => declaration.kind === "queue"
  ? declaration.actions.flatMap((id) => { const a = viewAction(id); return a ? [{ id, label: a.label, kind: "default" as const }] : []; }).slice(0, 3) : [];
function rowLinks(row: Row) {
  const phone = typeof row.phone === "string" ? `tel:${row.phone.replace(/[^+\d]/g, "")}` : "";
  const links = [["Llamar", phone], ["Web", row.website], ["Mapa", row.mapsUrl]]
    .flatMap(([label, href]) => typeof href === "string" && href.length <= 2000 && VIEW_LINK.test(href) ? [{ label: label as string, href }] : []);
  return links.length ? { links } : {};
}

function buildSpec(
  declaration: WorkspaceViewDeclaration,
  rows: Row[],
  result: QueryResult<unknown>,
): RuntimeViewSpec {
  switch (declaration.kind) {
    case "dashboard": {
      const total = result.total ?? rows.length;
      return {
        kind: "dashboard",
        title: declaration.title,
        kpis: [
          { label: "Elementos", value: total },
          { label: "Workspace", value: declaration.query },
        ],
      };
    }
    case "queue":
      return {
        kind: "queue",
        title: declaration.title,
        items: rows.slice(0, 50).map((row, index) => ({
          id: String(row.id ?? row.key ?? `item-${index}`),
          title: String(row.title ?? row.name ?? row.subject ?? `Elemento ${index + 1}`),
          ...(row.subtitle || row.description
            ? { subtitle: String(row.subtitle ?? row.description) }
            : {}),
          status: queueStatus(row.status ?? row.state),
          actions: navigation(declaration),
          ...rowLinks(row),
        })),
      };
    case "inbox":
      return {
        kind: "inbox",
        title: declaration.title,
        items: rows.slice(0, 50).map((row, index) => ({
          id: String(row.id ?? row.key ?? `item-${index}`),
          title: String(row.title ?? row.name ?? row.subject ?? `Elemento ${index + 1}`),
          ...(row.subtitle || row.description
            ? { subtitle: String(row.subtitle ?? row.description) }
            : {}),
          priority: inboxPriority(row.priority ?? row.urgency),
          actions: [],
        })),
      };
    case "board": {
      const statuses = [...new Set(rows.map((row) => String(row.status ?? row.state ?? "sin-estado")))].slice(0, 10);
      const columns = statuses.map((status) => ({
        id: slug(status),
        label: humanize(status),
        status,
      }));
      const cards = rows.slice(0, 200).map((row, index) => {
        const status = String(row.status ?? row.state ?? "sin-estado");
        return {
          id: String(row.id ?? row.key ?? `card-${index}`),
          columnId: slug(status),
          title: String(row.title ?? row.name ?? row.subject ?? `Elemento ${index + 1}`),
          ...(row.subtitle || row.description
            ? { subtitle: String(row.subtitle ?? row.description) }
            : {}),
          ...(row.updatedAt ? { updatedAt: String(row.updatedAt) } : {}),
        };
      });
      return { kind: "board", title: declaration.title, columns, cards };
    }
    case "detail": {
      const row = rows[0] ?? {};
      return {
        kind: "detail",
        title: declaration.title,
        properties: Object.entries(row).slice(0, 50).map(([key, value]) => ({
          key,
          label: humanize(key),
          value: primitive(value),
          provenance: "auto",
        })),
        relations: [],
      };
    }
    case "form": {
      const row = rows[0] ?? {};
      return {
        kind: "form",
        title: declaration.title,
        entityType: declaration.query,
        fields: Object.entries(row).slice(0, 50).map(([key, value]) => ({
          key,
          label: humanize(key),
          type: fieldType(key, value),
          required: false,
          ...(Array.isArray(value) && value.every((entry) => typeof entry === "string")
            ? { options: value as string[] }
            : {}),
          ...(typeof value === "object" && value !== null ? {} : { value }),
          provenance: "missing",
        })),
        submitLabel: "Guardar",
      };
    }
    case "table":
    case "timeline":
    case "graph":
    default:
      return {
        kind: "table",
        title: declaration.title,
        columns: tableColumns(rows),
        rows: rows.slice(0, 200),
      };
  }
}

export interface AdaptWorkspaceViewInput {
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly declaration: WorkspaceViewDeclaration;
  readonly result: QueryResult<unknown>;
  readonly entityId?: string;
  readonly filter?: string;
  readonly now?: Date;
}

export function adaptWorkspaceView(input: AdaptWorkspaceViewInput): ViewEnvelope | null {
  if (input.result.status === "forbidden") return null;
  const rows = input.result.status === "empty" ? [] : input.result.items.map(asRow);
  if(rows.some(row=>(row.tenantId!==undefined&&row.tenantId!==input.tenantId)||(row.workspaceId!==undefined&&row.workspaceId!==input.workspaceId)))return null;
  // A requested entity is not evidence that the query actually filtered it.
  // Never publish an empty/list/aggregate envelope as a resolved entity.
  if(input.entityId!==undefined&&(
    !input.entityId.trim()||input.result.status!=="ok"||rows.length!==1||
    rows[0]?.id!==input.entityId||
    (input.result.total!==undefined&&input.result.total!==1)||
    input.result.nextCursor!==undefined
  ))return null;
  const spec = parseRuntimeViewSpec(buildSpec(input.filter ? { ...input.declaration, title: `${input.declaration.title} · ${input.filter}` } : input.declaration, rows, input.result));
  if (!spec) return null;
  const generatedAt = (input.now ?? new Date()).toISOString();
  return parseViewEnvelope({
    id: `${input.workspaceId}:${input.declaration.id}`,
    tenantId: input.tenantId,
    workspaceId: input.workspaceId,
    spec,
    provenance: [
      {
        source: "workspace",
        ref: `${input.workspaceId}/${input.declaration.query}`,
        label: input.declaration.id,
      },
    ],
    // Rendering time cannot certify freshness: only the dispatcher's own read does.
    freshness: input.result.observedAt ? { generatedAt, sourceAsOf: input.result.observedAt, stale: false } : { generatedAt, stale: true },
    permissions: { canView: true, canAct: navigation(input.declaration).map((a) => a.id) },
    source: {
      provider: "workspace",
      workspaceId: input.workspaceId,
      ...(input.entityId && rows.length===1 ? { entityId: input.entityId } : {}),
    },
    generatedAt,
  });
}
