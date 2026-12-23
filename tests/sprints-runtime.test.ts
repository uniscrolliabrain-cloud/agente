// SPRINT_RUNTIME_V1 - pruebas de N1-N4: modelos gratis/DeepSeek, informe,
// recuerdo con ámbito por profesional, ficha y horario de sprints.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { SPRINTS_KIND, type Sprint, type SprintPlan } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { runSprintJson, resetSprintModelState, sprintFreeExhausted } from "../apps/server/src/engine/agents/personas/sprint-model.ts";
import { checkSprintReport, fitSprintReport, parseSprintReport, renderSprintReportText, type SprintReport } from "../apps/server/src/engine/agents/personas/sprint-report.ts";
import { VIVIDO_KIND, listSprintMemories, markVividoSprintOnChat, renderMemories, saveSprintMemory, sprintMemoryId, type SprintMemory } from "../apps/server/src/engine/agents/personas/professional-memories.ts";
import { checkSprintStep, readSprintContext, saveSprintResult } from "../apps/server/src/engine/agents/personas/sprint-runtime.ts";
import { SPRINT_SOP, SPRINT_SOP_ID, ensureSprintSop, isSprintTask } from "../apps/server/src/engine/agents/personas/sprint-sop.ts";
import { dueSprints, sprintRuntimeEnabled } from "../apps/server/src/engine/agents/personas/sprint-schedule.ts";
import { buildDossier, renderDossier } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import type { AgentTask } from "../packages/domain/src/agent.ts";

const ENV = { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_API_KEY: "clave-de-prueba", FAST_LLM_MODEL: "x/y" } as NodeJS.ProcessEnv;
const REPORT: SprintReport = {
  resumen: "Resumen del sprint listo para revisar.",
  hallazgos: ["Hay diez oportunidades guardadas."],
  entregables: [{ nombre: "Guion", contenido: "Contenido del entregable." }],
  propuestas: ["Decidir el siguiente paso comercial."],
  falta: ["Datos de facturación del mes."],
};

function response(status: number, body: unknown): Response {
  return { ok: status >= 200 && status < 300, status, text: async () => (typeof body === "string" ? body : JSON.stringify(body)) } as unknown as Response;
}
const completion = (content: string) => response(200, { choices: [{ message: { content } }] });

test("N1 modelos de sprint: gratis falla o da JSON inválido y entra DeepSeek; si el gratis agota su tope diario, pasa directo a DeepSeek", async () => {
  resetSprintModelState();
  const seen: string[] = [];
  const fetchFallback = (async (_url: string, init: RequestInit) => {
    const model = JSON.parse(String(init.body)).model as string;
    seen.push(model);
    if (model.includes(":free")) return response(429, { error: "free-models-per-day rate limit" });
    return completion(JSON.stringify(REPORT));
  }) as typeof fetch;
  const first = await runSprintJson({ ...{ system: "s", user: "u" }, parse: parseSprintReport, env: ENV, fetchImpl: fetchFallback });
  assert.equal(first.model, "deepseek/deepseek-v4.1-flash-1214");
  assert.deepEqual(first.value, REPORT);
  assert.deepEqual(seen, ["z-ai/glm-5.3:free", "deepseek/deepseek-v4.1-flash-1214"]);
  assert.equal(sprintFreeExhausted(), true, "el tope diario del gratis queda marcado en el proceso");

  // La llamada siguiente no vuelve a intentar el gratis ese día.
  const second = await runSprintJson({ ...{ system: "s", user: "u" }, parse: parseSprintReport, env: ENV, fetchImpl: fetchFallback });
  assert.equal(second.model, "deepseek/deepseek-v4.1-flash-1214");
  assert.deepEqual(seen, ["z-ai/glm-5.3:free", "deepseek/deepseek-v4.1-flash-1214", "deepseek/deepseek-v4.1-flash-1214"]);

  // JSON inválido del gratis también pasa a DeepSeek; si fallan los dos, la tarea falla.
  resetSprintModelState();
  const tried: string[] = [];
  const fetchInvalid = (async (_url: string, init: RequestInit) => {
    const model = JSON.parse(String(init.body)).model as string;
    tried.push(model);
    if (model.includes(":free")) return completion("esto no es json");
    return completion(JSON.stringify(REPORT));
  }) as typeof fetch;
  const third = await runSprintJson({ system: "s", user: "u", parse: parseSprintReport, env: ENV, fetchImpl: fetchInvalid });
  assert.equal(third.model, "deepseek/deepseek-v4.1-flash-1214");
  assert.equal(sprintFreeExhausted(), false, "un JSON inválido no agota el tope diario");

  resetSprintModelState();
  const fetchBothFail = (async () => response(500, { error: "caído" })) as typeof fetch;
  await assert.rejects(
    runSprintJson({ system: "s", user: "u", parse: parseSprintReport, env: ENV, fetchImpl: fetchBothFail }),
    /SPRINT_MODEL_FAILED/,
  );
});

test("N1 informe: esquema estricto, topes y sin afirmar acciones externas", () => {
  assert.deepEqual(checkSprintReport(REPORT), REPORT);
  assert.throws(() => parseSprintReport({ ...REPORT, resumen: "x".repeat(401) }), /SPRINT_REPORT_INVALID/);
  assert.throws(() => checkSprintReport({ ...REPORT, resumen: "He enviado el correo al cliente." }), /SPRINT_REPORT_ACTION_CLAIM/);
  assert.throws(() => checkSprintReport({ ...REPORT, propuestas: ["Se publicó el anuncio."] }), /SPRINT_REPORT_ACTION_CLAIM/);
  // Frases normales de un informe y el texto de un borrador no son afirmaciones.
  for (const frase of ["Que Juan contacte con tres clínicas", "Cobramos 300 € al mes", "Conviene que se publique el martes", "El ayuntamiento publicó las ayudas"])
    assert.doesNotThrow(() => checkSprintReport({ ...REPORT, propuestas: [frase] }), frase);
  assert.doesNotThrow(() => checkSprintReport({ ...REPORT, entregables: [{ nombre: "Mensaje", contenido: "Hola, te he enviado la propuesta." }] }));
  // Pasarse de largo recorta; no pierde el sprint.
  assert.equal(parseSprintReport(fitSprintReport({ ...REPORT, resumen: "x".repeat(900) })).resumen.length, 400);
  // Una negación no es una afirmación de acción.
  assert.doesNotThrow(() => checkSprintReport({ ...REPORT, resumen: "No se ha enviado ningún correo; queda como propuesta." }));
  const counts = checkSprintStep({ preparar: REPORT });
  assert.deepEqual(counts.cifras, { hallazgos: 1, entregables: 1, propuestas: 1, falta: 1 });
  assert.match(renderSprintReportText(REPORT), /Propuestas para el fundador/);
  assert.equal(SPRINT_SOP.id, SPRINT_SOP_ID);
  assert.deepEqual(SPRINT_SOP.steps.map((s) => s.tool), ["sprint_context", "sprint_model", "sprint_check", "sprint_model", "sprint_save"]);
  assert.equal(SPRINT_SOP.steps.find((s) => s.id === "revisar")?.required, false);
});

test("N1/N3 ejecución: reunir lee el plan y las dependencias; guardar deja artefacto y un solo recuerdo por sprint y día", async () => {
  const db = await createStore();
  try {
    const owner = "u-sprint";
    const day = "2026-12-25";
    const plan: SprintPlan = {
      id: "marcos", start: day, revision: "r1", importedAt: "2026-12-23T10:00:00.000Z",
      sprints: [
        { id: "M-01-1", day: 1, time: "08:00", minutes: 50, title: "Elegir sector", objective: "Elegir un sector concreto.", sops: [], needs: [], produces: ["Sector"], handoffs: ["Pedro"], missing: "falta validar precios" },
        { id: "M-01-2", day: 1, time: "09:00", minutes: 50, title: "Primer contacto", objective: "Preparar el primer contacto.", sops: [], needs: [{ what: "Sector", from: "tuyo, M-01-1" }, { what: "Web", from: "Pedro, P-01-1" }], produces: [], handoffs: [], missing: "" },
      ],
    };
    await db.put(owner, SPRINTS_KIND, plan);
    await ensureSprintSop(db, owner);
    const task = { id: "t-sprint-1", tenantId: "ten", title: "Sprint", prompt: "", input: { sopId: SPRINT_SOP_ID, person: "marcos", sprintId: "M-01-2", day }, state: {}, assignedBy: owner } as unknown as AgentTask;
    const context = await readSprintContext(db, owner, task);
    assert.equal(context.piel.person, "marcos");
    assert.equal(context.contexto.sprint.id, "M-01-2");
    // La dependencia del propio profesional se resuelve si ya hay recuerdo; la ajena que falta se declara.
    assert.ok(context.falta.some((f) => f.includes("Web (Pedro, P-01-1)")));

    const artifactCalls: string[] = [];
    const service = {
      artifact: async (_owner: string, _task: AgentTask, _kind: "report", title: string, _summary: string, data: Record<string, unknown>, key?: string) => {
        artifactCalls.push(`${title}:${key}`);
        return { id: "art-" + title.length };
      },
    };
    const results = {
      reunir: context,
      preparar: REPORT,
      comprobar: checkSprintStep({ preparar: REPORT }),
      revisar: { ...REPORT, resumen: "Resumen revisado del sprint." },
    };
    const saved = await saveSprintResult(service, db, owner, task, results);
    assert.equal(saved.reviewed, true);
    assert.equal(saved.summary, "Resumen revisado del sprint.");
    assert.equal(artifactCalls.length, 1);
    // Repetir guardar no duplica recuerdo ni artefacto.
    const again = await saveSprintResult(service, db, owner, task, results);
    assert.equal(again.memoryId, saved.memoryId);
    assert.equal(artifactCalls.length, 1);
    const memories = await listSprintMemories(db, owner, "marcos");
    assert.equal(memories.length, 1);
    assert.equal(memories[0]!.id, sprintMemoryId("marcos", "M-01-2", day));
    assert.equal(memories[0]!.origin, "sprint");
    assert.equal(memories[0]!.reviewed, true);
    assert.deepEqual(memories[0]!.proposals, REPORT.propuestas);

    // El recuerdo de Marcos no lo encuentra Pedro.
    assert.equal((await listSprintMemories(db, owner, "pedro")).length, 0);
    const dossierPedro = await buildDossier(db as never, { get: () => undefined } as never, { tenantId: "ten", owner }, "pedro", "sig", new Date(2026, 11, 25, 12));
    const saidPedro = renderDossier(dossierPedro, new Date(2026, 11, 25, 12), "¿Qué has preparado hoy?").flat().join("");
    assert.doesNotMatch(saidPedro, /Primer contacto/);
    // Marcos lo cuenta como suyo y la pregunta trae la versión completa.
    const dossierMarcos = await buildDossier(db as never, { get: () => undefined } as never, { tenantId: "ten", owner }, "marcos", "sig", new Date(2026, 11, 25, 12));
    const saidMarcos = renderDossier(dossierMarcos, new Date(2026, 11, 25, 12), "¿Qué has preparado hoy?").flat().join("");
    assert.match(saidMarcos, /Recuerdos de tus sprints/);
    assert.match(saidMarcos, /lo has hecho tú/);
    assert.match(saidMarcos, /Resumen revisado del sprint/);
    assert.match(saidMarcos, /Contenido del entregable/);
    // LAIA recuerda solo el resumen del equipo, sin entregables completos.
    await db.put(owner, SPRINTS_KIND, { ...plan, id: "laia" });
    const dossierLaia = await buildDossier(db as never, { get: () => undefined } as never, { tenantId: "ten", owner }, "laia", "sig", new Date(2026, 11, 25, 12));
    const saidLaia = renderDossier(dossierLaia, new Date(2026, 11, 25, 12), "Dame un informe general").flat().join("");
    assert.match(saidLaia, /sprints del equipo/);
    assert.match(saidLaia, /Resumen revisado del sprint/);
    assert.doesNotMatch(saidLaia, /Contenido del entregable/);

    // Un sprint fallido no deja recuerdo: no se llama a guardar.
    assert.equal((await listSprintMemories(db, owner, "marcos")).length, 1);
  } finally {
    await db.close();
  }
});

test("N3 guardar dos veces el mismo recuerdo no lo duplica", async () => {
  const db = await createStore();
  try {
    const memory: SprintMemory = {
      id: sprintMemoryId("pedro", "P-01-1", "2026-12-25"), person: "pedro", sprintId: "P-01-1", origin: "sprint",
      day: "2026-12-25", at: "2026-12-25T12:00:00.000Z", title: "Web", summary: "Hecho.", proposals: [], missing: [],
      artifactId: "a", taskId: "t", reviewed: false,
    };
    assert.equal((await saveSprintMemory(db, "u", memory)).created, true);
    assert.equal((await saveSprintMemory(db, "u", { ...memory, summary: "Otro" })).created, false);
    assert.equal((await listSprintMemories(db, "u", "pedro")).length, 1);
    assert.equal((await listSprintMemories(db, "u", "pedro"))[0]!.summary, "Hecho.");
    const rendered = renderMemories([memory], "2026-12-25", "¿qué has preparado hoy?").join("\n");
    assert.match(rendered, /Recuerdos de tus sprints/);
  } finally {
    await db.close();
  }
});

function planOf(id: string, sprints: Sprint[], start = "2026-12-25"): SprintPlan {
  return { id, start, revision: "r", importedAt: "2026-12-23T10:00:00.000Z", sprints };
}
const sp = (id: string, time: string, day = 1, needs: Sprint["needs"] = []): Sprint => ({
  id, day, time, minutes: 50, title: id, objective: "objetivo", sops: [], needs, produces: [], handoffs: [], missing: "",
});

test("N2 horario: apagado por defecto, filtro por profesional, jornada de hoy, hora pasada y dependencias primero", () => {
  assert.equal(sprintRuntimeEnabled({ SPRINTS_RUNTIME: "" }).size, 0);
  assert.deepEqual([...sprintRuntimeEnabled({ SPRINTS_RUNTIME: "marcos" })], ["marcos"]);
  assert.equal(sprintRuntimeEnabled({ SPRINTS_RUNTIME: "todos" }).size, 7);
  const plans = [
    { tenantId: "agntia", owner: "u1", plan: planOf("marcos", [
      sp("M-01-2", "10:00"), sp("M-01-1", "08:00", 1, []), sp("M-01-3", "12:00"),
      sp("M-02-1", "08:00", 2),
    ]) },
    { tenantId: "agntia", owner: "u1", plan: planOf("pedro", [
      sp("P-01-1", "09:00", 1, [{ what: "Sector", from: "Marcos, M-01-2" }]),
    ]) },
  ];
  const now = new Date(2026, 11, 25, 10, 30);
  assert.deepEqual(dueSprints(plans, now, { SPRINTS_RUNTIME: "" }), []);
  const due = dueSprints(plans, now, { SPRINTS_RUNTIME: "marcos,pedro" });
  assert.deepEqual(due.map((d) => d.sprint.id).sort(), ["M-01-1", "M-01-2", "P-01-1"]);
  const ordered = due.map((d) => d.sprint.id);
  assert.ok(ordered.indexOf("M-01-2") < ordered.indexOf("P-01-1"), "primero el sprint que otro necesita");
  assert.ok(due.every((d) => d.day === "2026-12-25"));
  // La jornada 2 no toca hoy aunque su hora ya pasara en otro día distinto.
  const dueTomorrow = dueSprints(plans, new Date(2026, 11, 25, 23, 59), { SPRINTS_RUNTIME: "marcos" });
  assert.ok(dueTomorrow.some((d) => d.sprint.id === "M-01-3"));
  assert.ok(!dueTomorrow.some((d) => d.sprint.id === "M-02-1"));
  // Días pasados no se recuperan en bloque.
  assert.deepEqual(dueSprints(plans, new Date(2026, 11, 26, 12, 0), { SPRINTS_RUNTIME: "marcos" }).map((d) => d.sprint.id), ["M-02-1"]);
});

test("N2/N1 tarea de sprint marcada y guardada en el ámbito de empresa con su SOP nativo", async () => {
  const db = await createStore();
  try {
    const records = new TenantScopedStore(db, async () => "agntia");
    await runInTenantScope({ tenantId: "agntia", actorId: "u1" }, async () => {
      await ensureSprintSop(records, "u1");
      const sop = await records.get<typeof SPRINT_SOP>("u1", "sops", SPRINT_SOP_ID);
      assert.equal(sop?.id, SPRINT_SOP_ID);
      // El recuerdo es privado por profesional dentro de la empresa.
      await saveSprintMemory(records, "u1", {
        id: sprintMemoryId("marcos", "M-01-1", "2026-12-25"), person: "marcos", sprintId: "M-01-1", origin: "sprint",
        day: "2026-12-25", at: "2026-12-25T12:00:00.000Z", title: "Elegir sector", summary: "Hecho.", proposals: [], missing: [],
        artifactId: "a", taskId: "t", reviewed: true,
      });
      assert.equal((await listSprintMemories(records, "u1", "marcos")).length, 1);
      assert.equal((await listSprintMemories(records, "u1", "pedro")).length, 0);
    });
  } finally {
    await db.close();
  }
});

test("el sprint trabaja con los clientes y Mi Empresa de verdad, y hablar de él no toca la tarea en marcha", async () => {
  const db = await createStore();
  try {
    const records = new TenantScopedStore(db, async () => "agntia"), at = "2026-12-25T08:00:00.000Z";
    await runInTenantScope({ tenantId: "agntia", actorId: "u1" }, async () => {
      await records.put("u1", SPRINTS_KIND, { id: "marcos", start: "2026-12-25", revision: "r", importedAt: at,
        sprints: [{ id: "M-01-1", day: 1, time: "08:00", minutes: 50, title: "Elegir sector", objective: "Elegir.", sops: [], needs: [], produces: [], handoffs: [], missing: "" }] } as SprintPlan);
      await records.put("pipeline", "leads", { id: "l1", ref: "l1", tenantId: "agntia", placeId: "p1", name: "Clínica", address: "Telde", acceptedAt: at, updatedAt: at } as never);
      await records.put("agntia", "company-briefs", { id: "current", tenantId: "agntia", stamp: "1", preparedAt: at,
        pages: [{ id: "x-01", title: "A quién vendemos", area: "x", version: 1, answers: [{ q: "", a: "Clínicas dentales." }], pending: [] }] });
      const task = { id: "t", tenantId: "agntia", kind: "sop", status: "running", title: "Sprint M-01-1: Elegir sector", input: { sopId: SPRINT_SOP_ID, person: "marcos", sprintId: "M-01-1", day: "2026-12-25", sprint: { sprintId: "M-01-1" } },
        state: { sopStepIndex: 3, sprint: { person: "marcos", sprintId: "M-01-1", day: "2026-12-25" } } } as unknown as AgentTask;
      const { contexto } = await readSprintContext(records, "u1", task);
      assert.equal(contexto.empresa.oportunidades, 1);
      assert.deepEqual(contexto.empresa.cuaderno, ["A quién vendemos: Clínicas dentales."]);

      await records.put("u1", "tasks", task);
      assert.equal(await markVividoSprintOnChat(records, "u1", "marcos", "¿Qué tal el día?"), 0);
      assert.equal(await markVividoSprintOnChat(records, "u1", "pedro", "¿Cómo va el M-01-1?"), 0);
      assert.equal(await markVividoSprintOnChat(records, "u1", "marcos", "¿Cómo va el M-01-1?"), 1);
      assert.deepEqual((await records.get<AgentTask>("u1", "tasks", "t"))!.state, task.state);
      assert.ok(await records.get("u1", VIVIDO_KIND, sprintMemoryId("marcos", "M-01-1", "2026-12-25")));
      const saved = await saveSprintResult({ artifact: async () => ({ id: "a" }) }, records, "u1", task,
        { reunir: { piel: { person: "marcos", titulo: "Elegir sector" }, contexto: { sprint: { id: "M-01-1" } } }, preparar: REPORT });
      assert.equal((await listSprintMemories(records, "u1")).find((m) => m.id === saved.memoryId)?.origin, "vivido");
    });
  } finally { await db.close(); }
});
