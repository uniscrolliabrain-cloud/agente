// T-8 - las doce situaciones, sobre PostgreSQL desechable, con dos empresas y un proveedor de mentira.
// En todas se mira lo mismo: cuántos efectos hubo, qué dice el recibo, qué recuerda quien contesta y si la otra empresa vio algo.
//   CIRCUITO_TEST_POSTGRES_URL=postgresql://postgres@127.0.0.1:55432/postgres
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { runBackup } from "../../apps/server/src/backup.ts";
import { restoreBackup } from "../../apps/server/src/backup-restore.ts";
import { TRANSVERSAL_FLAGS } from "../../packages/domain/src/transversal.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";
import { busCensus } from "../../apps/server/src/engine/observation/circuit.ts";
import { recoverNotifications } from "../../apps/server/src/engine/events/consumers/notifications.ts";
import { loHizo } from "../../apps/server/src/lo-hizo.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { recuerdaZona, zonaDe } from "../../apps/server/src/zona.ts";
import { EMPRESAS, type Empresa } from "../capacidades/harness.ts";
import { baseNueva, ENTORNO, escena, otroServidor, procedimiento, PROCESO, ROL } from "./escena.ts";

const URL_PG = process.env.CIRCUITO_TEST_POSTGRES_URL, conf = { skip: !URL_PG && "necesita PostgreSQL", timeout: 90_000 };
type T = Parameters<typeof baseNueva>[0];
type E = Awaited<ReturnType<typeof escena>>;
async function nueva(t: T, env: Record<string, string> = {}) { const databaseUrl = await baseNueva(t, URL_PG!); return { databaseUrl, ...await escena(t, { databaseUrl, env }) }; }
/** Lo que se mira siempre. `b` no ha pedido nada, así que no puede tener ni saber nada. */
async function mira(s: E, id: string, espera: { efectos: number; recibo: string; recuerda: RegExp }) {
  assert.equal(s.proveedor.llamadas("a").length, espera.efectos, "efectos");
  assert.equal((await s.recibo("a", id)).stage, espera.recibo, "recibo");
  assert.match(await s.recuerda("a"), espera.recuerda, "memoria");
  await otraNoVe(s, id);
}
async function otraNoVe(s: E, id: string) {
  assert.equal(s.proveedor.llamadas("b").length, 0);
  assert.equal((await s.h.pedir("b", `/api/operations/receipts/${id}`)).status, 404);
  assert.doesNotMatch(await s.recuerda("b"), /Enviar el pedido/);
  assert.deepEqual((await s.h.json<{ items: unknown[] }>("b", "/api/operations/reviews")).items, []);
}
function hijo(databaseUrl: string, dir: string, ...args: string[]) {
  return new Promise<{ signal: string | null; code: number | null; err: string }>((resolve) => {
    const child = spawn(process.execPath, ["--import", "tsx", new URL("./hijo.ts", import.meta.url).pathname, databaseUrl, dir, ...args], { env: { ...process.env, ...ENTORNO }, stdio: ["ignore", "ignore", "pipe"] });
    let err = ""; child.stderr.on("data", (x) => { err += x; });
    child.on("exit", (code, signal) => resolve({ signal, code, err: err.slice(-2000) }));
  });
}
const mantiene = (server: { agent: unknown }) => (server.agent as { maintain(): Promise<void> }).maintain();
const muerto = (r: Awaited<ReturnType<typeof hijo>>) => assert.equal(r.signal, "SIGKILL", r.err);

test("1. dos empresas a la vez, con los mismos identificadores", conf, async (t) => {
  const s = await nueva(t); await s.publica("b", procedimiento(2, "Mandar la remesa"));
  const [a, b] = await Promise.all([s.pide("a"), s.pide("b", "pedido-0001", "de b", 2)]);
  const [ta, tb] = await Promise.all([s.aprueba("a", a), s.aprueba("b", b)]);
  await Promise.all([s.trabaja("a", ta.taskId), s.trabaja("b", tb.taskId)]);
  for (const [e, id] of [["a", ta.receiptId], ["b", tb.receiptId]] as const) {
    assert.deepEqual(s.proveedor.llamadas(e).map((x) => x.pedido), [`de ${e}`]);
    assert.equal((await s.recibo(e, id)).stage, "confirmed");
  }
  assert.notEqual(ta.receiptId, tb.receiptId);
  assert.equal((await s.h.pedir("b", `/api/operations/receipts/${ta.receiptId}`)).status, 404); assert.equal((await s.h.pedir("a", `/api/operations/receipts/${tb.receiptId}`)).status, 404);
  const ra = await s.recuerda("a"), rb = await s.recuerda("b");
  assert.match(ra, /«Enviar el pedido».*consta la confirmación/); assert.doesNotMatch(ra, /remesa/);
  assert.match(rb, /«Mandar la remesa».*consta la confirmación/); assert.doesNotMatch(rb, /Enviar el pedido/);
});

for (const donde of ["antes-de-soltar", "despues-del-si"]) test(`2. muere el proceso tras aprobar y antes de empezar (${donde})`, conf, async (t) => {
  const s = await nueva(t), d = await s.pide("a"), path = `/api/operations/reviews/${d.reviewId}/decide`, body = JSON.stringify({ revision: d.revision, decision: "approve" });
  muerto(await hijo(s.databaseUrl, s.dir, donde, s.h.tokens.a, path, body));
  assert.equal(s.proveedor.llamadas().length, 0);
  // Arranca otro: lo de siempre al encender, y la persona vuelve a pulsar si no vio la respuesta.
  await s.h.db.recoverInterruptedActions(); await s.h.server.agent.recoverInterruptedTasks();
  const ok = await s.aprueba("a", d); await s.trabaja("a", ok.taskId);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "confirmed", recuerda: /consta la confirmación/ });
});

test("3. muere después de llamar al proveedor y antes de guardar", conf, async (t) => {
  const s = await nueva(t), ok = await s.aprueba("a", await s.pide("a"));
  s.proveedor.modo("muere"); muerto(await hijo(s.databaseUrl, s.dir, "trabaja")); s.proveedor.modo("confirma");
  assert.equal(s.proveedor.llamadas("a").length, 1);
  await s.h.db.recoverInterruptedActions(); await s.h.server.agent.recoverInterruptedTasks();
  await s.trabaja("a", ok.taskId);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "uncertain", recuerda: /No se sabe si «Enviar el pedido» llegó a hacerse/ });
});

test("4. el proveedor no contesta y luego resulta que sí lo hizo", conf, async (t) => {
  const s = await nueva(t), ok = await s.aprueba("a", await s.pide("a"));
  s.proveedor.modo("calla"); await s.trabaja("a", ok.taskId); s.proveedor.modo("confirma"); await s.trabaja("a", ok.taskId);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "uncertain", recuerda: /No se sabe si/ });
  const aclara = (outcome: string, e: Empresa = "a") => s.h.pedir(e, `/api/operations/receipts/${ok.receiptId}/reconcile`, { method: "POST", body: { outcome } });
  assert.equal((await aclara("executed", "b")).status, 404);
  assert.deepEqual((await Promise.all([aclara("executed"), aclara("executed")])).map((r) => r.status).filter((x) => x !== 200 && x !== 409), []);
  assert.equal((await aclara("not_executed")).status, 409, "no se puede decir lo contrario después");
  await s.trabaja("a", ok.taskId);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "reconciled_executed", recuerda: /una persona comprobó que «Enviar el pedido» sí se hizo/ });
});

test("5. dos trabajadores cogen lo mismo", conf, async (t) => {
  const s = await nueva(t), otro = await otroServidor(t, s.databaseUrl, s.proveedor), ok = await s.aprueba("a", await s.pide("a"));
  s.proveedor.modo("espera");
  await Promise.all([s.h.server.agent.worker.tick(), otro.server.agent.worker.tick(), s.h.server.agent.worker.tick(), otro.server.agent.worker.tick()]);
  await Promise.all([s.trabaja("a", ok.taskId), s.trabaja("a", ok.taskId, otro.server)]);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "confirmed", recuerda: /consta la confirmación/ });
});

test("6. la misma petición llega dos veces, y el sí también", conf, async (t) => {
  const s = await nueva(t), [uno, dos] = await Promise.all([s.pide("a"), s.pide("a")]);
  assert.deepEqual(uno, dos);
  const said = await Promise.all([s.decide("a", uno), s.decide("a", dos)]); assert.ok(said.some((r) => r.status === 200));
  const ok = await s.aprueba("a", uno); await s.trabaja("a", ok.taskId); await s.aprueba("a", uno); await s.trabaja("a", ok.taskId);
  assert.equal((await s.h.db.list(`${EMPRESAS.a}:${s.h.ownerId}`, "tasks")).length, 1);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "confirmed", recuerda: /consta la confirmación/ });
  const distinto = await s.h.pedir("a", "/api/operations", { method: "POST", body: { schemaVersion: 2, id: "p1", surface: "prueba", rationale: "Enviar el pedido", target: { kind: "sop", sopId: PROCESO, version: 1 }, input: { pedido: "otro" }, evidence: [], idempotencyKey: "pedido-0001", executorRoleId: ROL } });
  assert.equal(distinto.status, 409, "la misma clave con otra cosa dentro no cuela");
});

for (const [que, quita] of Object.entries({
  procedimiento: (s: E) => s.h.json("a", `/api/operations/procedures/${PROCESO}/retire`, { method: "POST", body: { confirm: true } }),
  permiso: async (s: E) => { const o = `${EMPRESAS.a}:${EMPRESAS.a}`; await s.h.db.put(o, "agent-roles", { ...(await s.h.db.get<{ id: string }>(o, "agent-roles", ROL))!, allowedTools: [], sops: [] }); },
})) test(`7. se retira el ${que} entre el sí y la ejecución`, conf, async (t) => {
  const s = await nueva(t), ok = await s.aprueba("a", await s.pide("a"));
  await quita(s); const task = await s.trabaja("a", ok.taskId);
  assert.equal(task?.status, "failed"); assert.match(task?.error ?? "", /OPERATION_PROCEDURE_RETIRED/);
  await mira(s, ok.receiptId, { efectos: 0, recibo: "no_effect", recuerda: /no salió bien/ });
});

test("8. la persona causa baja con trabajo aprobado, y al volver no arranca solo", conf, async (t) => {
  const s = await nueva(t), T = EMPRESAS.a, fija = await s.aprueba("a", await s.pide("a", "del-dueno-01"));
  await s.h.json("a", "/api/company/members", { method: "POST", body: { email: "ines@circuito.local", name: "Inés", password: "contrasena-larga-9", role: "admin" } });
  const login = async () => ((await (await s.h.server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "ines@circuito.local", password: "contrasena-larga-9" }) })).json()) as { token: string }).token;
  const ines = { Authorization: `Bearer ${await login()}` }, user = (await s.h.server.users.getByEmail("ines@circuito.local"))!;
  const d = await (await s.h.pedir("a", "/api/operations", { method: "POST", headers: ines, body: { schemaVersion: 2, id: "p1", surface: "prueba", rationale: "Enviar", target: { kind: "sop", sopId: PROCESO, version: 1 }, input: { pedido: "de Inés" }, evidence: [], idempotencyKey: "de-ines-0001", executorRoleId: ROL } })).json() as never;
  const ok = await s.aprueba("a", d), tenants = s.h.server.agent.tenantService!, suya = `${T}:${user.id}`;
  Object.assign(tenants, { strict: true }); // Como en el servidor de verdad.
  await tenants.removeMembership(user.id, T);
  for (const path of ["/api/operations/reviews", `/api/operations/receipts/${ok.receiptId}`]) assert.ok([401, 403, 404].includes((await s.h.pedir("a", path, { headers: { ...ines, "X-Tenant-Id": T } })).status), path);
  await s.trabaja("a", fija.taskId); await mantiene(s.h.server);
  assert.deepEqual(s.proveedor.llamadas("a").map((x) => x.pedido), ["de a"], "sale lo de quien sigue, no lo suyo");
  assert.equal((await s.h.db.get<{ status: string }>(suya, "tasks", ok.taskId))?.status, "cancelled");
  await tenants.addMembership(user.id, T, "admin"); await s.h.server.agent.worker.tick(); await mantiene(s.h.server);
  assert.equal(s.proveedor.llamadas("a").length, 1, "si vuelve, lo de antes no sale solo");
  assert.equal((await s.recibo("a", ok.receiptId)).stage, "no_effect");
  await otraNoVe(s, ok.receiptId);
});

test("9. un evento llega repetido, desordenado o con hueco", conf, async (t) => {
  const s = await nueva(t), T = EMPRESAS.a, ok = await s.aprueba("a", await s.pide("a")); await s.trabaja("a", ok.taskId);
  const journal = () => s.h.db.rawQuery<{ sequence: string; event_id: string; event: { type: string; owner: string } }>("SELECT sequence,event_id,event FROM cognition_v2_events WHERE tenant=$1 ORDER BY sequence", [T]);
  const antes = await journal(), hecho = antes.find((x) => x.event.type === "task.completed")!;
  await runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, async () => s.memoria.sink.write((await s.h.server.agent.db.get(s.h.ownerId, "system-events", hecho.event_id))!));
  assert.equal((await journal()).length, antes.length, "repetido: no entra dos veces");
  // Hueco: falta uno en medio. El lector se para y lo dice; no salta ni recuerda lo de después.
  const falta = antes[antes.length - 2]!; await s.h.db.rawQuery("DELETE FROM cognition_v2_events WHERE tenant=$1 AND sequence=$2", [T, falta.sequence]);
  const lee = () => runInTenantScope({ tenantId: T, actorId: "w" }, () => s.memoria.projector.tick(T));
  await assert.rejects(async () => { for (let i = 0; i < 40; i++) if (!await lee()) return; }, /PROJECTION_JOURNAL_GAP/);
  const bus = await busCensus(s.h.db, T); assert.ok((bus.consumers.find((c) => c.consumer === "cognitive-v2.1")?.lag ?? 0) >= 2, "y su retraso se ve");
  // Llega tarde, en su sitio: sigue por orden y cuenta cada cosa una vez.
  await s.h.db.rawQuery("INSERT INTO cognition_v2_events(tenant,sequence,event_id,event) VALUES($1,$2,$3,$4::jsonb)", [T, falta.sequence, falta.event_id, JSON.stringify(falta.event)]);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "confirmed", recuerda: /consta la confirmación/ });
  assert.equal(((await s.recuerda("a")).match(/consta la confirmación/g) ?? []).length, 1);
});

test("10. cae el proyector y se recupera sin repetir efectos hacia fuera", conf, async (t) => {
  const s = await nueva(t), T = EMPRESAS.a, ok = await s.aprueba("a", await s.pide("a")); await s.trabaja("a", ok.taskId);
  // Cae a mitad: lo que llevaba no se guarda a medias.
  const real = s.memoria.memories.fromEvent.bind(s.memoria.memories);
  let caidas = 0; s.memoria.memories.fromEvent = async (...args: Parameters<typeof real>) => { if (caidas++ < 1) throw Error("se cae"); return real(...args); };
  for (let i = 0; i < 5; i++) await runInTenantScope({ tenantId: T, actorId: "w" }, async () => { await s.memoria.projector.tick(T); await s.memoria.receiptMemories.tick(T); }).catch(() => 0);
  assert.ok(caidas >= 1, "se cayó de verdad"); await s.h.db.rawQuery("UPDATE cognition_v2_inbox SET next_at=NULL WHERE status='retry'");
  const otro = await otroServidor(t, s.databaseUrl, s.proveedor), m = otro.server.agent.cognitionV2!;
  await Promise.all([m, m, s.memoria].map((x) => runInTenantScope({ tenantId: T, actorId: "w" }, async () => { for (let i = 0; i < 20; i++) { await x.projector.tick(T); await x.receiptMemories.tick(T).catch(() => 0); } })));
  for (let i = 0; i < 2; i++) await recoverNotifications(otro.server.agent.db as never, otro.server.bus, T);
  await mantiene(otro.server); await s.trabaja("a", ok.taskId);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "confirmed", recuerda: /consta la confirmación/ });
  assert.equal(((await s.recuerda("a")).match(/consta la confirmación/g) ?? []).length, 1);
  const notas = (await s.h.db.list<{ id: string }>(`${T}:${s.h.ownerId}`, "notifications")).map((n) => n.id); assert.equal(new Set(notas).size, notas.length);
});

test("11. «Borrar y olvidar» durante un repaso de eventos", conf, async (t) => {
  const s = await nueva(t), T = EMPRESAS.a, yo = <X>(fn: () => Promise<X>) => runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, fn);
  const ok = await s.aprueba("a", await s.pide("a")); await s.trabaja("a", ok.taskId);
  await s.h.json("a", "/api/privacidad", { method: "PUT", body: { olvidar: true } });
  for (let i = 0; i < 15; i++) await yo(() => loHizo(s.h.server.bus, s.h.ownerId)({ app: "Agenda", agente: "Marcos", que: `apuntó «cilantro ${i}»` }));
  const lee = async () => { for (let i = 0; i < 20; i++) await runInTenantScope({ tenantId: T, actorId: "w" }, async () => { await s.memoria.projector.tick(T); await s.memoria.receiptMemories.tick(T); }).catch(() => 0); };
  await Promise.all([lee(), s.h.json("a", "/api/privacidad/olvidar-todo", { method: "POST", body: { seguro: true } })]);
  await s.h.db.rawQuery("UPDATE cognition_v2_inbox SET next_at=NULL WHERE status='retry'"); await lee(); await s.alDia();
  // Y releyendo todo desde el principio tampoco vuelve.
  await s.h.db.rawQuery("UPDATE cognition_v2_cursors SET sequence=0 WHERE tenant=$1 AND consumer='receipt-memory-v1'", [T]); await s.h.db.rawQuery("DELETE FROM cognition_v2_inbox WHERE tenant=$1 AND consumer='receipt-memory-v1'", [T]); await s.alDia();
  assert.doesNotMatch(await s.recuerda("a"), /cilantro/);
  for (const { t: name } of await s.h.db.rawQuery<{ t: string }>("SELECT table_name AS t FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'"))
    assert.equal((await s.h.db.rawQuery<{ n: string }>(`SELECT count(*)::text AS n FROM "${name}" x WHERE to_jsonb(x)::text ILIKE '%cilantro%'`))[0]!.n, "0", name);
  assert.equal(s.proveedor.llamadas("a").length, 1); assert.equal((await s.recibo("a", ok.receiptId)).stage, "confirmed", "lo hecho sigue constando: no es un chat");
  await otraNoVe(s, ok.receiptId);
});

test("12. se restaura una copia, y un encargo a otra persona conserva autor, empresa y zona horaria", conf, async (t) => {
  const s = await nueva(t, { [TRANSVERSAL_FLAGS.master]: "1", [TRANSVERSAL_FLAGS.tenants]: EMPRESAS.a }), T = EMPRESAS.a, ok = await s.aprueba("a", await s.pide("a"));
  await s.h.json("a", "/api/company/members", { method: "POST", body: { email: "ines@circuito.local", name: "Inés", password: "contrasena-larga-9", role: "member" } });
  const ines = (await s.h.server.users.getByEmail("ines@circuito.local"))!;
  await runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, () => recuerdaZona(s.h.server.agent.db, s.h.ownerId, "America/Bogota"));
  const puertos = s.memoria.transversal!.ports, yo: CognitiveIdentity = await s.memoria.identity(T, s.h.ownerId, s.h.ownerId, "chat");
  const encargo = await runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, () => puertos.errands.propose(yo, { threadId: "hilo", originRunId: "turno", from: { kind: "home" }, assignee: { kind: "human", actorId: ines.id }, instruction: "Llama a la tienda", bridge: null } as never));
  await s.trabaja("a", ok.taskId);
  const root = await mkdtemp(join(tmpdir(), "agntia-copia-")); t.after(() => rm(root, { recursive: true, force: true }));
  const destino = await baseNueva(t, URL_PG!, "agntia_restore");
  await mkdir(join(root, "origen"));
  await runBackup({ sourceDir: join(root, "origen"), outDir: join(root, "copia"), databaseUrl: s.databaseUrl });
  await restoreBackup({ from: join(root, "copia"), to: join(root, "vuelta"), databaseUrl: destino });
  const otro = await otroServidor(t, destino, s.proveedor), m = otro.server.agent.cognitionV2!;
  const vuelto = await runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, async () => m.transversal!.ports.errands.listForThread(await m.identity(T, s.h.ownerId, s.h.ownerId, "chat"), "hilo"));
  assert.deepEqual(vuelto.map((x) => [x.errandId, x.requestedBy, x.tenantId, x.assignee, x.instruction]), [[encargo.errandId, s.h.ownerId, T, { kind: "human", actorId: ines.id }, "Llama a la tienda"]]);
  const cartas = await runInTenantScope({ tenantId: T, actorId: ines.id }, async () => m.transversal!.ports.humans.inbox(await m.identity(T, ines.id, ines.id, "chat"), 10));
  assert.deepEqual(cartas.map((x) => [x.fromActorId, x.tenantId, x.text]), [[s.h.ownerId, T, "Llama a la tienda"]]);
  assert.equal(await runInTenantScope({ tenantId: T, actorId: s.h.ownerId }, () => zonaDe(otro.server.agent.db, s.h.ownerId)), "America/Bogota");
  // Arrancar la copia no vuelve a mandar lo que ya se mandó.
  await otro.db.recoverInterruptedActions(); for (let i = 0; i < 4; i++) await otro.server.agent.worker.tick(); await mantiene(otro.server);
  assert.equal(s.proveedor.llamadas("a").length, 1);
  const r = await otro.server.app.request(`/api/operations/receipts/${ok.receiptId}`, { headers: { Authorization: `Bearer ${s.h.tokens.a}` } }); assert.equal(((await r.json()) as { stage: string }).stage, "confirmed");
  assert.equal((await otro.server.app.request(`/api/operations/receipts/${ok.receiptId}`, { headers: { Authorization: `Bearer ${s.h.tokens.b}` } })).status, 404);
  await mira(s, ok.receiptId, { efectos: 1, recibo: "confirmed", recuerda: /consta la confirmación/ });
});
