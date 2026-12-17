// Evidencia de 01-EVALUACION.md. No forma parte de la suite.
// Para repetirla: copiar a tests/ y ejecutar
//   CASES="[[9,10]]" npx tsx --import ./tests/setup.ts --test --test-reporter=spec tests/medicion-consultas.ts
// CASES: [turnos previos, tarjetas]. RTT: ms simulados por viaje. PASS=2: experimento de reutilizacion.
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { EventType, type BaseEvent } from "@ag-ui/core";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { testConfig } from "./helpers/config.ts";
import { CognitionV2Runtime } from "../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { record } from "./fixtures/cognition-v2/record.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { agentPersonaSchema, agentStatsSchema } from "../packages/domain/src/agent-persona.ts";
const RTT = Number(process.env.RTT ?? "0");
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
async function scenario(turns: number, cards: number) {
  const db = await createStore();
  await installCognitionV2(db);
  const memberships = new TenantService(db, testConfig()); await memberships.addMembership("alice", "A", "member");
  await db.put("system", "users", { id: "alice", data: { active: true } });
  const registry = new PersonaRegistry();
  registry.register("A", agentPersonaSchema.parse({ id: "laia", displayName: "Laia", role: "Asistente", personality: { tone: "Claro" }, capabilities: { scope: "x", domains: [] } }),
    agentStatsSchema.parse({ archetype: "assistant" }), { enabled: true, owners: ["alice"], sopIds: [] });
  let n = 0, on = false, atModel = 0, stamps: Record<string, number> = {};
  const shapes = new Map<string, number>();
  const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, { stream: async (_r, _p, _l, _s, emit) => {
    atModel = n;
    emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "r", delta: "Respuesta" }); return "Respuesta"; } });
  runtime.personaRegistry = registry;
  const identity = await runtime.identity("A", "alice", "alice", "chat");
  for (let i = 0; i < cards; i++) { const r = record("A", "alice", "card-" + i); r.visibility.policyRevision = identity.policyRevision; await runtime.context.projections.apply(r, "1"); }
  const raw = (db as any).database, q = raw.query, tx = raw.transaction;
  const hit = async (sql: string) => { if (on) { n++; const s = sql.replace(/\s+/g, " ").slice(0, 95); shapes.set(s, (shapes.get(s) ?? 0) + 1); if (RTT) await sleep(RTT); } };
  raw.query = async (s: string, p: unknown[]) => { await hit(s); return q(s, p); };
  raw.transaction = async (fn: any) => { await hit("BEGIN"); const v = await tx((c: any) => fn({ ...c, query: async (s: string, p: unknown[]) => { await hit(s); return c.query(s, p); } })); await hit("COMMIT"); return v; };
  const stage: Record<string, number> = {};
  const wrap = (o: any, k: string, name: string) => { const f = o[k].bind(o); o[k] = async (...a: any[]) => { const b = n; try { return await f(...a); } finally { if (on) stage[name] = (stage[name] ?? 0) + n - b; } }; };
  wrap(runtime.humanTurns, "recentCompleted", "historial"); wrap(runtime.humanTurns, "admit", "admision"); wrap(runtime.context, "prepared", "snapshot"); wrap(runtime.ledger, "reserveRendered", "reserva tarjetas"); wrap(runtime.prompts, "record", "registro prompt"); wrap(runtime.codeWork, "read", "code work"); wrap(runtime.businessReceipts, "readTurn", "recibos negocio");
  if (process.env.PASS) {
    const ctx = runtime.context as any;
    const inPass = (o: any, k: string) => { const f = o[k].bind(o); o[k] = async (...a: any[]) => { const v = await ctx.singlePass(() => f(...a)); await ctx.assertAuthorized(identity); return v; }; };
    const memoRevoked = runtime.context.projections as any; const rv = memoRevoked.revoked.bind(memoRevoked);
    if (process.env.PASS === "2") memoRevoked.revoked = (t: string, id: string) => ctx.once("rev:" + t + ":" + id, () => rv(t, id));
    inPass(runtime.humanTurns, "recentCompleted"); inPass(runtime.ledger, "reserveRendered"); inPass(runtime.context, "prepared"); inPass(runtime.businessReceipts, "readTurn"); inPass(runtime.codeWork, "read"); inPass(runtime.prompts, "record");
  }
  const chat = () => new Promise<{ first: number; total: number; q1: number; qt: number; type: string }>((res, rej) => {
    const t0 = performance.now(); let first = 0, q1 = 0, last = "";
    runInTenantScope({ tenantId: "A", actorId: "alice" }, () => runtime.chat("alice", { threadId: "t", runId: randomUUID(), state: { personaId: "laia" }, context: [], tools: [], forwardedProps: {}, messages: [{ id: randomUUID(), role: "user", content: "Hola, revisa los leads de Tenerife " + randomUUID() }] }))
      .subscribe({ next: (e: BaseEvent) => { last = e.type; if (e.type === EventType.TEXT_MESSAGE_CONTENT && !first) { first = performance.now() - t0; q1 = n; } }, error: rej, complete: () => res({ first, total: performance.now() - t0, q1, qt: n, type: last }) });
  });
  for (let i = 0; i < turns; i++) await chat();
  on = true; n = 0;
  const r = await chat(); on = false;
  console.log(JSON.stringify({ turnosPrevios: turns, tarjetas: cards, RTT, consultasHastaModelo: atModel, hastaPrimeraPalabra: r.q1, total: r.qt, msPrimera: Math.round(r.first), msTotal: Math.round(r.total), fin: r.type, porEtapa: stage }));
  if (process.env.SHAPES) console.log([...shapes].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([s, c]) => c + "  " + s).join("\n"));
  await db.close();
}
test("bench", { timeout: 600000 }, async () => { for (const [t, c] of JSON.parse(process.env.CASES ?? "[[0,0],[0,10],[3,10],[9,10]]")) await scenario(t, c); });
