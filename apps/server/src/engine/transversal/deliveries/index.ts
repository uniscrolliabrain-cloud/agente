import type { Store } from "../../../db.ts";
import { withCognitionTenant } from "../../cognition/v2/rls.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { transversalDeliverySchema, type TransversalDelivery } from "../../../../../../packages/domain/src/transversal.ts";
import type { DeliveryInbox, TransversalClock, TransversalEventSink } from "../ports.ts";

const table = "transversal_ag09_deliveries";
export async function ensureSchema(db: Store): Promise<void> {
  await db.transaction(async () => {
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS ${table} (
      tenant text NOT NULL, recipient text NOT NULL, delivery_id text NOT NULL,
      created_at timestamptz NOT NULL, read_at timestamptz, payload jsonb NOT NULL,
      PRIMARY KEY (tenant, recipient, delivery_id))`);
    await db.rawQuery(`CREATE INDEX IF NOT EXISTS transversal_ag09_unread ON ${table}
      (tenant, recipient, created_at, delivery_id) WHERE read_at IS NULL`);
    if (db.backend === "postgres") {
      await db.rawQuery(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      await db.rawQuery(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
      await db.rawQuery(`DROP POLICY IF EXISTS transversal_ag09_scope ON ${table}`);
      await db.rawQuery(`CREATE POLICY transversal_ag09_scope ON ${table}
        USING (tenant = nullif(current_setting('app.tenant_id', true), '') AND recipient = nullif(current_setting('app.ag09_actor', true), ''))
        WITH CHECK (tenant = nullif(current_setting('app.tenant_id', true), '') AND recipient = nullif(current_setting('app.ag09_actor', true), ''))`);
    }
  });
}
type Row = { payload: unknown; read_at: Date | string | null };
function decode(row: Row): TransversalDelivery {
  return transversalDeliverySchema.parse({ ...(typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload as object), readAt: row.read_at === null ? null : (row.read_at instanceof Date ? row.read_at : new Date(row.read_at)).toISOString() });
}
export class SqlDeliveryInbox implements DeliveryInbox {
  constructor(private readonly db: Store, private readonly clock: TransversalClock, private readonly events: TransversalEventSink) {}
  private scoped<T>(identity: CognitiveIdentity, work: () => Promise<T>): Promise<T> {
    const scope = currentTenantScope();
    if (!identity.actorId || identity.owner !== identity.actorId || (scope && (scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId))) throw Error("DELIVERY_SCOPE_DENIED");
    if (this.db.backend === "postgres" && !this.db.recordsRls) throw Error("DELIVERY_RLS_REQUIRED");
    return withCognitionTenant(this.db, identity.tenantId, () => this.db.transaction(async () => {
      if (this.db.backend === "postgres") {
        const [bound] = await this.db.rawQuery<{ actor: string | null }>("SELECT nullif(current_setting('app.ag09_actor', true), '') AS actor");
        if (bound?.actor && bound.actor !== identity.actorId) throw Error("DELIVERY_ACTOR_SCOPE_MISMATCH");
        await this.db.rawQuery("SELECT set_config('app.ag09_actor', $1, true)", [identity.actorId]);
      }
      return work();
    }));
  }
  async record(identity: CognitiveIdentity, input: TransversalDelivery): Promise<TransversalDelivery> {
    const delivery = transversalDeliverySchema.parse(input);
    if (delivery.tenantId !== identity.tenantId || delivery.recipientActorId !== identity.actorId || delivery.readAt !== null) throw Error("DELIVERY_SCOPE_DENIED");
    return this.scoped(identity, async () => {
      const keys = [identity.tenantId, identity.actorId, delivery.deliveryId];
      const inserted = await this.db.rawQuery<Row>(`INSERT INTO ${table} (tenant,recipient,delivery_id,created_at,payload)
        VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT DO NOTHING RETURNING payload,read_at`, [...keys, delivery.createdAt, JSON.stringify(delivery)]);
      if (inserted.length) {
        if (!this.db.afterCommit(() => this.events.emit(identity, "transversal.delivery.created", { deliveryId: delivery.deliveryId, recipientActorId: identity.actorId, tenantId: identity.tenantId }))) throw Error("DELIVERY_COMMIT_HOOK_REQUIRED");
        return decode(inserted[0]!);
      }
      const [existing] = await this.db.rawQuery<Row>(`SELECT payload,read_at FROM ${table} WHERE tenant=$1 AND recipient=$2 AND delivery_id=$3`, keys);
      if (!existing) throw Error("DELIVERY_CONFLICT");
      return decode(existing);
    });
  }
  async unread(identity: CognitiveIdentity, limit: number): Promise<TransversalDelivery[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw Error("INVALID_DELIVERY_LIMIT");
    return this.scoped(identity, async () => (await this.db.rawQuery<Row>(`SELECT payload,read_at FROM ${table} WHERE tenant=$1 AND recipient=$2 AND read_at IS NULL ORDER BY created_at,delivery_id LIMIT $3`, [identity.tenantId, identity.actorId, limit])).map(decode));
  }
  async markRead(identity: CognitiveIdentity, deliveryId: string): Promise<boolean> {
    return this.scoped(identity, async () => (await this.db.rawQuery(`UPDATE ${table} SET read_at=COALESCE(read_at,$4::timestamptz) WHERE tenant=$1 AND recipient=$2 AND delivery_id=$3 RETURNING delivery_id`, [identity.tenantId, identity.actorId, deliveryId, this.clock.now().toISOString()])).length > 0);
  }
}
const states: Record<TransversalDelivery["effectState"], string> = {
  confirmed: "confirmado", accepted_unconfirmed: "aceptado, sin confirmación",
  uncertain: "incierto; no afirmar éxito", failed: "fallido", not_applicable: "no aplicable"
};
export function renderPendingDeliveries(deliveries: readonly TransversalDelivery[]): string {
  return JSON.stringify({ kind: "pending_delivery_data", authority: "none", deliveries: deliveries.map(d => ({ id: d.deliveryId, source: d.source, state: states[d.effectState], summary: d.summary, receiptId: d.receiptId })) });
}
export function toNotification(d: TransversalDelivery) {
  return { id: "transversal:" + encodeURIComponent(d.recipientActorId) + ":" + encodeURIComponent(d.deliveryId), assignedTo: d.recipientActorId, tenantId: d.tenantId,
    title: "Entrega transversal: " + states[d.effectState], body: renderPendingDeliveries([d]), read: d.readAt !== null, createdAt: d.createdAt };
}
