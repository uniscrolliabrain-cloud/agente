import { publishCardVersion, type OperationsCard } from "./published-card.ts";
import { renderAuthorizedCard } from "./context/fixed-card-renderer.ts";

/** Un registro real del dia, con empresa e id para poder citarlo. */
export interface BriefingRecord {
  readonly tenantId: string;
  readonly kind: "task" | "action" | "lead" | "connection";
  readonly id: string;
  readonly title: string;
  readonly status: string;
  readonly at: string;
}

/**
 * Explicacion del dia anterior sobre una tarjeta fija aprobada. No resume
 * "lo hablado": cita ids, estados y horas de los registros recibidos y rechaza
 * cualquier registro de otra empresa. Sin registros no inventa una respuesta.
 */
export function buildDailyBriefing(
  records: readonly BriefingRecord[],
  options: { tenantId: string; owner: string; at?: Date; cardId?: string },
) {
  const foreign = records.find((record) => record.tenantId !== options.tenantId);
  if (foreign) throw new Error("Un registro de otra empresa no entra en el briefing");
  const sorted = [...records].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  if (sorted.length === 0) {
    return {
      status: "empty" as const,
      text: "No hay registros de ese dia: no hay nada que explicar.",
      records: [] as const,
    };
  }
  const count = (kind: BriefingRecord["kind"]) => sorted.filter((record) => record.kind === kind).length;
  const latest = sorted[0];
  const references = sorted.slice(0, 20).map((record) => ({ kind: record.kind, id: record.id }));
  const card: OperationsCard = {
    id: options.cardId ?? "daily-operations",
    title: "Explicacion del dia anterior",
    mode: "fixed",
    status: "approved",
    channels: ["panel"],
    requiredFacts: ["tasks", "revisions", "receipts", "incidents", "reference", "status", "at"],
    template:
      "Ayer quedaron {{tasks}} trabajos, {{revisions}} revisiones, {{receipts}} recibos y " +
      "{{incidents}} incidencias. El ultimo registro fue {{reference}} ({{status}}) a las {{at}}.",
    missingFactScript: "Faltan registros verificados para explicar el dia anterior.",
    fallback: "explain_missing",
    references,
  };
  const binding = publishCardVersion(null, card, {
    tenantId: options.tenantId,
    approvedBy: options.owner,
    approvedAt: options.at ?? new Date(),
    version: 1,
    actorTenantId: options.tenantId,
    permissions: ["cards.publish"],
  });
  const rendered = renderAuthorizedCard(
    binding,
    "panel",
    {
      tasks: String(count("task")),
      revisions: String(sorted.filter((record) => record.kind === "action" &&
        (record.status === "awaiting_review" || record.status === "scheduled")).length),
      receipts: String(sorted.filter((record) => record.kind === "action" && record.status === "succeeded").length),
      incidents: String(sorted.filter((record) =>
        record.status === "failed" || record.status === "outcome_unknown" || record.status === "expired").length),
      reference: `${latest.kind}:${latest.id}`,
      status: latest.status,
      at: latest.at,
    },
    {
      tenantId: options.tenantId,
      version: 1,
      authorizedReferences: references.map((reference) => `${reference.kind}:${reference.id}`),
    },
  );
  return {
    ...rendered,
    records: sorted.map((record) => ({ kind: record.kind, id: record.id, at: record.at })),
  };
}
