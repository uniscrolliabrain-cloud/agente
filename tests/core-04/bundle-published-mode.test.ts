// Campaign core-20 aspect 04, PS-02 (C06): en modo published la seleccion de
// capacidades no se cambia por PUT directo; dejaria el tenant sin catalogo.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { testConfig } from "../helpers/config.ts";

test("C06: PUT capability-bundle is refused before writing when the deployment is published", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-bundle-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    await db.put("system", "tenant-membership", { id: "pub-t", tenantId: "pub-t", displayName: "p", createdAt: new Date().toISOString() });
    const user = await new UserService(db).create({ email: "owner@pub.local", password: "contrasena-larga-11", name: "O", role: "user" });
    const tenants = new TenantService(db, server.agent.config as never);
    await tenants.setMembership(user.id, "pub-t");
    await tenants.addMembership(user.id, "pub-t", "owner");
    const login = await server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "owner@pub.local", password: "contrasena-larga-11" }) });
    const { token } = (await login.json()) as { token: string };
    const put = () => server.app.request("/api/company/capability-bundle", { method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expectedVersion: 0, capabilityIds: ["save_artifact"] }) });
    // Legacy deployment: the owner can still select.
    assert.equal((await put()).status, 200);
    (server.agent as { capabilityMode: string }).capabilityMode = "published";
    const refused = await server.app.request("/api/company/capability-bundle", { method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expectedVersion: 1, capabilityIds: ["save_artifact", "read_workspace"] }) });
    assert.equal(refused.status, 409);
    assert.match(await refused.text(), /CAPABILITY_BUNDLE_PUBLICATION_REQUIRED/);
    const active = await db.get<{ version: number; capabilityIds: string[] }>("pub-t", "capability-bundles", "active");
    assert.deepEqual(active?.capabilityIds, ["save_artifact"], "nothing was written");
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
