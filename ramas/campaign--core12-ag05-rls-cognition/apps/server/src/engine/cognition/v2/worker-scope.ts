import { AsyncLocalStorage } from "node:async_hooks";
import { currentTenantScope, runInTenantScope } from "../../../tenant-scope.ts";

/** Internal worker marker is not a user/role string and is never read from a
 * request. It permits selecting an actor for a durable item in this tenant;
 * the identity port must still revalidate that actor's current membership.
 */
const workerTenant = new AsyncLocalStorage<string>();

export function runInCognitionWorkerScope<T>(tenantId: string, work: () => T): T {
  const scope = currentTenantScope();
  if (!tenantId || (scope && (scope.tenantId !== tenantId ||
      workerTenant.getStore() !== tenantId || scope.actorId !== "cognition-worker")))
    throw Error("COGNITION_WORKER_SCOPE_MISMATCH");
  return workerTenant.run(tenantId, () =>
    runInTenantScope({ tenantId, actorId: "cognition-worker" }, work));
}

/** Unscoped trusted callers still require the normal authorization port.
 * A request with a scope cannot select another tenant or actor. Only the
 * internally marked worker lane can select a different actor in its tenant.
 */
export function cognitionIdentityMatchesScope(tenantId: string, actorId: string): boolean {
  const scope = currentTenantScope();
  if (!scope) return true;
  return scope.tenantId === tenantId &&
    (scope.actorId === actorId ||
      (scope.actorId === "cognition-worker" && workerTenant.getStore() === tenantId));
}
