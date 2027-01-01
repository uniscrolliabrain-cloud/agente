// SOP_CATALOGO_N10_V1 - prueba general de las 109 recetas de la empresa.
// Estática: ids únicos, estructura de receta buena, relevo real, referencias
// {{...}} que existen, pasos en allowedTools, herramientas del motor v1,
// cuentas con calculate y salidas al exterior solo como propuesta.
// Dinámica: cada receta corre entera por HTTP con datos de ejemplo y modelo
// simulado; un dato obligatorio ausente falla con FALTA_DATO.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
import { comprobarEstructura, LEGACY_EXACTAS } from "./sops-reglas.ts";
import { ejecutarMitad, MUESTRAS } from "./sops-muestras.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar } from "./harness.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

const HERRAMIENTAS_V1 = new Set([
  "read_mail_thread", "read_workspace", "import_pdf", "inspect_pdf", "fill_pdf",
  "prepare_email", "prepare_event", "read_web", "save_artifact", "ask_user",
  "computer_command", "query_business", "recall_memory", "llm_generate",
  "transition_entity", "code_run", "code_await", "calculate", "capability",
]);

const CON_CALCULO = [
  "preparar-campana", "leer-resultados-campana", "resumen-negocio", "revisar-pipeline",
  "recordar-pago-vencido", "conciliacion-mensual", "calcular-presupuesto", "preparar-factura",
  "salud-cliente", "cierre-semanal", "negociar-condiciones", "cambio-de-alcance",
  "prevision-caja", "revisar-gastos", "rentabilidad-cliente", "revisar-precios",
  "coste-herramientas", "briefing-del-dia",
];

const refsDe = (value: unknown, out: string[] = []): string[] => {
  if (typeof value === "string") {
    for (const m of value.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g)) out.push(m[1]!.trim());
  } else if (Array.isArray(value)) value.forEach((v) => refsDe(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => refsDe(v, out));
  return out;
};

test("N10: catálogo de 109 recetas con estructura, relevo, referencias y herramientas válidas", () => {
  assert.equal(agencySops.length, 109, "el catálogo tiene 109 recetas");
  const ids = new Set(agencySops.map((sop) => sop.id));
  assert.equal(ids.size, 109, "los identificadores son únicos");
  for (const sop of agencySops) {
    comprobarEstructura(sop, ids, true);
    const inputs = new Set(sop.inputs.map((input) => input.name));
    const vistos = new Set<string>();
    for (const step of sop.steps) {
      assert.ok(HERRAMIENTAS_V1.has(step.tool), `${sop.id}/${step.id}: herramienta desconocida ${step.tool}`);
      assert.ok(sop.allowedTools.includes(step.tool), `${sop.id}/${step.id}: fuera de allowedTools`);
      for (const ref of refsDe([step.params, (step as { when?: unknown }).when])) {
        const [root, field] = ref.split(".");
        if (root === "input") assert.ok(inputs.has(field ?? ""), `${sop.id}/${step.id}: input no declarado «${ref}»`);
        else if (root === "state") continue;
        else assert.ok(vistos.has(root ?? ""), `${sop.id}/${step.id}: referencia a paso inexistente o posterior «${ref}»`);
      }
      if (step.tool === "llm_generate") {
        const instruction = String((step.params as { instruction?: string }).instruction ?? "");
        assert.match(instruction, /No afirmes que se envió, publicó o cobró nada/, `${sop.id}/${step.id}: falta la prohibición de afirmar envío, publicación o cobro`);
      }
      if (step.tool === "prepare_email" || step.tool === "prepare_event") {
        // Lo que verá un cliente y pasa por el modelo lleva paso de revisión.
        if (sop.steps.some((s) => s.tool === "llm_generate")) {
          assert.ok(sop.steps.some((s) => s.id.startsWith("revis")), `${sop.id}: salida externa sin revisión`);
        }
      }
      vistos.add(step.id);
    }
    // Lo que sale hacia fuera es propuesta: prepare_email y prepare_event no envían por sí solos.
    for (const step of sop.steps.filter((s) => s.tool === "prepare_email")) {
      assert.ok(Array.isArray((step.params as { to?: unknown }).to), `${sop.id}/${step.id}: prepare_email sin destinatario`);
    }
  }
  for (const id of CON_CALCULO) {
    const sop = agencySops.find((s) => s.id === id);
    assert.ok(sop, `existe ${id}`);
    assert.ok(sop.steps.some((step) => step.tool === "calculate"), `${id}: debería calcular con calculate`);
  }
  // Todas las recetas tienen datos de ejemplo para ejecutarlas enteras.
  for (const sop of agencySops) {
    const muestra = MUESTRAS[sop.id];
    assert.ok(muestra, `hay muestra para ${sop.id}`);
    for (const input of sop.inputs) {
      if (input.required === false) continue;
      assert.ok(input.name in muestra!, `la muestra de ${sop.id} incluye el input obligatorio ${input.name}`);
    }
  }
  assert.equal(Object.keys(MUESTRAS).length, 109);
});

test("N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado (primera mitad)", (t) => ejecutarMitad(t, 1));

test("N10: investigar-leads arranca por su trabajador tipado y pide fichas aceptadas si no las hay", async (t) => {
  await modelFixture(t, () => ({ chunks: ["no debería llamarse"] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  const sop = agencySops.find((s) => s.id === "investigar-leads");
  assert.ok(sop);
  await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
  await h.db.put(`empresa-a:${h.ownerId}`, "agent-roles", { id: "marcos", name: "Marcos", active: true, sops: ["investigar-leads"] });
  const task = await h.json<AgentTask>("a", "/api/sops/investigar-leads/run", {
    method: "POST",
    body: { input: { leadRefs: ["ficha-1"] }, idempotencyKey: "catalogo:investigar-leads" },
  });
  await h.server.agent.worker.tick();
  const detalle = await h.json<{ task: AgentTask & { error?: string; question?: string }; artifacts: unknown[] }>("a", `/api/agent/tasks/${task.id}`);
  assert.equal(detalle.task.status, "waiting_input", detalle.task.error ?? "");
  assert.match(String((detalle.task as { question?: string }).question ?? detalle.task.state?.question ?? ""), /fichas aceptadas/i);
});

test("N10: un dato obligatorio ausente falla con FALTA_DATO sin gastar modelo", async (t) => {
  const modelo = await modelFixture(t, () => ({ chunks: ["no debería llamarse"] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  for (const id of ["preparar-campana", "negociar-condiciones", "preparar-factura", "preparar-contrato"]) {
    const sop = agencySops.find((s) => s.id === id);
    assert.ok(sop);
    await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
    const task = await h.json<AgentTask>("a", `/api/sops/${id}/run`, {
      method: "POST",
      body: { input: {}, idempotencyKey: `falta:${id}` },
    });
    await h.server.agent.worker.tick();
    const detalle = await h.json<{ task: AgentTask & { error?: string }; artifacts: unknown[] }>("a", `/api/agent/tasks/${task.id}`);
    assert.equal(detalle.task.status, "failed", `${id} falla sin datos`);
    assert.match(detalle.task.error ?? "", /FALTA_DATO/, `${id} explica el dato que falta`);
    assert.equal(detalle.artifacts.length, 0);
  }
  assert.equal(modelo.requests.length, 0);
});
