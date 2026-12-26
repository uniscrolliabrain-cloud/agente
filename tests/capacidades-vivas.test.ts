// CAPACIDADES_VIVAS_V1 - lo que se ofrece para ejecutar, se puede ejecutar.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { capabilityCensus, POR_OTRA_VIA } from "../apps/server/src/engine/observation/capabilities.ts";
import { EN_FICHAS, ejecutoresDeFichas } from "../apps/server/src/fichas-capacidades.ts";
import { Fichas, type QuienEs } from "../apps/server/src/fichas.ts";
import { MODULOS } from "../packages/domain/src/fichas.ts";
import { testConfig } from "./helpers/config.ts";

test("cada capacidad registrada tiene quien la ejecute", { timeout: 50_000 }, async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "vivas-")), db = await createStore({ dataDir: join(dataDir, "db") }), server = await createApp(db, testConfig({ dataDir }));
  t.after(async () => { await server.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const all = await server.agent.capabilities.list(), sin = all.filter((c) => !server.agent.toolExecutors.has(c.id) && !POR_OTRA_VIA.has(c.id)).map((c) => c.id);
  assert.deepEqual(sin, [], "capacidades huérfanas"); assert.deepEqual((await capabilityCensus())!.withoutExecutor, []);
  for (const id of Object.keys(EN_FICHAS)) assert.ok(all.some((c) => c.id === id), `${id} ya no está en el catálogo`);
  const sop = await readFile(new URL("../apps/server/src/engine/sop-executor.ts", import.meta.url), "utf8");
  for (const c of all.filter((c) => c.kind === "tool" && POR_OTRA_VIA.has(c.id))) assert.match(sop, new RegExp(`(?:case |tool ?=== ?)"${c.id}"`), `${c.id} no la hace ningún paso`);
  assert.equal((await server.agent.capabilities.get("purchase.request"))!.sideEffects[0]!.kind, "write"); assert.match((await server.agent.capabilities.get("purchase.list"))!.description, /Compras/);
});

test("los estados que ponen existen y las hace el agente con los permisos de la persona", async (t) => {
  for (const [id, at] of Object.entries(EN_FICHAS)) if (at.estado) assert.ok(MODULOS[at.modulo].estados.includes(at.estado), id);
  const db = await createStore(); t.after(() => db.close());
  const tdb = new TenantScopedStore(db, async () => "A"), fichas = new Fichas(tdb, async () => {});
  const quien: QuienEs = async (id) => id === "nadie" ? null : { id, nombre: id, dirige: id === "alicia" };
  const run = ejecutoresDeFichas(() => fichas, () => quien);
  const haz = async (id: string, inputs: Record<string, unknown>, owner = "alicia", key: string = randomUUID()) => await run.get(id)!.run({ tenantId: "A", owner, actorId: owner, roleId: "agntia-marcos", role: "agent", requestId: "r" } as never, id, inputs, { key } as never) as { hay: number; fichas: { id: string; nombre: string; estado: string }[]; outcome: string; value: { id: string; estado: string } };
  const una = await haz("purchase.request", { nombre: "Dos portátiles", datos: { importe: 1800 } }, "alicia", "k1"); assert.equal(una.outcome, "confirmed"); assert.equal(una.value.estado, "Por aprobar");
  assert.equal((await haz("purchase.request", { nombre: "Dos portátiles", datos: { importe: 1800 } }, "alicia", "k1")).value.id, una.value.id, "repetir la orden no crea otra");
  assert.equal((await haz("purchase.list", { texto: "portatiles" })).hay, 1);
  const rechaza = (what: Promise<unknown>, why: RegExp) => assert.rejects(what, (e: Error & { outcome?: string }) => why.test(e.message) && e.outcome === "rejected_before_dispatch");
  await rechaza(haz("purchase.receive", { id: una.value.id }), /aprobarla quien dirige/);
  await rechaza(haz("treasury.list_transactions", {}, "eva"), /quien dirige/); await rechaza(haz("purchase.list", {}, "nadie"), /SIN_ACCESO/); await rechaza(haz("purchase.request", { titulo: "x" }), /INPUT_INVALID/);
  const a = await haz("crm.upsert_lead", { nombre: "Hotel Sol" }), b = await haz("crm.upsert_lead", { nombre: "hotel sol", datos: { telefono: "600000000" } });
  assert.equal(a.value.id, b.value.id); assert.equal((await haz("clientes.cartera", {})).hay, 1);
  assert.equal((await haz("crm.move_stage", { id: a.value.id, estado: "Cliente" })).value.estado, "Cliente");
});
