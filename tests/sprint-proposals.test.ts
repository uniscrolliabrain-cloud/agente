// SPRINTS_PROPUESTOS_V1 - el profesional propone; solo la persona guarda, y se puede deshacer.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { SPRINTS_KIND, type Sprint, type SprintPlan } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { agendaIdOf, editedPlans, sprintToolset, type SprintProposal } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { professionalRoutes } from "../apps/server/src/professional-routes.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

process.env.SPRINTS_RUNTIME = "todos"; // SPRINTS_ARCHIVADOS_V1 - aquí se prueban encendidos.

const sprint = (id: string, time: string, title: string, more: Partial<Sprint> = {}): Sprint =>
  ({ id, day: 1, time, minutes: 50, title, objective: `Objetivo de ${title}`, sops: ["revisar-pipeline"], needs: [], produces: [], handoffs: [], missing: "", ...more });
const scope = { tenantId: "empresa-a", actorId: "ana" };

test("proponer no cambia nada, guardar actualiza plan y agenda, y deshacer lo devuelve", { timeout: 60000 }, async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "propuestas-"));
  const base = await createStore({ dataDir: dir });
  t.after(async () => { await base.close(); await rm(dir, { recursive: true, force: true }); });
  const db = new TenantScopedStore(base, async () => scope.tenantId);
  const within = <T>(work: () => Promise<T>, s = scope) => runInTenantScope(s, work);
  const plan = () => within(() => db.get<SprintPlan>("ana", SPRINTS_KIND, "marcos")) as Promise<SprintPlan>;
  const agenda = (ref: string) => within(() => db.get<{ title: string; time: string; date: string; done: string[] }>("ana", AGENDA_KIND, agendaIdOf(scope.tenantId, ref)));
  await within(async () => {
    const plans: SprintPlan[] = [
      { id: "marcos", start: "2026-12-25", revision: "r1", importedAt: "2026-12-23T10:00:00.000Z", sprints: [sprint("M-01-1", "08:00", "Uno"), sprint("M-01-2", "09:00", "Dos"), sprint("M-01-3", "10:00", "Tres")] },
      { id: "pedro", start: "2026-12-25", revision: "r1", importedAt: "2026-12-23T10:00:00.000Z", sprints: [sprint("P-01-1", "12:00", "Web", { needs: [{ what: "Lista", from: "Marcos, M-01-2" }] })] },
    ];
    for (const p of plans) await db.put("ana", SPRINTS_KIND, p);
    for (const s of plans[0]!.sprints) await db.put("ana", AGENDA_KIND, { id: agendaIdOf(scope.tenantId, s.id), person: "marcos", title: s.title, date: "2026-12-25", time: s.time, minutes: 50, category: "Sprint", priority: "media", repeat: "no", done: s.id === "M-01-2" ? ["2026-12-25"] : [], version: 1 });
  });
  const signal = new AbortController().signal;
  const tools = async (persona: string, thread = "t1") => (await sprintToolset(db, scope, "ana", thread, signal, persona))!;
  const run = async (persona: string, name: string, args: unknown, thread = "t1") => (await tools(persona, thread)).tools.find((x) => x.name === name)!.execute(args) as Promise<Record<string, unknown>>;
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 500) as 500));
  app.use("*", (c, next) => { const owner = c.req.header("x-owner") ?? "ana"; c.set("owner", owner); c.set("ctx", { tenantId: scope.tenantId }); return runInTenantScope({ tenantId: scope.tenantId, actorId: owner }, () => next()); });
  app.route("/", professionalRoutes(db, { get: () => undefined, canStartWork: () => ({ allowed: false }) } as never));
  const pending = async (thread = "t1", owner = "ana") => (await (await app.request(`/propuestas?conversacion=${thread}`, { headers: { "x-owner": owner } })).json() as { proposals: SprintProposal[] }).proposals;
  const decide = (id: string, what: string, owner = "ana") => app.request(`/propuestas/${id}/${what}`, { method: "POST", headers: { "x-owner": owner } });

  assert.equal(((await run("agntia-marcos", "read_sprints", { dia: 1 })).sprints as Sprint[]).length, 3);
  const before = await plan();
  const asked = { motivo: "Sobra uno", cambios: [
    { accion: "cambiar", sprint: "M-01-1", hora: "08:30", titulo: "Elegir sector" }, { accion: "quitar", sprint: "M-01-2" },
    { accion: "crear", dia: 1, hora: "12:00", minutos: 45, titulo: "Cerrar", objetivo: "Dejarlo listo", necesita: [{ que: "Precio", de: "Antonio" }] }] };
  const said = await run("agntia-marcos", "propose_sprint_changes", asked);
  assert.equal(said.cambios, 3);
  assert.deepEqual(said.afecta_a, ["Pedro"], "avisa a quién contaba con lo que se quita");
  assert.deepEqual(await plan(), before, "proponer no toca el plan");
  assert.equal((await agenda("M-01-1"))!.title, "Uno");

  const [card] = await pending();
  assert.deepEqual([card!.status, card!.changes.map((c) => c.after?.id ?? null)], ["pending", ["M-01-1", null, "M-01-4"]]);
  assert.deepEqual([await pending("t1", "otra"), await pending("t2")], [[], []], "ni otra persona ni otra conversación la ven");
  assert.equal((await decide(card!.id, "guardar", "otra")).status, 404);

  assert.equal((await decide(card!.id, "guardar")).status, 200);
  assert.equal((await decide(card!.id, "guardar")).status, 200, "un doble toque no la aplica dos veces");
  const after = await plan();
  assert.deepEqual(after.sprints.map((s) => [s.id, s.time, s.title]), [["M-01-1", "08:30", "Elegir sector"], ["M-01-3", "10:00", "Tres"], ["M-01-4", "12:00", "Cerrar"]]);
  assert.deepEqual([after.revision, after.sprints[0]!.sops], ["r1", ["revisar-pipeline"]], "lo que no se cambia se conserva");
  assert.deepEqual([(await agenda("M-01-1"))!.time, await agenda("M-01-2"), (await agenda("M-01-4"))!.date], ["08:30", null, "2026-12-25"]);

  assert.equal((await decide(card!.id, "deshacer")).status, 200);
  assert.deepEqual((await plan()).sprints, before.sprints);
  assert.deepEqual([(await agenda("M-01-1"))!.title, (await agenda("M-01-2"))!.done, await agenda("M-01-4")], ["Uno", ["2026-12-25"], null]);

  // Volver a cargar las fichas no pisa lo que la persona guardó.
  assert.equal((await within(() => editedPlans(db, "ana"))).size, 0, "deshecho no cuenta como cambio");

  // La nueva sustituye a la anterior; una que ya no encaja con el plan no se guarda a medias.
  await run("agntia-marcos", "propose_sprint_changes", { cambios: [{ accion: "cambiar", sprint: "M-01-3", titulo: "Primera idea" }] });
  const [first] = await pending();
  const clash = await run("agntia-marcos", "propose_sprint_changes", { cambios: [{ accion: "cambiar", sprint: "M-01-1", minutos: 90 }, { accion: "cambiar", sprint: "M-01-3", titulo: "Segunda idea" }] });
  assert.equal((clash.avisos as string[]).length, 1, "avisa si dos se pisan");
  const [second, ...rest] = await pending();
  assert.equal(rest.length, 0);
  assert.equal((await decide(first!.id, "guardar")).status, 409);
  await run("agntia-laia", "propose_sprint_changes", { profesional: "marcos", cambios: [{ accion: "cambiar", sprint: "M-01-3", titulo: "De LAIA" }] }, "laia");
  assert.equal((await decide((await pending("laia"))[0]!.id, "guardar")).status, 200);
  assert.equal((await decide(second!.id, "guardar")).status, 409);
  assert.deepEqual([...await within(() => editedPlans(db, "ana"))], ["marcos"]);
  assert.deepEqual((await plan()).sprints.map((s) => [s.title, s.minutes]), [["Uno", 50], ["Dos", 50], ["De LAIA", 50]]);
  assert.equal((await pending())[0]!.status, "pending", "sigue sin decidir");
  assert.equal((await decide(second!.id, "descartar")).status, 200);
  assert.equal((await pending()).length, 0);

  assert.match(String((await run("agntia-marcos", "propose_sprint_changes", { profesional: "pedro", cambios: asked.cambios })).error), /tu propio plan/);
  assert.match(String((await run("agntia-marcos", "propose_sprint_changes", { cambios: [{ accion: "cambiar", sprint: "M-09-9", titulo: "X" }] })).error), /No existe/);
  assert.match(String((await run("agntia-marcos", "propose_sprint_changes", { cambios: [{ accion: "crear", titulo: "X" }] })).error), /necesita/);
  assert.match(String((await run("agntia-marcos", "propose_sprint_changes", { cambios: [{ accion: "cambiar", sprint: "M-01-1", hora: "9" }] })).error), /09:30/);
  assert.equal(await sprintToolset(db, scope, "ana", "t1", signal, "persona-ajena"), null);
  assert.equal(await sprintToolset(db, { ...scope, actorId: "otra" }, "otra", "t1", signal, "agntia-marcos"), null, "sin plan no hay herramienta");
});
