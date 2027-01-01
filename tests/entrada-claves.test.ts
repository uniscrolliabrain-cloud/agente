// ENTRADA_CLAVE_V1 - la clave de Claude de punta a punta: entra, solo abre su puerta y al quitarla deja de entrar.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID as TENANT } from "../apps/server/src/canonical-owner.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

const PASS = "una-clave-larga";
let directory: string, db: Store, server: Awaited<ReturnType<typeof createApp>>, users: UserService, tenants: TenantService, bossId: string, boss: string, other: string;

const call = async (method: string, path: string, token?: string, body?: unknown, ip = "10.0.0.1") => {
  const r = await server.app.request(path, { method, headers: { "Content-Type": "application/json", "X-Forwarded-For": ip, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: r.status, data: await r.json().catch(() => ({})) as Record<string, unknown> };
};
const sent: { to: string | string[]; text?: string }[] = [];
let falla = false, buena: { clave: string; id: string };
const pide = async (nombre = "Claude", token = boss) => call("POST", "/api/claves/codigo", token, { nombre });
const codigo = () => /código es (\d{6})/.exec(sent.at(-1)?.text ?? "")![1]!;
const crea = async (nombre = "Claude") => {
  assert.equal((await pide(nombre)).status, 201);
  const r = await call("POST", "/api/claves", boss, { codigo: codigo() });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  return { clave: String(r.data.clave), id: (r.data.vista as { id: string }).id };
};
const entra = async (clave: string, ip?: string) => (await call("GET", "/api/entrada/yo", clave, undefined, ip)).status;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "entrada-"));
  db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ mode: "live", dataDir: directory });
  users = new UserService(db); tenants = new TenantService(db, config);
  const person = async (email: string, name: string, role: "owner" | "member") => {
    const user = await users.create({ email, password: PASS, name, role: role === "owner" ? "admin" : "user" });
    await tenants.setMembership(user.id, TENANT); await tenants.addMembership(user.id, TENANT, role);
    return user.id;
  };
  bossId = await person(CANONICAL_OWNER_EMAIL, "Fundador", "owner");
  await person("empleado@example.test", "Otra persona", "member");
  const now = new Date().toISOString();
  await db.put("system", "tenant-membership", { id: TENANT, tenantId: TENANT, displayName: "Agntia Pro", adminUserId: bossId, adminEmail: CANONICAL_OWNER_EMAIL, createdAt: now, updatedAt: now });
  server = await createApp(db, config, { mailSend: async (m) => { if (falla) throw new Error("sin red"); sent.push(m); return { id: "re_1", accepted: true as const }; } });
  const login = async (email: string) => String((await call("POST", "/api/auth/login", undefined, { email, password: PASS })).data.token);
  boss = await login(CANONICAL_OWNER_EMAIL); other = await login("empleado@example.test");
});
after(async () => { await server.agent.stop(); await db.close(); await rm(directory, { recursive: true, force: true }); });

test("Claude entra con su clave y se sabe quién conduce y para quién", async () => {
  buena = await crea();
  const { clave } = buena, yo = await call("GET", "/api/entrada/yo", clave);
  assert.equal(yo.status, 200);
  assert.deepEqual(yo.data, { conduce: "Claude", para: "Fundador", empresa: TENANT });
  const lista = await call("GET", "/api/claves", boss), una = (lista.data.claves as { usada: string | null }[])[0]!;
  assert.ok(una.usada, "queda apuntado cuándo se usó");
});

test("al quitarla deja de entrar al momento y queda escrito que existió", async () => {
  const { clave, id } = await crea("Codex");
  assert.equal(await entra(clave), 200);
  assert.equal((await call("DELETE", `/api/claves/${id}`, boss)).status, 200);
  assert.equal(await entra(clave), 401);
  const guardada = await db.get<{ quitada: string | null }>("system", "access-keys", id);
  assert.ok(guardada?.quitada);
  assert.ok(!((await call("GET", "/api/claves", boss)).data.claves as { id: string }[]).some((k) => k.id === id));
});

test("la clave no abre ninguna ruta de persona ni crea otras claves", async () => {
  const { clave } = buena;
  for (const [method, path] of [["GET", "/api/auth/me"], ["GET", "/api/threads"], ["GET", "/api/operations/reviews"], ["POST", "/api/operations/reviews/x/decide"], ["GET", "/api/claves"], ["POST", "/api/claves"], ["POST", "/api/claves/codigo"], ["GET", "/api/admin/tenants"]] as const)
    assert.equal((await call(method, path, clave, method === "POST" ? { nombre: "otra" } : undefined)).status, 401, `${method} ${path}`);
  assert.equal((await call("GET", "/api/entrada/lo-que-sea", clave)).status, 404);
});

test("ni la clave ni su huella se guardan a la vista ni se enseñan", async () => {
  const { clave, id } = buena;
  assert.ok(!JSON.stringify(await db.get("system", "access-keys", id)).includes(clave));
  const lista = JSON.stringify((await call("GET", "/api/claves", boss)).data);
  assert.ok(!lista.includes(clave) && !lista.includes("huella"));
});

test("solo el fundador las gestiona, y una sesión no vale como clave", async () => {
  assert.equal((await call("GET", "/api/claves", other)).status, 403);
  assert.equal((await pide("x", other)).status, 403);
  assert.equal((await call("GET", "/api/claves")).status, 401);
  assert.equal(await entra(boss), 401);
});

test("si cambia la empresa o la persona, la clave se corta sola", async () => {
  const { clave, id } = buena;
  const k = (await db.get<Record<string, unknown> & { id: string }>("system", "access-keys", id))!;
  await db.put("system", "access-keys", { ...k, tenantId: "otra-empresa" });
  assert.equal(await entra(clave), 401, "de otra empresa donde no dirige");
  await db.put("system", "access-keys", k);
  assert.equal(await entra(clave), 200);
  const estado = await db.get<{ id: string }>("system", "tenant-state", TENANT);
  await db.put("system", "tenant-state", { ...(estado ?? {}), id: TENANT, tenantId: TENANT, suspended: true });
  assert.equal(await entra(clave), 401, "empresa suspendida");
  await db.put("system", "tenant-state", { ...(estado ?? {}), id: TENANT, tenantId: TENANT, suspended: false });
  await users.update(bossId, { active: false });
  assert.equal(await entra(clave), 401, "persona desactivada");
  await users.update(bossId, { active: true });
  assert.equal(await entra(clave), 200);
});

test("quien prueba claves al azar se queda fuera, y la buena sigue entrando", async () => {
  const { clave } = buena, falsa = `${clave.slice(0, -4)}AAAA`;
  for (let i = 0; i < 20; i++) assert.equal(await entra(falsa, "10.9.9.9"), 401);
  assert.equal(await entra(falsa, "10.9.9.9"), 429);
  assert.equal(await entra(clave, "10.9.9.9"), 200);
});

test("sin el código del correo no hay clave, y el código sirve una vez y admite cinco intentos", async () => {
  const cuantas = async () => ((await call("GET", "/api/claves", boss)).data.claves as unknown[]).length, antes = await cuantas();
  assert.equal((await call("POST", "/api/claves", boss, { codigo: "123456" })).status, 410, "sin pedirlo");
  const r = await pide();
  assert.equal(r.status, 201);
  assert.ok(!JSON.stringify(r.data).includes(CANONICAL_OWNER_EMAIL) && !JSON.stringify(r.data).includes(codigo()), "la respuesta no dice ni el correo entero ni el código");
  assert.equal(sent.at(-1)?.to, CANONICAL_OWNER_EMAIL, "va al correo de la cuenta");
  const bueno = codigo(), malo = bueno === "000000" ? "000001" : "000000";
  assert.ok(!JSON.stringify(await db.list("system", "access-key-codes")).includes(bueno), "no se guarda a la vista");
  for (let i = 0; i < 5; i++) assert.equal((await call("POST", "/api/claves", boss, { codigo: malo })).status, 422);
  assert.equal((await call("POST", "/api/claves", boss, { codigo: bueno })).status, 410, "agotado, ni el bueno vale");
  assert.equal(await cuantas(), antes);
  assert.equal((await pide()).status, 201);
  const guardado = (await db.list<{ id: string; caduca: number }>("system", "access-key-codes"))[0]!;
  await db.put("system", "access-key-codes", { ...guardado, caduca: Date.now() - 1 });
  assert.equal((await call("POST", "/api/claves", boss, { codigo: codigo() })).status, 410, "caducado");
  await db.put("system", "access-key-codes", guardado);
  const ultimo = codigo(), dos = await Promise.all([1, 2].map(() => call("POST", "/api/claves", boss, { codigo: ultimo })));
  assert.equal(dos.filter((x) => x.status === 201).length, 1, "dos envíos a la vez, una sola clave");
  assert.equal((await call("POST", "/api/claves", boss, { codigo: ultimo })).status, 410);
  assert.equal(await cuantas(), antes + 1);
});

test("si el correo no sale, no hay clave; y pedir muchos códigos se frena", async () => {
  falla = true;
  assert.equal((await pide()).status, 502);
  assert.equal((await db.list("system", "access-key-codes")).length, 0);
  falla = false;
  assert.equal((await pide()).status, 429, "sexto código en diez minutos");
  assert.equal((await call("POST", "/api/claves", boss, { codigo: codigo() })).status, 410);
});
