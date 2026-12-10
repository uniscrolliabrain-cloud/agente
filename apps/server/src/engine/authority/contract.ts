// AUTHORITY_PORT_V1 (plano, contrato C5) - la puerta unica de autoridad.
//
// Solo la interfaz. La implementacion es del aspecto A05 y debe DELEGAR en lo
// existente (no crear otro motor): PDP (engine/authz), runner gobernado
// (engine/execution/capability-runner.ts: principal, claim, aprobacion ligada
// a contenido, recibo), ejecutor de SOPs (engine/sop-executor.ts) y revision
// humana con hash (patron de actions.ts).
//
// Consumidores: A06, A07, A10, A18, B05, B09.
import type { AuthorityDecision, OperationProposal } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { PolicyContext } from "../authz/pdp.ts";

export interface AuthorityPort {
  /**
   * Decide una propuesta. Reglas:
   * - el tenant de la propuesta debe ser el de `ctx` (sesion); si no, `denied`;
   * - el objetivo debe existir publicado en la empresa (SOP version / digest de
   *   contrato de la capacidad); si no, `denied`;
   * - PDP deniega -> `denied` con auditoria;
   * - capacidad con `requiresApproval` -> `pending_approval` (revision humana);
   * - resto -> se ejecuta por el runner o se encola el SOP -> `accepted` con recibo;
   * - misma `idempotencyKey` -> misma decision (no se ejecuta dos veces).
   */
  authorize(proposal: OperationProposal, ctx: PolicyContext): Promise<AuthorityDecision>;
  /** Resuelve una revision humana; `revision` debe ser el hash exacto mostrado. */
  decide(reviewId: string, revision: string, decision: "approve" | "reject", ctx: PolicyContext): Promise<AuthorityDecision>;
}
