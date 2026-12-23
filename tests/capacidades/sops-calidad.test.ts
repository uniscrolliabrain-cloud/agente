// SOP_RECETAS_CALIDAD_V1 - comprobaciones estáticas de "cómo es una receta buena".
// Se aplican a las recetas de agencia y, desde N10, a todo el catálogo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";

export const APARTADOS = ["Para qué sirve:", "Cuándo se usa:", "Datos de entrada:", "Relevo:"] as const;

/** Las tres recetas históricas con prueba que exige un único paso de modelo y datos exactos. */
export const LEGACY_EXACTAS = new Set(["revisar-pipeline", "follow-up-3-dias", "conciliacion-mensual"]);

export function comprobarEstructura(sop: SOP, ids: Set<string>, estrictoRelevo = true) {
  const where = `receta ${sop.id}`;
  for (const apartado of APARTADOS) assert.ok(sop.description.includes(apartado), `${where}: falta «${apartado}» en la descripción`);
  assert.ok(sop.description.includes("no envía, no publica y no cobra"), `${where}: falta el aviso de propuesta`);
  // Relevo: los identificadores citados deben existir en el catálogo.
  const relevo = sop.description.split("Relevo:")[1]?.split("\n")[0] ?? "";
  for (const trozo of relevo.replace(/^[^r]*recibe de /, "").split(" y alimenta a ")) {
    for (const id of trozo.split(/,\s*/).map((s) => s.trim().replace(/\.$/, ""))) {
      if (!id || id === "nadie" || id === "ninguna") continue;
      if (estrictoRelevo) assert.ok(ids.has(id), `${where}: el relevo cita «${id}», que no es una receta del catálogo`);
    }
  }
  // Cada paso en allowedTools; herramientas dentro del enum cerrado.
  assert.ok(sop.allowedTools.length > 0, `${where}: allowedTools vacío`);
  for (const step of sop.steps) {
    assert.ok(sop.allowedTools.includes(step.tool), `${where}: el paso ${step.id} usa ${step.tool} fuera de allowedTools`);
    assert.ok(step.tool !== "computer_command", `${where}: depende del computer, apagado en fase 1`);
  }
  // Cálculo declarado en JSON, nunca código.
  for (const step of sop.steps.filter((s) => s.tool === "calculate")) {
    assert.ok(step.params && typeof step.params === "object" && typeof step.params.op === "string", `${where}: ${step.id} no declara una operación calculate`);
  }
  // Final útil: save_artifact con título y resumen; lo que falta y la decisión.
  const guardados = sop.steps.filter((s) => s.tool === "save_artifact");
  assert.ok(guardados.length > 0, `${where}: no guarda artefacto`);
  const ultimo = guardados[guardados.length - 1]!;
  const params = ultimo.params as { title?: unknown; summary?: unknown; data?: Record<string, unknown> };
  assert.ok(typeof params.title === "string" && params.title.trim().length > 0, `${where}: el artefacto no tiene título`);
  assert.ok(typeof params.summary === "string" && params.summary.trim().length > 0, `${where}: el artefacto no tiene resumen`);
  if (!LEGACY_EXACTAS.has(sop.id)) {
    const data = params.data ?? {};
    assert.ok("falta" in data, `${where}: el artefacto no dice lo que falta`);
    assert.ok("decision" in data, `${where}: el artefacto no dice la decisión del fundador`);
  }
  // Lo que se prepara para fuera (correo o cita) es propuesta y va al final.
  const externos = sop.steps.filter((s) => s.tool === "prepare_email" || s.tool === "prepare_event");
  for (const externo of externos) {
    const posicion = sop.steps.indexOf(externo);
    const despues = sop.steps.slice(posicion + 1).filter((s) => s.tool === "llm_generate");
    assert.equal(despues.length, 0, `${where}: después de ${externo.id} no puede haber pasos de modelo`);
  }
  // Pasos de modelo: instrucción completa y ningún paso que pida solo "haz un plan".
  for (const step of sop.steps.filter((s) => s.tool === "llm_generate")) {
    const instruction = String((step.params as { instruction?: unknown }).instruction ?? "");
    assert.ok(instruction.length >= 180, `${where}: la instrucción de ${step.id} es demasiado corta (${instruction.length})`);
    for (const marca of ["Papel:", "Tarea:", "Criterios de calidad:", "Formato de salida:"])
      assert.ok(instruction.includes(marca), `${where}: la instrucción de ${step.id} no incluye «${marca}»`);
    assert.ok(/FALTA_DATO/.test(instruction), `${where}: la instrucción de ${step.id} no dice qué responder si faltan datos`);
    assert.ok(/No inventes|no inventes/.test(instruction), `${where}: la instrucción de ${step.id} no prohíbe inventar`);
  }
  // Revisión obligatoria en lo que verá un cliente (prepare_email / prepare_event).
  if (externos.length > 0 && sop.steps.some((s) => s.tool === "llm_generate")) {
    assert.ok(sop.steps.some((s) => s.id.startsWith("revis") && s.tool === "llm_generate"), `${where}: lo que verá un cliente no tiene paso de revisión`);
  }
}

test("N3: las 12 recetas históricas cumplen la estructura de receta buena", () => {
  assert.ok(agencySops.length >= 12);
  const ids = new Set(agencySops.map((s) => s.id));
  for (const sop of agencySops) comprobarEstructura(sop, ids, false);
});

test("N3: la conciliación suma con calculate, no con el modelo", () => {
  const sop = agencySops.find((s) => s.id === "conciliacion-mensual");
  assert.ok(sop);
  const calculos = sop.steps.filter((s) => s.tool === "calculate");
  assert.ok(calculos.length >= 4, "conteos y sumas de cobradas y pendientes deben ser pasos calculate");
  assert.ok(calculos.some((s) => (s.params as { op?: string; money?: boolean; field?: string }).op === "sum" && (s.params as { money?: boolean }).money === true));
  const modelos = sop.steps.filter((s) => s.tool === "llm_generate");
  assert.equal(modelos.length, 1, "un solo paso de modelo para explicar las cifras calculadas");
  assert.match(String((modelos[0]!.params as { instruction?: string }).instruction), /No sumes ni cuentes tú/);
});
