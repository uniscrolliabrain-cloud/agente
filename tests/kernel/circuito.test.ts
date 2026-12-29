// El circuito entero, pieza a pieza: cada empresa lo suyo, de dónde salió cada cosa y procedimientos para Slow.
import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { currentTenantScope, runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts";
import { AuthorityGate, KERNEL_OWNER, digest, proposalDigest, type GatePorts } from "../../apps/server/src/engine/authority/gate.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { operationProposalSchema } from "../../packages/domain/src/operation-proposal.ts";
import { digest as contractDigest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { testConfig } from "../helpers/config.ts";

const contracts = Array.from({ length: 30 }, (_, i) => capabilityContractSchema.parse({ id: i ? `cap-${i}` : "save_artifact", name: "Guardar",
  kind: "tool", risk: "low", idempotency: "idempotent", sideEffects: [{ kind: "write", target: "artifacts", reversible: true }] }));
async function montar(t: { after(fn: () => Promise<void>): void }) {
  const db = await createStore(); t.after(() => db.close());
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()!.tenantId), tasks: { state: Record<string, unknown> }[] = [];
  for (const tenant of ["a", "b"]) await runInTenantScope({ tenantId: tenant, actorId: "ana" }, async () => {
    await tdb.put(KERNEL_OWNER, "procedures", { schemaVersion: 2, id: "cierre", version: 2, name: `Cierre de ${tenant}`, steps: [{ id: "uno", capabilityId: "save_artifact", input: {}, required: true }] });
    await tdb.put(tenant, "agent-roles", { id: "rol", active: true, allowedTools: contracts.map((c) => c.id), sops: tenant === "a" ? ["cierre"] : [] });
  });
  const ports = createGatePorts({ service: { db: tdb, tenantCapabilities: { resolveBundle: async () => ({ capabilities: contracts }) },
    enqueueOperation: async (_o: string, r: { state: Record<string, unknown> }) => { tasks.push(r); return { taskId: "t1" }; } } as never,
    tenants: { findMembership: async () => ({ role: "owner" }), tenantState: async () => ({ suspended: false }) } as never,
    users: { getById: async (id: string) => ({ id, active: true }) } as never });
  return { ports, tasks, tdb };
}

test("pedir algo de una empresa con el ámbito de otra se para siempre", async (t) => {
  const { ports } = await montar(t), target = { kind: "sop" as const, sopId: "cierre", version: 2 };
  const en = <T>(tenantId: string, fn: () => Promise<T>) => runInTenantScope({ tenantId, actorId: "ana" }, fn);
  const bien = (await en("b", () => ports.resolveTarget("b", "ana", target)))!;
  assert.equal(bien.procedure?.name, "Cierre de b");
  const cruces: Record<string, (p: GatePorts) => Promise<unknown>> = {
    resolveTarget: (p) => p.resolveTarget("b", "ana", target), slowTargets: (p) => p.slowTargets!("b"), rules: (p) => p.rules("b"),
    trigger: (p) => p.trigger("b", "x", target), executorRole: (p) => p.executorRole("b", "rol", bien),
    validateInput: (p) => p.validateInput("b", { ...bien, kind: "capability" }, {}),
    enqueue: (p) => p.enqueue({ key: "k", tenantId: "b", owner: "ana", roleId: "rol", target: bien, proposal: {} as never, held: false }),
  };
  for (const [name, cruce] of Object.entries(cruces)) await assert.rejects(en("a", () => cruce(ports)), /TENANT_SCOPE_MISMATCH/, name);
  for (const [name, cruce] of Object.entries(cruces)) await assert.rejects(cruce(ports), /TENANT_SCOPE_REQUIRED/, `${name}, sin empresa`);
});

test("Slow ve los procedimientos de su rol aunque haya muchas capacidades, y quitarlo del rol lo retira", async (t) => {
  const { ports, tdb } = await montar(t), gate = new AuthorityGate(ports);
  const ver = (tenantId: string) => runInTenantScope({ tenantId, actorId: "ana" }, () => gate.slowCatalog(tenantId, "ana", "rol"));
  const catalogo = await ver("a");
  assert.equal(catalogo.filter((x) => x.kind === "capability").length, 20);
  assert.deepEqual(catalogo.filter((x) => x.kind === "sop").map((x) => [x.id, x.version, x.name]), [["cierre", 2, "Cierre de a"]]);
  assert.deepEqual((await ver("b")).filter((x) => x.kind === "sop"), [], "su rol no lo lleva");
  await runInTenantScope({ tenantId: "a", actorId: "ana" }, () => tdb.put("a", "agent-roles", { id: "rol", active: true, allowedTools: ["save_artifact"], sops: [] }));
  assert.deepEqual((await ver("a")).map((x) => x.id), ["save_artifact"]);
});

test("el origen se guarda y llega a la tarea, no rompe lo que ya estaba en marcha y dos orígenes chocan", async (t) => {
  const { ports, tasks, tdb } = await montar(t), gate = new AuthorityGate(ports);
  const base = operationProposalSchema.parse({ schemaVersion: 2, id: "p1", tenantId: "a", proposer: { kind: "human", actorId: "ana", surface: "tareas" },
    target: { kind: "capability", capabilityId: "save_artifact", contractDigest: contractDigest(contracts[0]!) }, input: { a: 1 }, rationale: "Guardar",
    evidence: [], idempotencyKey: "clave-0001", createdAt: "2026-12-29T10:00:00Z", authority: "none", executorRoleId: "rol" });
  const { createdAt: _at, ...antes } = base;
  assert.equal(proposalDigest(base), digest(antes), "la huella de las propuestas de antes no cambia");
  const cause = { threadId: "h1", runId: "r1", inputEventId: "e1" }, ctx = { tenantId: "a", actor: { kind: "human" as const, id: "ana", userId: "ana", tenantId: "a", roles: ["owner" as const], profile: { name: "Ana", language: "es" }, active: true } };
  const pide = (over: object) => runInTenantScope({ tenantId: "a", actorId: "ana" }, () => gate.authorize({ ...base, ...over }, ctx));
  const hecho = await pide({ cause });
  assert.equal(hecho.status, "accepted", JSON.stringify(hecho));
  assert.equal(tasks[0]!.state.humanOrigin, undefined, "un origen sin comprobar no llega a la tarea");
  await runInTenantScope({ tenantId: "a", actorId: "ana" }, async () => ports.enqueue({ key: "k2", tenantId: "a", owner: "ana", roleId: "rol", held: true,
    target: (await ports.resolveTarget("a", "ana", base.target))!, proposal: { ...base, cause, proposer: { kind: "slow", actorId: "ana", jobId: "j" } } }));
  assert.deepEqual(tasks[1]!.state.humanOrigin, cause);
  assert.deepEqual(await pide({}), hecho, "sin origen es la misma");
  await assert.rejects(pide({ cause: { ...cause, runId: "otro" } }), /OPERATION_IDEMPOTENCY_CONFLICT/);
  const guardada = await runInTenantScope({ tenantId: "a", actorId: "ana" }, () => tdb.get<{ proposal: { cause: unknown } }>(KERNEL_OWNER, "operation-proposals", digest(["a", "clave-0001"])));
  assert.deepEqual(guardada?.proposal.cause, cause);
});

test("quien se va deja de tener trabajo en marcha", async (t) => {
  const db = await createStore(); t.after(() => db.close());
  const tenants = new TenantService(db, testConfig()); Object.assign(tenants, { strict: true });
  const cuenta = (active: boolean) => db.put("system", "users", { id: "ana", data: { id: "ana", active } });
  await cuenta(true); await tenants.addMembership("ana", "a", "member");
  assert.equal(await tenants.hasLeft("ana", "a"), false);
  assert.equal(await tenants.hasLeft("ana", "b"), true, "de otra empresa");
  await cuenta(false); assert.equal(await tenants.hasLeft("ana", "a"), true, "cuenta apagada");
  await cuenta(true); await tenants.removeMembership("ana", "a"); assert.equal(await tenants.hasLeft("ana", "a"), true, "fuera de la empresa");
  assert.equal(await tenants.hasLeft("system", "a"), false);
});
