// REACTION_EXECUTOR_V1 - ejecuta las acciones de una ReactionRule.

import { createHash } from "node:crypto";
import type { Idea } from "../../../../../packages/domain/src/agent.ts";
import { backgroundFailure } from "../../log.ts";
import { runInTenantScope } from "../../tenant-scope.ts";
import type { ExecutionContext } from "../../../../../packages/domain/src/index.ts";
import type { AgentService } from "../service.ts";
import type { HandoffService } from "../handoff/service.ts";

export const PROPOSED = "propuesta-";
export async function executeReactionActions(
  service: AgentService,
  handoff: HandoffService,
  ctx: ExecutionContext,
  actions: Array<{ kind: string; params: Record<string, unknown> }>,
  event: { type: string; payload: Record<string, unknown> } = { type: "", payload: {} },
): Promise<void> {
  const propose = async (params: Record<string, unknown>, kind: Idea["kind"], input: Record<string, unknown>) => {
    const { modulo, fichaId } = event.payload, about = typeof modulo === "string" && typeof fichaId === "string" ? { modulo, fichaId } : undefined;
    const name = about ? await service.nameOfRecord?.(ctx, about.modulo, about.fichaId) : undefined;
    if (about && !name) return; // La persona ya no puede verla, o ya no está.
    const say = (value: unknown, other: string) => (typeof value === "string" ? value : other).replaceAll("{nombre}", name ?? "");
    const key = [ctx.tenantId, ctx.owner, ctx.requestId, about ? [about.modulo, about.fichaId] : event.payload];
    await runInTenantScope({ tenantId: ctx.tenantId, actorId: ctx.owner }, () => service.db.insertIfAbsent<Idea>(ctx.owner, "ideas", {
      id: PROPOSED + createHash("sha256").update(JSON.stringify(key)).digest("hex").slice(0, 40), title: say(params.title, "Propuesta").slice(0, 200), reason: say(params.reason, "Ha cambiado algo en la empresa.").slice(0, 400),
      evidence: [], prompt: say(params.prompt, "Mira qué ha cambiado y propón el siguiente paso."), kind, input, status: "new", createdAt: new Date().toISOString() }));
  };
  for (const action of actions) {
    try {
      switch (action.kind) {
        // REACCION_PROPONE_V1 - una reacción nunca crea el trabajo: deja la propuesta y lo encarga la persona al aceptarla.
        case "create_task": {
          await propose(action.params, (action.params.kind as Idea["kind"]) ?? "agent", {});
          break;
        }
        case "create_goal": {
          await service.createGoal(ctx.owner, {
            title: String(action.params.title ?? "Objetivo"),
            description: String(action.params.description ?? ""),
          });
          break;
        }
        case "notify": {
          await service.notify(
            ctx.owner,
            String(action.params.title ?? "Aviso"),
            String(action.params.body ?? ""),
            ctx.taskId,
          );
          break;
        }
        case "handoff": {
          await handoff.create({
            id: `handoff-${Date.now()}`,
            tenantId: ctx.tenantId,
            fromRoleId: String(action.params.fromRoleId ?? "system"),
            toRoleId: String(action.params.toRoleId ?? "system"),
            ...(ctx.goalId ? { goalId: ctx.goalId } : {}),
            ...(ctx.taskId ? { taskId: ctx.taskId } : {}),
            createdAt: new Date().toISOString(),
          });
          break;
        }
        case "run_sop": {
          const sopId = String(action.params.sopId ?? "");
          if (!sopId) break;
          await propose({ title: `Hacer ${sopId}`, prompt: `Ejecuta el procedimiento ${sopId}`, ...action.params }, "sop", { sopId });
          break;
        }
        case "call_capability": {
          // Placeholder: en la próxima fase llama al CapabilityRunner.
          break;
        }
      }
    } catch (error) { backgroundFailure("reaction " + action.kind, error); }
  }
}