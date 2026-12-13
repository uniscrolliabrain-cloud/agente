// OBSERVATION_CARDS_V1 - un informe generado entra en Cognition V2 como tarjeta
// privada de quien lo pidio. Asi forma parte del grafo (enlazado a su documento)
// y del contexto que Fast puede contar. No es un hecho verificado: es un informe.
import { cognitiveRecordSchema } from "../../../../../packages/domain/src/cognition-v2.ts";
import type { SystemEvent } from "../events/types.ts";
import { digest } from "../cognition/v2/storage.ts";
import type { ReportRun } from "./runs.ts";

export interface ReportCardRuntime {
  identity(tenantId: string, actorId: string, owner: string, purpose: "chat"): Promise<{ policyRevision: string }>;
  sink: { write(event: SystemEvent): Promise<unknown> };
}

export async function proposeReportCard(runtime: ReportCardRuntime, run: ReportRun, actorId: string): Promise<string> {
  const identity = await runtime.identity(run.tenantId, actorId, actorId, "chat");
  const record = cognitiveRecordSchema.parse({
    schemaVersion: "2.0", id: `report-${run.id}`, tenantId: run.tenantId, revision: 1, kind: "card",
    title: run.title.slice(0, 160), body: run.markdown.slice(0, 16000), epistemic: "reported_fact",
    evidence: [{ tenantId: run.tenantId, kind: "document", id: run.id, revision: 1 }],
    sourceEventId: run.id, sourceRevision: 1,
    visibility: { tenantId: run.tenantId, ownerActorId: actorId, scope: "private", allowedActorIds: [], policyRevision: identity.policyRevision },
    signals: { relevance: 0.6, confidence: 0.9, novelty: 0.5, urgency: 0, contradiction: 0 },
    lifecycle: "active", createdAt: run.generatedAt,
  });
  const event: SystemEvent = { id: digest([run.tenantId, record.id]), schemaVersion: "1.0", tenantId: run.tenantId, owner: actorId,
    type: "cognition.v2.record.proposed", emittedAt: run.generatedAt, source: { kind: "system", id: "observation-reports" }, payload: { record } };
  await runtime.sink.write(event);
  return record.id;
}
