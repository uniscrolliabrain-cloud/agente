// R3 C04: server-only resolution of untrusted navigation identifiers.
// Reuse the same registry, dispatcher and envelope adapter as the HTTP surface.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { WorkspaceContext } from "@agente/workspaces";
import type { WorkspaceModuleRegistry } from "../workspaces/registry.ts";
import type { WorkspaceDispatcher, WorkspacePrincipal } from "../workspaces/dispatcher.ts";
import { adaptWorkspaceView } from "./workspace-adapter.ts";

export const workspaceReferenceHintSchema = z.strictObject({
  workspaceId: z.string().min(1).max(100),
  viewId: z.string().min(1).max(200),
  entityId: z.string().min(1).max(200).refine(v => Boolean(v.trim())).optional(),
});
export function createAuthorizedWorkspaceReferenceResolver(registry: WorkspaceModuleRegistry, dispatcher: WorkspaceDispatcher) {
  return async (principal: WorkspacePrincipal, raw: unknown) => {
    const hint = workspaceReferenceHintSchema.parse(raw);
    if (!await dispatcher.authorizeRead(principal)) return null;
    const module = registry.get(hint.workspaceId);
    const declaration = module?.views.find(v => v.id === hint.viewId);
    if (!module || !declaration || !Object.hasOwn(module.queries, declaration.query)) return null;
    const context: WorkspaceContext = {
      ...principal, workspaceId: module.manifest.id, actorKind: "user", permissions: [], correlationId: randomUUID(),
    };
    const result = await dispatcher.dispatchQuery(module, context, {
      id: randomUUID(), workspaceId: module.manifest.id, query: declaration.query, version: 1,
      parameters: hint.entityId === undefined ? {} : {entityId: hint.entityId}, limit: 50,
    });
    const view = adaptWorkspaceView({tenantId: principal.tenantId, workspaceId: module.manifest.id,
      declaration, result, entityId: hint.entityId});
    if (!view || !await dispatcher.authorizeRead(principal)) return null;
    return view;
  };
}
