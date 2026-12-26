// C02 - borradores de Slow pendientes de enviar a revision.
// Contrato: slowDraftPageSchema y slowDraftSubmitSchema en domain/circuito.ts.
// Montado en app.ts dentro de /api/cognition-v2/slow-drafts.
import { Hono } from "hono";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import type { AuthorityDecision } from "../../../packages/domain/src/operation-proposal.ts";
import { circuitoPendiente } from "./circuito-pendiente.ts";
import type { CognitionV2Runtime } from "./engine/cognition/v2/runtime.ts";

export interface SlowDraftDeps {
  runtime: CognitionV2Runtime;
  /** Rol ejecutor fijado por el operador; undefined: no se puede enviar. */
  executorRole(tenantId: string, actorId: string): string | undefined;
  /** La puerta del kernel: cada borrador abre su propia revision humana. */
  admit(identity: CognitiveIdentity, origin: { threadId: string; runId: string; inputEventId: string }, jobId: string): Promise<AuthorityDecision[]>;
}
export function slowDraftRoutes(_deps: SlowDraftDeps) {
  const app = new Hono();
  app.get("/", circuitoPendiente);
  app.post("/:jobId/submit", circuitoPendiente);
  return app;
}
