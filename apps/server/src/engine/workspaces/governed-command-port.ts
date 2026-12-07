// WORKSPACE_GOVERNED_COMMAND_PORT_V1 - puerto `executeGovernedCommand` del
// WorkspaceDispatcher. Nunca llama a module.handle: un comando solo se ejecuta
// si el mapa cerrado lo vincula a una operacion gobernada, y entonces lo hace
// el ejecutor inyectado (runtime existente). Sin vinculo, el rechazo es
// explicito y queda auditado. Campaign core-20, aspecto 01, PS-06.
import type { CommandResult, WorkspaceCommandEnvelope, WorkspaceContext, WorkspaceModule } from "@agente/workspaces";
import { type GovernedCommandBinding, governedCommandBinding } from "./governed-command-map.ts";

export type GovernedCommandAuditAction =
  | "workspace.command.denied"
  | "workspace.command.ok"
  | "workspace.command.rejected"
  | "workspace.command.deferred";

export interface GovernedCommandPortDeps {
  /** Autoridad vigente del humano para ejecutar comandos en su empresa. */
  authorize: (context: WorkspaceContext) => Promise<boolean>;
  /** Ejecuta la operacion gobernada vinculada; debe pasar por el runtime. */
  execute: (
    binding: GovernedCommandBinding,
    context: WorkspaceContext,
    envelope: WorkspaceCommandEnvelope,
  ) => Promise<CommandResult>;
  audit?: (entry: {
    tenantId: string;
    owner: string;
    actorId: string;
    action: GovernedCommandAuditAction;
    payload: Record<string, unknown>;
  }) => Promise<void>;
  bindings?: readonly GovernedCommandBinding[];
}

export function createGovernedCommandPort(deps: GovernedCommandPortDeps) {
  return async (
    module: WorkspaceModule,
    context: WorkspaceContext,
    envelope: WorkspaceCommandEnvelope,
  ): Promise<CommandResult> => {
    const record = async (action: GovernedCommandAuditAction, reason?: string, binding?: GovernedCommandBinding) => {
      await deps.audit?.({
        tenantId: context.tenantId,
        owner: context.owner,
        actorId: context.actorId,
        action,
        payload: {
          workspaceId: module.manifest.id,
          commandId: envelope.command,
          version: envelope.version,
          ...(reason ? { reason } : {}),
          ...(binding ? { capabilityId: binding.capabilityId } : {}),
        },
      });
    };
    const binding = governedCommandBinding(module.manifest.id, envelope.command, envelope.version, deps.bindings);
    if (!binding) {
      await record("workspace.command.denied", "WORKSPACE_COMMAND_NOT_GOVERNED");
      return { status: "rejected", reason: "WORKSPACE_COMMAND_NOT_GOVERNED" };
    }
    if (!(await deps.authorize(context))) {
      await record("workspace.command.denied", "WORKSPACE_COMMAND_FORBIDDEN", binding);
      return { status: "rejected", reason: "WORKSPACE_COMMAND_FORBIDDEN" };
    }
    const result = await deps.execute(binding, context, envelope);
    await record(`workspace.command.${result.status}` as GovernedCommandAuditAction, result.reason, binding);
    return result;
  };
}
