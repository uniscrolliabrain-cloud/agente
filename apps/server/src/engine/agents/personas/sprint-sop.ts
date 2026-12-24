// HACER_SPRINT_V1 - procedimiento nativo para cualquier sprint. Lo particular
// llega del plan guardado (`professional-sprints`), no se escribe en 784
// archivos. El runtime hace el trabajo; el papel del profesional viaja como
// piel (oficio y criterios) en los datos, no como voz ni personalidad.
import { sopSchema, type SOP } from "../../../../../../packages/domain/src/sop.ts";
import type { Store } from "../../../db.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";

export const SPRINT_SOP_ID = "hacer-sprint";
export const SPRINT_TOOLS = ["sprint_context", "sprint_model", "sprint_check", "sprint_save"] as const;

export const SPRINT_SOP: SOP = sopSchema.parse({
  id: SPRINT_SOP_ID,
  name: "Hacer un sprint",
  description: "Reúne el plan y el oficio del profesional, prepara el trabajo con modelo, comprueba el informe con código, lo revisa y guarda informe y recuerdo. Pasos que leen, redactan y guardan: nunca afirman acciones externas.",
  category: "Operaciones",
  inputs: [
    { name: "sprintId", description: "identificador del sprint del plan, por ejemplo M-01-1" },
    { name: "person", description: "profesional del plan que hace el sprint", required: false },
    { name: "day", description: "día de la jornada en formato 2026-12-25", required: false },
  ],
  trigger: { type: "api", value: "" },
  steps: [
    { id: "reunir", title: "Reunir el plan, el oficio y los datos", tool: "sprint_context", params: {}, required: true },
    { id: "preparar", title: "Preparar el trabajo del sprint", tool: "sprint_model", params: { mode: "preparar" }, required: true },
    { id: "comprobar", title: "Comprobar el informe con código", tool: "sprint_check", params: { source: "preparar" }, required: true },
    { id: "revisar", title: "Revisar el informe contra el objetivo", tool: "sprint_model", params: { mode: "revisar" }, required: false },
    { id: "guardar", title: "Guardar el informe y el recuerdo", tool: "sprint_save", params: {}, required: true },
  ],
  allowedTools: [...SPRINT_TOOLS],
  active: true,
});

/** Una tarea de sprint: solo este procedimiento, que lee, redacta y guarda. */
export function isSprintTask(task: { kind?: string; input?: Record<string, unknown> } | null | undefined): boolean {
  return task?.kind === "sop" && task.input?.sopId === SPRINT_SOP_ID && Boolean(task.input?.sprint);
}

/** Deja el procedimiento nativo en la empresa si aún no está. No pisa ediciones. */
export async function ensureSprintSop(db: Pick<Store, "get" | "put"> | Pick<TenantScopedStore, "get" | "put">, owner: string): Promise<SOP> {
  const existing = await db.get<SOP>(owner, "sops", SPRINT_SOP_ID);
  if (existing) return existing;
  const now = new Date().toISOString();
  const sop = sopSchema.parse({ ...SPRINT_SOP, createdAt: now, updatedAt: now });
  await db.put(owner, "sops", sop);
  return sop;
}
