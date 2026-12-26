// Comprueba el aislamiento de la marca y la autoridad para editarla.
import assert from "node:assert/strict";
import { test } from "node:test";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { testConfig } from "./helpers/config.ts";

const address = "/api/company/brand";
const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6WikAAAAASUVORK5CYII=";
const draft = {
  expectedVersion: 0, name: "Empresa Alfa", entryText: "Acceso de Alfa",
  primary: "#eeffff", secondary: "#1d5468", logo: png, icon: null,
};

test("cada empresa lee su marca y solo el propietario puede cambiarla", async t => {
  const harness = await arrancar();
  t.after(() => harness.cerrar());
  assert.equal(await harness.json("a", address), null);
  const a = await harness.json<{ name: string; version: number }>("a", address, { method: "PUT", body: draft });
  assert.equal(a.name, "Empresa Alfa");
  assert.equal(a.version, 1);
  assert.equal(await harness.json("b", address), null);
  await harness.json("b", address, {
    method: "PUT", body: { ...draft, name: "Empresa Beta", entryText: "Acceso de Beta", primary: "#d86721" },
  });
  assert.equal((await harness.json<{ name: string }>("a", address)).name, "Empresa Alfa");
  assert.equal((await harness.json<{ name: string }>("b", address)).name, "Empresa Beta");
  assert.equal((await harness.pedir("a", address, { method: "PUT", body: draft })).status, 409);
  assert.ok((await harness.pedir("a", address, {
    method: "PUT", body: { ...draft, expectedVersion: 1, logo: Buffer.from("<svg/>").toString("base64") },
  })).status >= 400);

  const credentials = { email: "member@branding.test", password: "marca-ensayo-123" };
  const member = await new UserService(harness.db).create({ ...credentials, role: "user", name: "Miembro" });
  const tenants = new TenantService(harness.db, testConfig());
  await tenants.addMembership(member.id, EMPRESAS.a, "member");
  await tenants.setMembership(member.id, EMPRESAS.a);
  const login = await harness.server.app.request("/api/auth/login", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(credentials),
  });
  assert.equal(login.status, 200);
  const { token } = await login.json() as { token: string };
  const auth = { authorization: `Bearer ${token}`, "content-type": "application/json" };
  assert.equal((await harness.server.app.request(address, { headers: auth })).status, 200);
  assert.equal((await harness.server.app.request(address, {
    method: "PUT", headers: auth, body: JSON.stringify({ ...draft, expectedVersion: 1 }),
  })).status, 403);
  // Quitarla devuelve la marca de AgntiaPro, solo a su empresa y solo si la quita el propietario.
  const quita = (expectedVersion: number) => ({ method: "DELETE" as const, body: { expectedVersion } });
  assert.equal((await harness.server.app.request(address, { method: "DELETE", headers: auth, body: JSON.stringify({ expectedVersion: 1 }) })).status, 403);
  assert.equal((await harness.pedir("a", address, quita(9))).status, 409);
  assert.equal((await harness.pedir("a", address, quita(1))).status, 200);
  assert.equal(await harness.json("a", address), null);
  assert.equal((await harness.json<{ name: string }>("b", address)).name, "Empresa Beta");
  assert.equal((await harness.json<{ version: number }>("a", address, { method: "PUT", body: draft })).version, 1);
  assert.equal(await (await harness.server.app.request("/api/app-brand")).json(), null);
});
