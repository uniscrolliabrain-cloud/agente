// INT-4: un procedimiento se enseña antes, se publica con autor, no se pisa y se puede retirar. Solo lo hace el dueño.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts";
import { AuthorityGate, KERNEL_OWNER } from "../../apps/server/src/engine/authority/gate.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { EMPRESAS } from "../capacidades/harness.ts";
import { ENVIAR, escena, procedimiento, PROCESO, ROL } from "../circuito/escena.ts";

const A = EMPRESAS.a, B = EMPRESAS.b;
type S = Awaited<ReturnType<typeof escena>>;
const puertos = (s: S) => createGatePorts({ service: s.h.server.agent, tenants: s.h.server.agent.tenantService!, users: s.h.server.users });
const enseña = (s: S, T = A) => runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, () => new AuthorityGate(puertos(s)).slowCatalog(T, s.h.ownerId, ROL));
const procesos = async (s: S, T = A) => (await enseña(s, T)).filter((x) => x.kind === "sop").map((x) => [x.version, x.name]);
const manda = (s: S, body: object, headers?: Record<string, string>) => s.h.pedir("a", "/api/operations/procedures", { method: "POST", body, ...(headers ? { headers } : {}) });

test("primero se enseña, luego se publica; la versión no se pisa y queda quién hizo cada cosa", async (t) => {
  const s = await escena(t), v2 = procedimiento(2, "Enviar mejor");
  const plan = await (await manda(s, { procedure: v2 })).json() as { change: string; done: boolean; roles: string[]; warnings: string[] };
  assert.deepEqual([plan.change, plan.done, plan.roles, plan.warnings], ["replace", false, [ROL], []]);
  assert.deepEqual(await procesos(s), [[1, "Enviar el pedido"]], "enseñarlo no lo publica");
  await s.publica("a", v2); assert.deepEqual(await procesos(s), [[2, "Enviar mejor"]]); assert.deepEqual(await procesos(s, B), [[1, "Enviar el pedido"]], "la otra empresa sigue con la suya");
  assert.equal((await manda(s, { procedure: procedimiento(2, "Otra cosa"), confirm: true })).status, 409, "una versión no se cambia por dentro");
  await s.publica("a", procedimiento(1)); // Volver atrás es publicar la de antes.
  await s.h.json("a", `/api/operations/procedures/${PROCESO}/retire`, { method: "POST", body: { confirm: true } }); assert.deepEqual(await procesos(s), []);
  const { procedures: [ficha] } = await s.h.json<{ procedures: { state: string; versions: { version: number }[]; acts: { act: string; version: number; by: string }[] }[] }>("a", "/api/operations/procedures");
  assert.equal(ficha!.state, "retired"); assert.deepEqual(ficha!.versions.map((v) => v.version), [2, 1]);
  assert.deepEqual(ficha!.acts.map((x) => [x.act, x.version, x.by]), [["retire", 1], ["publish", 1], ["publish", 2], ["publish", 1]].map((x) => [...x, s.h.ownerId]));
});
test("publicar, proponer, aprobar, ejecutar y retirar", async (t) => {
  const s = await escena(t), ok = await s.aprueba("a", await s.pide("a")); await s.trabaja("a", ok.taskId);
  assert.equal((await s.recibo("a", ok.receiptId)).stage, "confirmed");
  await s.h.json("a", `/api/operations/procedures/${PROCESO}/retire`, { method: "POST", body: { confirm: true } });
  assert.deepEqual(await s.pide("a", "pedido-0002"), { status: "denied", proposalId: "p1", reason: "TARGET_NOT_INSTALLED" });
  assert.equal(s.proveedor.llamadas("a").length, 1); assert.equal((await s.pide("b", "pedido-0002")).status, "pending_approval", "en la otra empresa sigue");
});
test("ni se propone ni se ejecuta: de otra empresa, sin su capacidad, cambiado por detrás o sin puesto", async (t) => {
  const s = await escena(t), k = `${A}:${KERNEL_OWNER}`, rol = `${A}:${A}`;
  const no = async (why: string, change: () => Promise<unknown>, undo: () => Promise<unknown>) => { await change(); assert.deepEqual(await procesos(s), [], why); assert.equal((await s.pide("a", `caso-${why.length}-0001`)).status, "denied", why); await undo(); assert.equal((await procesos(s)).length, 1, `${why}: vuelve`); };
  const state = (await s.h.db.get<{ id: string }>(k, "procedure-publications", PROCESO))!, live = (await s.h.db.get<{ id: string }>(k, "procedures", PROCESO))!;
  await no("de otra empresa", () => s.h.db.put(k, "procedure-publications", { ...state, tenantId: B }), () => s.h.db.put(k, "procedure-publications", state));
  await no("cambiado por detrás", () => s.h.db.put(k, "procedures", { ...live, name: "Cambiado" }), () => s.h.db.put(k, "procedures", live));
  await no("sin capacidad", () => s.h.db.put(rol, "capability-bundles", { id: "active", tenantId: A, version: 1, capabilityIds: ["save_artifact"] }), () => s.h.db.put(rol, "capability-bundles", { id: "active", tenantId: A, version: 1, capabilityIds: [ENVIAR] }));
  const role = (await s.h.db.get<{ id: string }>(rol, "agent-roles", ROL))!;
  await no("el puesto no lo lleva", () => s.h.db.put(rol, "agent-roles", { ...role, sops: [] }), () => s.h.db.put(rol, "agent-roles", role));
  const falta = await (await manda(s, { procedure: { ...procedimiento(3), steps: [{ id: "x", capabilityId: "no.existe", input: {}, required: true }] } })).json() as { warnings: string[] }; assert.match(falta.warnings.join(), /no tiene la capacidad no.existe/);
  assert.equal((await manda(s, { confirm: true, procedure: { ...procedimiento(3), steps: [{ id: "x", capabilityId: "no.existe", input: {}, required: true }] } })).status, 409);
});
test("con cien capacidades sigue saliendo el procedimiento, y se avisa de lo que no cabe", async (t) => {
  const s = await escena(t), agent = s.h.server.agent, extra = Array.from({ length: 100 }, (_, i) => capabilityContractSchema.parse({ id: `demo.extra.n${i}`, name: `n${i}`, kind: "tool", risk: "low", idempotency: "idempotent", sideEffects: [{ kind: "write", target: "x", reversible: true }] }));
  const real = await runInTenantScope({ tenantId: A, actorId: s.h.ownerId }, () => agent.tenantCapabilities.resolveBundle(A, true));
  t.mock.method(agent.tenantCapabilities, "resolveBundle", async () => ({ ...real, capabilities: [...extra, ...real.capabilities] }));
  const rol = `${A}:${A}`, role = (await s.h.db.get<{ id: string }>(rol, "agent-roles", ROL))!; await s.h.db.put(rol, "agent-roles", { ...role, allowedTools: [ENVIAR, ...extra.map((x) => x.id)] });
  const ports = puertos(s), omitted: string[][] = [], gate = new AuthorityGate({ ...ports, catalogOmitted: (_t, _r, ids) => { omitted.push(ids); } });
  const seen = await runInTenantScope({ tenantId: A, actorId: s.h.ownerId }, () => gate.slowCatalog(A, s.h.ownerId, ROL));
  assert.equal(seen.filter((x) => x.kind === "capability").length, 20); assert.equal(seen.filter((x) => x.kind === "sop").length, 1); assert.equal(omitted[0]!.length, 81);
});
test("solo el dueño publica o retira; el de antes, sin envoltura, sigue valiendo", async (t) => {
  const s = await escena(t); await s.h.json("a", "/api/company/members", { method: "POST", body: { email: "ines@circuito.local", name: "Inés", password: "contrasena-larga-9", role: "admin" } });
  const login = await s.h.server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "ines@circuito.local", password: "contrasena-larga-9" }) });
  const ines = { Authorization: `Bearer ${((await login.json()) as { token: string }).token}` };
  assert.equal((await manda(s, { procedure: procedimiento(2), confirm: true }, ines)).status, 403);
  assert.equal((await s.h.pedir("a", `/api/operations/procedures/${PROCESO}/retire`, { method: "POST", body: { confirm: true }, headers: ines })).status, 403);
  for (const kind of ["procedure-publications", "procedure-versions", "procedure-acts"]) await s.h.db.remove(`${B}:${KERNEL_OWNER}`, kind, kind === "procedure-publications" ? PROCESO : kind === "procedure-acts" ? `${PROCESO}#1` : `${PROCESO}@1`);
  assert.deepEqual(await procesos(s, B), [[1, "Enviar el pedido"]]);
  await s.publica("b", procedimiento(2)); assert.ok(await s.h.db.get(`${B}:${KERNEL_OWNER}`, "procedure-versions", `${PROCESO}@1`), "y su versión de antes se guarda al publicar otra");
});
