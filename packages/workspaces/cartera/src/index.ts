// cartera - las oportunidades y los proyectos de la empresa como vistas del motor común.
// Lee por el puerto compartido del dispatcher; no escribe y no conoce ninguna pantalla.
import type { QueryResult, WorkspaceModule, WorkspaceQueryHandler } from "../../src/contracts/index.ts";
import { readTenantRows } from "../../src/runtime/tenant-rows.ts";

type Row = Record<string, unknown> & { id: string };
const plain = (s: unknown) => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const PROJECT_STATE: Record<string, string> = { active: "En marcha", paused: "En pausa", completed: "Terminado", done: "Terminado", draft: "Por empezar", archived: "Archivado" };

function query(queryId: string, kind: string, toRow: (raw: Row) => Row | null): WorkspaceQueryHandler {
  return {
    queryId, version: 1,
    async handle({ db }, context, envelope): Promise<QueryResult<unknown>> {
      const { filter, entityId } = envelope.parameters;
      const q = plain(filter).trim();
      const rows = (await readTenantRows<Row>(db, context.tenantId, kind, envelope.limit, context.owner))
        .map(toRow).filter((r): r is Row => r !== null)
        .filter((r) => (entityId === undefined || r.id === entityId) && (!q || plain(`${r.title} ${r.subtitle}`).includes(q)));
      return rows.length ? { status: "ok", items: rows } : { status: "empty", items: [] };
    },
  };
}

export const workspace: WorkspaceModule = {
  manifest: {
    id: "cartera", slug: "cartera", order: 38, family: "trabajo", reference: "Cartera", title: "Cartera",
    status: "implemented", version: 1, entrypoint: "./src/index.ts",
    capabilities: [], dependencies: ["domain-core"], events: { publishes: [], consumes: [] },
  },
  capabilities: [],
  views: [
    { id: "oportunidades", intent: "negocios guardados para contactar", kind: "queue", title: "Oportunidades", query: "cartera.oportunidades", actions: ["preparar-contacto"] },
    { id: "proyectos", intent: "proyectos de la empresa", kind: "queue", title: "Proyectos", query: "cartera.proyectos", actions: ["hablar-proyecto"] },
  ],
  publishes: [], consumes: [], commands: {},
  queries: {
    "cartera.oportunidades": query("cartera.oportunidades", "leads", (l) => ({
      id: l.id, title: l.name, status: "pending", phone: l.phone, website: l.website, mapsUrl: l.mapsUrl,
      subtitle: [l.address, typeof l.rating === "number" ? `${l.rating.toLocaleString("es-ES")} de 5` : ""].filter(Boolean).join(" · "),
    })),
    "cartera.proyectos": query("cartera.proyectos", "projects", (p) => p.status === "archived" ? null : ({
      id: p.id, title: p.name, status: p.status,
      subtitle: [PROJECT_STATE[String(p.status)], typeof p.progressPct === "number" ? `${p.progressPct} %` : ""].filter(Boolean).join(" · "),
    })),
  },
};
