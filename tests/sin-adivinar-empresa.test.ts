// SIN_ADIVINAR_V1 - en la app publicada, sin empresa conocida no se lee ni se escribe nada.
import assert from "node:assert/strict";
import test from "node:test";
import { createStore as createDb } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

test("quien no tiene empresa no cae en el cajón común", async () => {
  const db = await createDb(), strict = new TenantService(db, testConfig({ dataDir: "/tmp/test" }), true), open = new TenantService(db, testConfig({ dataDir: "/tmp/test" }), false);
  assert.equal(await open.tenantIdFor("nadie"), "default", "la demostración y el desarrollo siguen igual");
  await assert.rejects(strict.tenantIdFor("nadie"), /No sé de qué empresa/);
  assert.equal(await strict.tenantIdFor("system"), "default", "la instalación no es una persona");
  const store = new TenantScopedStore(db, (owner) => strict.tenantIdFor(owner));
  await assert.rejects(store.put("nadie", "threads", { id: "t" }), /No sé de qué empresa/);
  assert.equal((await db.scan("threads", 10)).length, 0, "no ha quedado nada escrito");
  await strict.setMembership("alguien", "acme");
  assert.equal(await strict.tenantIdFor("alguien"), "acme");
  // Una ficha antigua que apunta al cajón común tampoco vale.
  await db.put("antiguo", "tenant-membership", { id: "default", tenantId: "default" });
  await assert.rejects(strict.tenantIdFor("antiguo"), /No sé de qué empresa/);
});
test("si el almacén falla no se da por hecho que no tiene empresa", async () => {
  const db = await createDb(), strict = new TenantService(db, testConfig({ dataDir: "/tmp/test" }), true);
  db.get = async () => { throw new Error("almacén caído"); };
  await assert.rejects(strict.tenantIdFor("alguien"), /almacén caído/);
});
test("con dos empresas manda la de la petición", async () => {
  const strict = new TenantService(await createDb(), testConfig({ dataDir: "/tmp/test" }), true);
  await strict.setMembership("alguien", "acme");
  assert.equal(await runInTenantScope({ tenantId: "otra", actorId: "alguien" }, () => strict.tenantIdFor("alguien")), "otra");
  await assert.rejects(runInTenantScope({ tenantId: "otra", actorId: "alguien" }, () => strict.tenantIdFor("tercero")), /No sé de qué empresa/);
});
