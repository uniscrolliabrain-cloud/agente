// MI_EMPRESA_VIVA_V1 - lo contado en Mi Empresa llega a los agentes: lo justo, al propietario y sin inventar.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { companyCategories, companyExercise } from "../packages/domain/src/company-exercises.ts";
import { createStore } from "../apps/server/src/db.ts";
import { FOCUS, NOTEBOOK_KIND, companyPage, prepareCompanyBrief, readCompanyBrief, renderCompanyBrief } from "../apps/server/src/engine/agents/personas/company-brief.ts";
import { KnowledgePreparation } from "../apps/server/src/engine/cognition/v2/knowledge.ts";

const page = (id: string, version: number, ...answers: string[]) => ({ id, tenantId: "uno", version, updatedAt: "", updatedBy: "x",
  blocks: [{ id: "guide-intro", kind: "text", text: "Guía propia" }, ...answers.flatMap((a, i) => [{ id: `guide-question-${i}`, kind: "heading", text: `¿Pregunta ${i}?` }, { id: `guide-answer-${i}`, kind: "text", text: a }])] });

test("catálogo: 64 ejercicios y cada foco existe", () => {
  assert.equal(companyCategories.flatMap((c) => c.exercises).length, 64);
  for (const id of Object.values(FOCUS).flat()) assert.ok(companyExercise(id), id);
});

test("una pregunta sin contestar queda pendiente, no como dato", () => {
  const p = companyPage(page("procesos-04", 2, "Escuchamos primero.", ""))!;
  assert.deepEqual([p.title, p.answers.at(-1), p.pending], ["Ventas y scripts", { q: "¿Pregunta 0?", a: "Escuchamos primero." }, ["¿Pregunta 1?"]]);
  assert.equal(companyPage(page("otra-09", 1, "x")), null);
});

test("se prepara una vez, cambia con el cuaderno, viaja lo justo y solo lo lee el propietario", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "empresa-")), db = await createStore({ dataDir: join(root, "db") });
  t.after(async () => { await db.close(); await rm(root, { recursive: true, force: true }); });
  const put = (p: ReturnType<typeof page>) => db.put("uno:uno", NOTEBOOK_KIND, p);
  await prepareCompanyBrief(db, "uno", new Date(1)); assert.equal(await readCompanyBrief(db, "uno"), null);
  await put(page("identidad-01", 1, "Ayudamos a negocios locales. " + "a".repeat(900)));
  await put(page("procesos-04", 1, "La visita gratuita abre la venta. " + "b".repeat(3000)));
  await put(page("recursos-03", 1, "El presupuesto anual es topacio."));
  for (const c of companyCategories) for (const e of c.exercises.slice(4, 8)) await put(page(e.id, 1, "Relleno cobalto " + "c".repeat(2000)));
  await prepareCompanyBrief(db, "uno", new Date(2)); await prepareCompanyBrief(db, "uno", new Date(3));
  const brief = (await readCompanyBrief(db, "uno"))!;
  assert.equal(brief.preparedAt, new Date(2).toISOString(), "sin cambios no se reescribe");
  assert.equal(await readCompanyBrief(db, "dos"), null);
  const idle = renderCompanyBrief(brief, "marcos", "Buenos días");
  assert.equal(idle.length, 1); assert.match(idle[0]!, /Ayudamos a negocios locales/); assert.ok(idle[0]!.length < 420);
  const asked = renderCompanyBrief(brief, "marcos", "¿Cómo hacemos las ventas?");
  assert.match(asked[0]!, /La visita gratuita/); assert.doesNotMatch(asked[0]!, /topacio/);
  assert.match(renderCompanyBrief(brief, "marcos", "¿Qué presupuesto hay?")[0]!, /topacio/, "sabe también lo de otras áreas");
  for (const q of ["Buenos días", "¿Cómo hacemos las ventas?", "cobalto relleno ventas presupuesto clientes equipo"]) assert.ok(renderCompanyBrief(brief, "laia", q)[0]!.length < 2200, q);
  await put(page("relaciones-02", 1, "", "")); await put(page("recursos-03", 2, "El presupuesto anual es jade."));
  await prepareCompanyBrief(db, "uno", new Date(4));
  const next = (await readCompanyBrief(db, "uno"))!;
  assert.match(renderCompanyBrief(next, "antonio", "¿Qué presupuesto hay?")[0]!, /jade/);
  assert.match(renderCompanyBrief(next, "marcos", "Estoy en Mi Empresa, ejercicio X (relaciones-02).\n\nAyúdame")[0]!, /"pendiente":\["¿Pregunta 0\?"/);
  const role = { value: "owner" };
  const knowledge = new KnowledgePreparation({ db, memberships: { findMembership: async () => ({ role: role.value }) } } as never, {} as never, {} as never, {} as never);
  assert.ok(await knowledge.company({ tenantId: "uno", owner: "o" }));
  role.value = "member"; assert.equal(await knowledge.company({ tenantId: "uno", owner: "o" }), null);
});
