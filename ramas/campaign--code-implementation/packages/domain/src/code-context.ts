import { z } from "zod";
import { actorSchema } from "./actor.ts";
const id = z.string().min(1).max(200);
export const codeRepositoryScopeSchema = z.strictObject({
  tenantId: z.string().min(1).max(100),
  owner: id, actorId: id, connectionId: id, connectionGeneration: id,
  repositoryId: id, correlationId: id,
  revision: z.string().regex(/^[0-9a-f]{40}$/),
});
export type CodeRepositoryScope = z.infer<typeof codeRepositoryScopeSchema>;
// Consistency check on trusted resolved inputs, not an authorization decision.
export function bindCodeRepositoryScope(raw: unknown, resolvedActor: unknown): CodeRepositoryScope {
  const scope = codeRepositoryScopeSchema.parse(raw);
  const actor = actorSchema.parse(resolvedActor);
  if (!actor.active || actor.tenantId !== scope.tenantId || actor.id !== scope.actorId)
    throw new Error("CODE_ACTOR_SCOPE_MISMATCH");
  return scope;
}
