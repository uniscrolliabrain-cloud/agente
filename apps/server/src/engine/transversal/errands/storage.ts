import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { errandSchema, type Errand } from "../../../../../../packages/domain/src/transversal.ts";
import { withCognitionTenant } from "../../cognition/v2/rls.ts";

const table = "transversal_ag08_errands";

export async function ensureSchema(db: Store): Promise<void> {
  await db.transaction(async () => {
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS ${table} (
      tenant text NOT NULL, actor text NOT NULL, id text NOT NULL,
      thread_id text NOT NULL, idem text NOT NULL, data jsonb NOT NULL,
      PRIMARY KEY (tenant,id), UNIQUE (tenant,actor,idem))`);
    await db.rawQuery(`CREATE INDEX IF NOT EXISTS transversal_ag08_errands_thread ON ${table}(tenant,actor,thread_id)`);
    if (db.backend === "postgres") {
      await db.rawQuery(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      await db.rawQuery(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
      await db.rawQuery(`DROP POLICY IF EXISTS cognition_tenant_isolation ON ${table}`);
      await db.rawQuery(`CREATE POLICY cognition_tenant_isolation ON ${table}
        USING (tenant = nullif(current_setting('app.tenant_id', true), ''))
        WITH CHECK (tenant = nullif(current_setting('app.tenant_id', true), ''))`);
    }
  });
}

export class ErrandStorage {
  constructor(private readonly db: Store) {}
  private scope<T>(identity: CognitiveIdentity, fn: () => Promise<T>): Promise<T> {
    return withCognitionTenant(this.db, identity.tenantId, fn);
  }
  async insert(identity: CognitiveIdentity, value: Errand): Promise<{ errand: Errand; inserted: boolean }> {
    const e = errandSchema.parse(value);
    if (e.tenantId !== identity.tenantId || e.requestedBy !== identity.actorId) throw Error("ERRAND_SCOPE_DENIED");
    return this.scope(identity, () => this.db.transaction(async () => {
      const rows = await this.db.rawQuery<{data: unknown}>(`INSERT INTO ${table}
        (tenant,actor,id,thread_id,idem,data) VALUES ($1,$2,$3,$4,$5,$6::jsonb)
        ON CONFLICT (tenant,actor,idem) DO NOTHING RETURNING data`,
        [e.tenantId,e.requestedBy,e.errandId,e.threadId,e.idempotencyKey,JSON.stringify(e)]);
      if (rows[0]) return {errand:errandSchema.parse(rows[0].data),inserted:true};
      const [old] = await this.db.select<{data:unknown}>(`SELECT data FROM ${table} WHERE tenant=$1 AND actor=$2 AND idem=$3`,
        [e.tenantId,e.requestedBy,e.idempotencyKey]);
      if (!old) throw Error("ERRAND_INSERT_UNCERTAIN");
      return {errand:errandSchema.parse(old.data),inserted:false};
    }));
  }
  async read(identity: CognitiveIdentity, id: string): Promise<Errand|null> {
    return this.scope(identity, async () => {
      const [row] = await this.db.select<{data:unknown}>(`SELECT data FROM ${table} WHERE tenant=$1 AND actor=$2 AND id=$3`,
        [identity.tenantId,identity.actorId,id]);
      return row ? errandSchema.parse(row.data) : null;
    });
  }
  async listForThread(identity: CognitiveIdentity, threadId: string): Promise<Errand[]> {
    return this.scope(identity, async () => {
      const rows = await this.db.select<{data:unknown}>(`SELECT data FROM ${table} WHERE tenant=$1 AND actor=$2 AND thread_id=$3 ORDER BY data->>'createdAt',id`,
        [identity.tenantId,identity.actorId,threadId]);
      return rows.map(row=>errandSchema.parse(row.data));
    });
  }
  async compareAndSet(identity: CognitiveIdentity, previous: Errand, next: Errand): Promise<boolean> {
    const e = errandSchema.parse(next);
    if (previous.tenantId !== identity.tenantId || previous.requestedBy !== identity.actorId ||
        e.tenantId !== previous.tenantId || e.requestedBy !== previous.requestedBy ||
        e.errandId !== previous.errandId || e.idempotencyKey !== previous.idempotencyKey ||
        e.threadId !== previous.threadId) throw Error("ERRAND_SCOPE_DENIED");
    return this.scope(identity, async () => {
      const rows = await this.db.rawQuery(`UPDATE ${table} SET data=$1::jsonb WHERE tenant=$2 AND actor=$3 AND id=$4 AND data=$5::jsonb RETURNING id`,
        [JSON.stringify(e),identity.tenantId,identity.actorId,e.errandId,JSON.stringify(previous)]);
      return rows.length === 1;
    });
  }
}
