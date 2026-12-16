import type { Store } from "../../../db.ts";
import { withCognitionTenant } from "../../cognition/v2/rls.ts";
import { transferDecisionSchema } from "../../../../../../packages/domain/src/transversal.ts";
import type { AuthorityDependencies } from "./index.ts";

export async function ensureSchema(db: Store): Promise<void> {
  await db.transaction(async () => {
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS transversal_ag03_decisions (
      tenant text NOT NULL, actor text NOT NULL, idem_key text NOT NULL,
      request_digest text NOT NULL, policy_revision text NOT NULL,
      decision jsonb NOT NULL, PRIMARY KEY (tenant, actor, idem_key)
    )`);
    await db.rawQuery("ALTER TABLE transversal_ag03_decisions ENABLE ROW LEVEL SECURITY");
    await db.rawQuery("ALTER TABLE transversal_ag03_decisions FORCE ROW LEVEL SECURITY");
    await db.rawQuery("DROP POLICY IF EXISTS cognition_tenant_isolation ON transversal_ag03_decisions");
    await db.rawQuery(`CREATE POLICY cognition_tenant_isolation ON transversal_ag03_decisions
      USING (tenant = nullif(current_setting('app.tenant_id', true), ''))
      WITH CHECK (tenant = nullif(current_setting('app.tenant_id', true), ''))`);
  });
}

export function durableDecisionRecorder(db: Store): AuthorityDependencies["record"] {
  return async (identity, key, requestDigest, decision) => withCognitionTenant(db, identity.tenantId, async () => {
    await db.rawQuery(`INSERT INTO transversal_ag03_decisions
      (tenant, actor, idem_key, request_digest, policy_revision, decision)
      VALUES ($1,$2,$3,$4,$5,$6::jsonb) ON CONFLICT (tenant,actor,idem_key) DO NOTHING`,
      [identity.tenantId, identity.actorId, key, requestDigest, identity.policyRevision, JSON.stringify(decision)]);
    const [row] = await db.rawQuery<{request_digest:string; decision:unknown}>(`SELECT request_digest, decision
      FROM transversal_ag03_decisions WHERE tenant=$1 AND actor=$2 AND idem_key=$3`,
      [identity.tenantId, identity.actorId, key]);
    if (!row || row.request_digest !== requestDigest) throw Error("TRANSFER_IDEMPOTENCY_CONFLICT");
    const saved = transferDecisionSchema.parse(row.decision);
    // Never replay a historical allow over a current denial.
    if (saved.status === "allowed" && (decision.status !== "allowed" ||
      saved.profileDigest !== decision.profileDigest || saved.policyRevision !== decision.policyRevision))
      throw Error("TRANSFER_AUTHORITY_CHANGED");
    return saved;
  });
}
