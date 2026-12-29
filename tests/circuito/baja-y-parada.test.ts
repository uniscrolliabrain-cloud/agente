// INT-9 e INT-12: quien se va deja de entrar por todas las puertas, siempre hay una vía de vuelta, y parar el servidor no deja un efecto sin estado.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { EMPRESAS } from "../capacidades/harness.ts";
import { testConfig } from "../helpers/config.ts";
import { escena } from "./escena.ts";

const A = EMPRESAS.a, clave = "contrasena-larga-9";
test("alta, trabajo, cambio de papel y baja: ni sesión, ni enlace, ni aprobación", async (t) => {
  const s = await escena(t), { app, users, agent, auth } = s.h.server, email = "ines@circuito.local", tenants = agent.tenantService!; Object.assign(tenants, { strict: true });
  await s.h.json("a", "/api/company/members", { method: "POST", body: { email, name: "Inés", password: clave, role: "admin" } });
  const entra = () => app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: clave }) });
  const headers = { Authorization: `Bearer ${((await (await entra()).json()) as { token: string }).token}`, "Content-Type": "application/json" }, ines = (await users.getByEmail(email))!;
  const revisiones = async () => (await app.request("/api/operations/reviews", { headers })).status, d = await s.pide("a");
  const enlace = runInTenantScope({ tenantId: A, actorId: ines.id }, () => auth.sign(ines.id, "/api/files/nota/content")), abre = async () => (await app.request(enlace)).status;
  const aprueba = () => app.request(`/api/operations/reviews/${d.reviewId}/decide`, { method: "POST", headers, body: JSON.stringify({ revision: d.revision, decision: "approve" }) });
  assert.equal(await revisiones(), 200); assert.equal(await abre(), 404, "el enlace vale; el fichero no existe");
  // Cambiar de papel es quitar y volver a poner: dar de alta otra vez no cambia el papel de quien ya está.
  const papel = async (role: "admin" | "member") => { await tenants.removeMembership(ines.id, A); await tenants.addMembership(ines.id, A, role); };
  await papel("member"); assert.equal(await revisiones(), 403, "sin ese papel ya no aprueba, con la misma sesión");
  await papel("admin"); assert.equal(await revisiones(), 200);
  await tenants.removeMembership(ines.id, A);
  for (const [what, status] of [["revisiones", await revisiones()], ["enlace", await abre()], ["aprobar", (await aprueba()).status]] as const) assert.ok([401, 403].includes(status), `${what}: ${status}`);
  await tenants.addMembership(ines.id, A, "admin"); await users.update(ines.id, { active: false });
  for (const [what, status] of [["revisiones", await revisiones()], ["enlace", await abre()], ["aprobar", (await aprueba()).status], ["entrar", (await entra()).status]] as const) assert.ok([401, 403].includes(status), `${what}, cuenta apagada: ${status}`);
  assert.equal((await s.recibo("a", (await s.aprueba("a", d)).receiptId)).approvedBy, s.h.ownerId, "la aprueba quien sigue");
});
test("la vía de emergencia devuelve la entrada aunque la cuenta esté apagada", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "agntia-entrada-"));
  let db = await createStore({ dataDir: dir }); const u = await new UserService(db).create({ email: "yo@circuito.local", password: "la-de-antes-123", name: "Yo", role: "user" }); await new UserService(db).update(u.id, { active: false }); await db.close();
  const { DATABASE_URL: _no, ...env } = process.env, r = spawnSync(process.execPath, ["--import", "tsx", "scripts/admin-create.ts", "--email", "yo@circuito.local", "--password", "la-de-ahora-456"], { env: { ...env, DATA_DIR: dir }, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr); assert.doesNotMatch(r.stdout + r.stderr, /la-de-ahora/, "no enseña la contraseña");
  db = await createStore({ dataDir: dir });
  const { app, agent } = await createApp(db, testConfig({ dataDir: dir })); t.after(async () => { await agent.stop(); await db.close(); rmSync(dir, { recursive: true, force: true }); });
  const login = (password: string) => app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "yo@circuito.local", password }) });
  assert.equal((await login("la-de-ahora-456")).status, 200); assert.equal((await login("la-de-antes-123")).status, 401);
});
test("parar con un envío a medias: se apunta lo que salió y al volver no se repite", async (t) => {
  const s = await escena(t), ok = await s.aprueba("a", await s.pide("a")); s.proveedor.modo("espera");
  const vuelta = s.h.server.agent.worker.tick(); while (!s.proveedor.llamadas("a").length) await new Promise((go) => setTimeout(go, 5));
  await s.h.server.agent.stop(); await vuelta.catch(() => {}); s.proveedor.modo("confirma");
  const claims = (await s.recibo("a", ok.receiptId)).claims; assert.equal(claims.length, 1); assert.notEqual(claims[0]!.status, "claimed", "tiene estado antes de apagar");
  const dir = mkdtempSync(join(tmpdir(), "agntia-otra-vez-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const otra = await createApp(s.h.db, testConfig({ dataDir: dir })); t.after(() => otra.agent.stop()); await s.proveedor.instala(otra);
  await s.h.db.recoverInterruptedActions(); await s.trabaja("a", ok.taskId, otra);
  assert.equal(s.proveedor.llamadas("a").length, 1); assert.equal((await s.recibo("a", ok.receiptId)).stage, "confirmed");
});
