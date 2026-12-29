// El circuito entero para probarlo: dos empresas con lo mismo dentro, una capacidad que sale fuera y un proveedor de mentira.
// El proveedor apunta cada llamada en un fichero, así que lo que hizo se sabe aunque el servidor muera a mitad.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { arrancar, EMPRESAS, type Arnes, type Empresa } from "../capacidades/harness.ts";
import { testConfig } from "../helpers/config.ts";

export const ENVIAR = "demo.pedido.enviar", ROL = "rol", PROCESO = "enviar-pedido";
/** Cómo contesta el proveedor: lo confirma, solo lo acepta, lo hace y no contesta, dice que no lo hizo, o el servidor muere a mitad. */
export type Modo = "confirma" | "acepta" | "calla" | "rechaza" | "muere" | "espera";
export const contrato = capabilityContractSchema.parse({ id: ENVIAR, name: "Enviar pedido", kind: "tool", risk: "medium", requiresApproval: false,
  idempotency: "idempotent", sideEffects: [{ kind: "external_write", target: "tienda", reversible: false }] });
export const procedimiento = (version = 1, name = "Enviar el pedido") => ({ schemaVersion: 2 as const, id: PROCESO, version, name,
  steps: [{ id: "enviar", capabilityId: ENVIAR, input: { pedido: "{{input.pedido}}" }, required: true }] });

interface Llamada { empresa: string; persona: string; pedido: unknown; clave: string }
export class Proveedor {
  constructor(private readonly dir: string) {}
  modo(modo: Modo) { writeFileSync(join(this.dir, "modo"), modo); }
  llamadas(empresa?: Empresa): Llamada[] {
    const file = join(this.dir, "llamadas");
    const all = existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line) as Llamada) : [];
    return empresa ? all.filter((x) => x.empresa === EMPRESAS[empresa]) : all;
  }
  paquete(): CapabilityPackage {
    return { manifest: { packageName: "@demo/tienda", version: "1.0.0", contractVersion: 1, origin: "test", capabilities: [contrato] },
      executors: { [ENVIAR]: async (input, ctx) => {
        const file = join(this.dir, "modo"), modo = (existsSync(file) ? readFileSync(file, "utf8") : "confirma") as Modo;
        if (modo === "rechaza") throw Object.assign(Error("sin existencias"), { outcome: "rejected_before_dispatch" });
        appendFileSync(join(this.dir, "llamadas"), `${JSON.stringify({ empresa: ctx.tenantId, persona: ctx.owner, pedido: (input as { pedido?: unknown }).pedido, clave: ctx.idempotencyKey })}\n`);
        if (modo === "muere") { process.kill(process.pid, "SIGKILL"); await new Promise(() => {}); }
        if (modo === "calla") throw Error("se acabó el tiempo");
        if (modo === "espera") await new Promise((go) => setTimeout(go, 400));
        return { output: { ok: true }, externalRef: "pedido-1", outcome: modo === "acepta" ? "accepted" as const : "confirmed" as const };
      } } };
  }
  /** Lo pone en un servidor, como se instala cualquier paquete. */
  async instala(server: Arnes["server"]) {
    const pkg = this.paquete();
    await installCapabilityPackages({ registry: server.agent.capabilities, executors: server.agent.toolExecutors },
      [{ packageName: pkg.manifest.packageName, version: pkg.manifest.version, origin: "test", manifestDigest: digest(pkg.manifest) }], [pkg]);
  }
}
export const ENTORNO = { TENANT_CAPABILITY_BUNDLES: "required", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2", TASK_WORKER_ENABLED: "false",
  OBSERVER_LLM_ENABLED: "false", COGNITION_V2_TENANTS: "", COGNITION_V2_PERSONA_TENANTS: `${EMPRESAS.a},${EMPRESAS.b}`, WORKER_LEASE_MS: "1000", ALLOW_NETWORK: "0" };

type Prueba = { after(fn: () => void | Promise<void>): void };
export function entorno(t: Prueba, extra: Record<string, string> = {}) {
  for (const [key, value] of Object.entries({ ...ENTORNO, ...extra })) {
    const before = process.env[key]; process.env[key] = value;
    t.after(() => { if (before === undefined) delete process.env[key]; else process.env[key] = before; });
  }
}
/** Una base nueva para cada prueba en el PostgreSQL desechable. Nunca una que ya exista. */
export async function baseNueva(t: Prueba, server: string, prefijo = "agntia_circuito"): Promise<string> {
  const url = new URL(server); assert.ok(["127.0.0.1", "localhost"].includes(url.hostname), "solo un PostgreSQL local y desechable");
  const { default: pg } = await import("pg"), name = `${prefijo}_${process.pid}_${randomBytes(4).toString("hex")}`;
  const admin = async (sql: string) => { const c = new pg.Client({ connectionString: server }); await c.connect(); try { await c.query(sql); } finally { await c.end(); } };
  await admin(`CREATE DATABASE ${name}`); t.after(() => admin(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`));
  url.pathname = `/${name}`; return url.href;
}

interface Decision { status: string; receiptId?: string; reviewId?: string; revision?: string; taskId?: string; reason?: string }
interface Recibo { receiptId: string; stage: string; said: string; approvedBy: string | null; principal: string; taskId: string; claims: { status: string; outcome: string | null }[]; cause: unknown; reconciled: { outcome: string; by: string } | null }
export async function escena(t: Prueba, options: { databaseUrl?: string; env?: Record<string, string>; app?: Parameters<typeof createApp>[2] } = {}) {
  entorno(t, options.env);
  const dir = mkdtempSync(join(tmpdir(), "agntia-tienda-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const proveedor = new Proveedor(dir), h = await arrancar({ ...(options.databaseUrl ? { databaseUrl: options.databaseUrl } : {}), ...(options.app ? { app: options.app } : {}) });
  t.after(() => h.cerrar());
  await proveedor.instala(h.server);
  const at = new Date().toISOString();
  for (const T of Object.values(EMPRESAS)) {
    await h.db.put(`${T}:${T}`, "capability-bundles", { id: "active", tenantId: T, version: 1, capabilityIds: [ENVIAR] });
    await h.db.put(`${T}:${T}`, "agent-roles", { id: ROL, name: "R", sops: [PROCESO], active: true, allowedTools: [ENVIAR], permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: at, updatedAt: at });
  }
  const publica = (e: Empresa, procedure: object = procedimiento()) => h.json<{ done: boolean }>(e, "/api/operations/procedures", { method: "POST", body: { procedure, confirm: true } });
  await publica("a"); await publica("b");
  const pide = (e: Empresa, key = "pedido-0001", pedido = `de ${e}`, version = 1) => h.json<Decision>(e, "/api/operations", { method: "POST", body: { schemaVersion: 2, id: "p1", surface: "prueba",
    rationale: "Enviar el pedido", target: { kind: "sop", sopId: PROCESO, version }, input: { pedido }, evidence: [], idempotencyKey: key, executorRoleId: ROL } });
  const decide = (e: Empresa, d: Decision, decision = "approve") => h.pedir(e, `/api/operations/reviews/${d.reviewId}/decide`, { method: "POST", body: { revision: d.revision, decision } });
  const aprueba = async (e: Empresa, d: Decision) => { const r = await decide(e, d); assert.equal(r.status, 200, await r.clone().text()); const said = await r.json() as Decision; assert.equal(said.status, "accepted", JSON.stringify(said)); return said as Required<Decision>; };
  const recibo = (e: Empresa, id: string) => h.json<Recibo>(e, `/api/operations/receipts/${id}`);
  const tarea = (e: Empresa, id: string) => h.db.get<AgentTask>(`${EMPRESAS[e]}:${h.ownerId}`, "tasks", id);
  /** Da vueltas al trabajador hasta que la tarea acabe. Caduca antes la reserva del que murió, como haría el tiempo. */
  const trabaja = async (e: Empresa, id: string, server = h.server) => {
    for (let i = 0; i < 12; i++) {
      await server.agent.worker.tick();
      const task = await tarea(e, id);
      if (task && ["succeeded", "failed", "cancelled"].includes(task.status)) return task;
      if (task?.status === "running" && Date.parse(task.leaseUntil ?? "") > Date.now()) await new Promise((go) => setTimeout(go, 250));
    }
    return tarea(e, id);
  };
  const memoria = h.server.agent.cognitionV2!;
  const alDia = async () => { for (const T of Object.values(EMPRESAS)) for (let i = 0; i < 40; i++) {
    const more = await runInTenantScope({ tenantId: T, actorId: "cognition-worker" }, async () => [await memoria.projector.tick(T), await memoria.kernelReceipts.tick(T), await memoria.receiptMemories.tick(T)]);
    if (!more.some(Boolean)) break; } };
  /** Lo que quien contesta tiene delante al preguntarle por el pedido. */
  const recuerda = async (e: Empresa) => {
    await alDia(); const T = EMPRESAS[e], who = await memoria.identity(T, h.ownerId, h.ownerId, "chat");
    return runInTenantScope({ tenantId: T, actorId: h.ownerId }, async () => (await memoria.context.prepared(who, "¿enviaste el pedido?")).segments.map((s) => s.text).join("\n"));
  };
  return { h, dir, proveedor, publica, pide, decide, aprueba, recibo, tarea, trabaja, alDia, recuerda, memoria };
}
/** Otro servidor sobre la misma base, como al reiniciar o al tener dos. */
export async function otroServidor(t: Prueba, databaseUrl: string, proveedor: Proveedor): Promise<{ db: Store; server: Arnes["server"]; cerrar(): Promise<void> }> {
  const dir = mkdtempSync(join(tmpdir(), "agntia-otro-")), db = await createStore({ databaseUrl }), server = await createApp(db, testConfig({ dataDir: dir }));
  await proveedor.instala(server); let open = true;
  const cerrar = async () => { if (!open) return; open = false; await server.agent.stop(); await db.close(); rmSync(dir, { recursive: true, force: true }); };
  t.after(cerrar); return { db, server, cerrar };
}
