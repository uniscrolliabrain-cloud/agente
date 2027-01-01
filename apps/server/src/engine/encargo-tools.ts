// HABLAR_Y_HACER_V1 - cualquier agente puede poner en marcha un procedimiento suyo mientras habla contigo, y contarte qué salió.
// No concede permisos: es la misma tarea de siempre, a su nombre y ligada a tu mensaje. Lo que sale fuera sigue esperando tu sí.
import { z } from "zod";
import { howItWent, type AgentTask } from "../../../../packages/domain/src/agent.ts";
import type { SOP } from "../../../../packages/domain/src/sop.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { runInTenantScope } from "../tenant-scope.ts";
import { digest as canonicalDigest } from "./cognition/v2/storage.ts";
import { reciboDe } from "../recibos.ts";
import type { ChatToolset } from "./chat-tool.ts";
import { governedId, NAMES, PROFESSIONALS, proceduresOf, professionalOf, type Professional } from "./agents/personas/professional-brief.ts";
import type { PersonaRegistry } from "./agents/personas/registry.ts";
import type { AgentService } from "./service.ts";

type Work = Pick<AgentService, "createTask" | "capabilityMode">;
const SETTLED = new Set(["succeeded", "failed", "cancelled", "waiting_input", "waiting_approval", "outcome_unknown"]);
/** Lo que se le dice al agente de un trabajo: cómo está de verdad, sin adornos. */
export function comoVa(task: AgentTask) {
  const how = howItWent(task);
  const estado = task.status === "succeeded" ? (how === "partial" ? "a medias: algo no se pudo hacer" : how === "nothing" ? "no se ha hecho nada" : "hecho")
    : ({ failed: "no salió bien; no está hecho", waiting_input: "espera una respuesta de la persona", waiting_approval: "preparado; espera que la persona lo apruebe", cancelled: "cancelado", outcome_unknown: "no se sabe si salió" } as Record<string, string>)[task.status] ?? "en marcha";
  return { trabajo: task.title, estado, ...(task.status === "succeeded" && task.result ? { que_salio: task.result.slice(0, 1500) } : {}),
    ...(task.status === "failed" && task.error ? { motivo: task.error.slice(0, 300) } : {}), ...(task.status === "waiting_input" && task.question ? { pregunta: task.question.slice(0, 500) } : {}) };
}

export async function encargoToolset(service: Work, db: TenantScopedStore, registry: Pick<PersonaRegistry, "get" | "canStartWork">, scope: { tenantId: string; actorId: string }, owner: string,
  signal: AbortSignal, thread: { threadId: string; messageId?: string | undefined; personaId?: string | undefined }, waitMs = 8000): Promise<ChatToolset | null> {
  const me = professionalOf(thread.personaId ?? "agntia-laia");
  if (!me || !thread.messageId) return null; // Sin mensaje de una persona no hay encargo.
  const inside = <T>(fn: () => Promise<T>) => runInTenantScope(scope, fn);
  // LAIA reparte el trabajo de todos; los demás, solo el suyo.
  const mine = new Map<string, { sop: SOP; who: Professional }>();
  for (const who of me === "laia" ? PROFESSIONALS : [me])
    for (const sop of await inside(() => proceduresOf(db, registry, scope.tenantId, owner, who)))
      if (sop.active && !mine.has(sop.id)) mine.set(sop.id, { sop, who });
  if (!mine.size) return null;
  const list = [...mine.values()].map(({ sop, who }) => `${sop.id} (${sop.name}${who === me ? "" : `, de ${NAMES[who]}`}${sop.inputs.length ? `; datos: ${sop.inputs.map((i) => i.name + (i.required ? "" : "?")).join(", ")}` : ""})`);
  const parameters = z.object({ procedimiento: z.string().min(1).max(100), titulo: z.string().trim().min(1).max(160), datos: z.record(z.string(), z.unknown()).default({}) });
  return {
    instructions: " Si la persona te pide un trabajo para el que tienes procedimiento, ponlo en marcha con encargar_procedimiento en vez de explicar cómo se haría, y cuéntale lo que salió con el estado que devuelva la herramienta: nunca digas hecho si no lo pone. ",
    tools: [{
      name: "encargar_procedimiento",
      description: "Pone en marcha un procedimiento que la persona te acaba de pedir. Los datos los da la persona: si falta alguno, pregúntalo, no lo inventes. Lo que sale fuera queda esperando su aprobación. Disponibles (? = opcional): " + list.join(" · ").slice(0, 6000),
      parameters,
      execute: async (raw) => {
        const parsed = parameters.safeParse(raw);
        if (!parsed.success) return { error: "Datos no válidos. No se ha hecho nada." };
        const { procedimiento, titulo, datos } = parsed.data, found = mine.get(procedimiento);
        if (!found) {
          const other = professionalOf((await agentOfProcedure(registry, scope.tenantId, procedimiento)) ?? "");
          return { error: `Ese procedimiento no es tuyo.${other ? ` Lo lleva ${NAMES[other]}.` : ""} No se ha hecho nada.` };
        }
        const missing = found.sop.inputs.filter((i) => i.required && (datos[i.name] === undefined || datos[i.name] === null || datos[i.name] === ""));
        if (missing.length) return { falta: missing.map((i) => ({ dato: i.name, que_es: i.description })), aviso: "Aún no se ha hecho nada: pide estos datos." };
        signal.throwIfAborted();
        try {
          return await inside(async () => {
            const id = governedId(found.who), named = service.capabilityMode === "legacy";
            if (!registry.canStartWork(scope.tenantId, id, { owner }).allowed) return { error: `${NAMES[found.who]} está en pausa. No se ha hecho nada.` };
            // El mismo mensaje con los mismos datos es el mismo trabajo, aunque el modelo lo pida dos veces.
            let task = await service.createTask(owner, { kind: "sop", title: titulo, prompt: found.sop.name, ...(named ? { assignedTo: id } : {}), input: { ...datos, sopId: procedimiento, threadId: thread.threadId } },
              `encargo:${thread.messageId}:${canonicalDigest([procedimiento, datos])}`);
            reciboDe({ trabajo: task.id });
            for (const until = Date.now() + waitMs; !SETTLED.has(task.status) && Date.now() < until;) {
              await new Promise((go) => setTimeout(go, 250));
              if (signal.aborted) break;
              task = (await db.get<AgentTask>(owner, "tasks", task.id)) ?? task;
            }
            return { ...comoVa(task), ...(found.who === me ? {} : { de: NAMES[found.who] }), ...(SETTLED.has(task.status) ? {} : { aviso: "Sigue solo; la persona recibirá un aviso al acabar." }) };
          });
        } catch (error) { return { error: error instanceof AppError && error.status < 500 ? error.message : "No se ha podido poner en marcha." }; }
      },
    }],
  };
}
/** Quién lleva ese procedimiento, para que lo que nace de la agenda o de una propuesta también tenga autor. */
export async function agentOfProcedure(registry: Pick<PersonaRegistry, "get">, tenantId: string, sopId: string): Promise<string | undefined> {
  const who = PROFESSIONALS.find((p) => [governedId(p), p].some((id) => registry.get(tenantId, id)?.activation?.sopIds?.includes(sopId)));
  return who && governedId(who);
}
