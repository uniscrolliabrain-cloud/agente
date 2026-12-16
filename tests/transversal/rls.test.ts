// Aislamiento entre empresas en la propia base de datos, con un rol restringido real.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createStore } from "../../apps/server/src/db.ts";
import { installTransversal, transversalTenants } from "../../apps/server/src/engine/transversal/compose.ts";
import { applyTenantPolicy, TRANSVERSAL_TABLES } from "../../apps/server/src/engine/transversal/rls.ts";

const url = process.env.COGNITION_TEST_POSTGRES_URL;
test("Postgres: otra empresa no lee, no escribe y no borra en ninguna tabla transversal", { skip: !url }, async () => {
  const db = await createStore({ databaseUrl: url }), role = `tra_${randomUUID().replaceAll("-", "")}`, mine = randomUUID(), other = randomUUID();
  const row: Record<typeof TRANSVERSAL_TABLES[number], [string, unknown[]]> = {
    transversal_ag03_decisions: ["(tenant,actor,idem_key,request_digest,policy_revision,decision) VALUES($1,'a','k','d','p','{}')", []],
    transversal_ag04_thread_state: ["(tenant,actor,thread,current,revision,updated_at) VALUES($1,'a','t','{}',0,'x')", []],
    transversal_ag04_receipts: ["(tenant,actor,thread,proposal_id,idempotency_key,request_digest,receipt_id,revision,data) VALUES($1,'a','t','p','k','d','r',1,'{}')", []],
    transversal_ag08_errands: ["(tenant,actor,id,thread_id,idem,data) VALUES($1,'a','e','t','k','{}')", []],
    transversal_ag09_deliveries: ["(tenant,recipient,delivery_id,created_at,payload) VALUES($1,'a','d',now(),'{}')", []],
    transversal_ag10_conversations: ["(tenant,id,actor_a,actor_b) VALUES($1,'c','a','b')", []],
    transversal_ag10_messages: ["(tenant,id,conversation_id,sender,recipient,idem,created_at,data) VALUES($1,'m','c','a','b','k','x','{}')", []],
  };
  try {
    await installTransversal(db); await installTransversal(db); // repetible
    for (const table of TRANSVERSAL_TABLES) { await applyTenantPolicy(db, table); for (const t of [mine, other]) await db.rawQuery(`INSERT INTO ${table} ${row[table][0]}`, [t]); }
    await db.rawQuery(`CREATE ROLE ${role} NOLOGIN NOSUPERUSER NOBYPASSRLS`);
    for (const table of TRANSVERSAL_TABLES) {
      await db.rawQuery(`GRANT SELECT,INSERT,UPDATE,DELETE ON ${table} TO ${role}`);
      await db.transaction(async () => {
        await db.rawQuery(`SET LOCAL ROLE ${role}`);
        assert.equal((await db.rawQuery(`SELECT tenant FROM ${table}`)).length, 0, table + " sin empresa");
        await db.rawQuery("SELECT set_config('app.tenant_id',$1,true)", [mine]);
        assert.deepEqual((await db.rawQuery<{ tenant: string }>(`SELECT tenant FROM ${table}`)).map(r => r.tenant), [mine], table);
        assert.equal((await db.rawQuery(`DELETE FROM ${table} WHERE tenant=$1 RETURNING tenant`, [other])).length, 0, table);
      });
      await assert.rejects(db.transaction(async () => {
        await db.rawQuery(`SET LOCAL ROLE ${role}`); await db.rawQuery("SELECT set_config('app.tenant_id',$1,true)", [mine]);
        await db.rawQuery(`INSERT INTO ${table} ${row[table][0]}`, [randomUUID()]);
      }), /row-level security/, table);
    }
  } finally {
    for (const table of [...TRANSVERSAL_TABLES].reverse()) { await db.rawQuery(`ALTER TABLE ${table} DISABLE ROW LEVEL SECURITY`).catch(() => {}); await db.rawQuery(`DELETE FROM ${table} WHERE tenant=ANY($1::text[])`, [[mine, other]]).catch(() => {}); }
    await db.rawQuery(`DROP OWNED BY ${role}`).catch(() => {}); await db.rawQuery(`DROP ROLE IF EXISTS ${role}`); await db.close();
  }
});
test("apagada por defecto: hacen falta la bandera y la empresa", () => {
  assert.equal(transversalTenants({}).size, 0);
  assert.equal(transversalTenants({ TRANSVERSAL_V3_TENANTS: "agntia" }).size, 0);
  assert.equal(transversalTenants({ TRANSVERSAL_V3: "1" }).size, 0);
  assert.deepEqual([...transversalTenants({ TRANSVERSAL_V3: "1", TRANSVERSAL_V3_TENANTS: " agntia , maitreya" })], ["agntia", "maitreya"]);
});
