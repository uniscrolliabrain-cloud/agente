import { GoogleClient } from "../../../../../packages/integrations/src/google.ts";
import type { GoogleAuth, GoogleConnection } from "../../google-auth.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import type { CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import type { GoogleReadAuthorization, GoogleReadConnection } from "./google-read-package.ts";

type AuthorizeSelfRead = (principal: {tenantId:string;owner:string;actorId:string}) => Promise<boolean>;
const driveScopes = new Set([
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/drive",
]);

/** AG7_GOOGLE_READ_BINDING_V1. No cross-owner delegation or legacy account
 * fallback. The existing private workspace read policy and OAuth grant must
 * both permit the operation. C8 runner authorization remains mandatory. */
export function createGoogleReadAuthorization(
  auth: Pick<GoogleAuth,"connection"|"accessToken">,
  authorizeSelfRead: AuthorizeSelfRead,
): GoogleReadAuthorization {
  async function binding(ctx:CapabilityExecutionContext):Promise<GoogleConnection|null> {
    ctx.signal.throwIfAborted();
    const scope=currentTenantScope();
    if(!scope || ctx.owner!==ctx.actorId || scope.tenantId!==ctx.tenantId || scope.actorId!==ctx.actorId) return null;
    if(!await authorizeSelfRead({tenantId:ctx.tenantId,owner:ctx.actorId,actorId:ctx.actorId})) return null;
    ctx.signal.throwIfAborted();
    const connection=await auth.connection(ctx.actorId);
    ctx.signal.throwIfAborted();
    if(!connection || connection.provider!=="google" || connection.tenantId!==ctx.tenantId || !connection.account.trim() || !connection.id.trim() ||
      !connection.generation?.trim() || !connection.scopes.some(s=>driveScopes.has(s))) return null;
    return connection;
  }
  // Account identity stays inside the trusted authorization port; it is not
  // exposed in C8 output or accepted from the capability input.
  const accounts=new WeakMap<GoogleReadConnection,{account:string;connectionId:string;generation:string;authorizer:string}>();
  async function current(ctx:CapabilityExecutionContext,expected:GoogleReadConnection) {
    if(expected.tenantId!==ctx.tenantId || expected.actorId!==ctx.actorId) return false;
    const fresh=await binding(ctx);
    const pinned=accounts.get(expected);
    return Boolean(fresh && pinned && fresh.account===pinned.account && fresh.authorizer===pinned.authorizer &&
      fresh.id===pinned.connectionId && fresh.generation===pinned.generation &&
      expected.connectionId===pinned.connectionId && expected.revision===pinned.generation);
  }
  return {
    async resolve(ctx) {
      const connection=await binding(ctx);
      if(!connection || !connection.generation) throw Error("GOOGLE_READ_DENIED");
      const expected:GoogleReadConnection={
        tenantId:ctx.tenantId,actorId:ctx.actorId,connectionId:connection.id,revision:connection.generation,
        client:new GoogleClient({signal:ctx.signal,getAccessToken:async()=>{
          ctx.signal.throwIfAborted();
          if(!await current(ctx,expected)) throw Error("GOOGLE_READ_REVOKED");
          ctx.signal.throwIfAborted();
          const token=await auth.accessToken(ctx.actorId,expected.connectionId,expected.revision);
          // Refresh may narrow scopes without changing the generation.
          if(!await current(ctx,expected)) throw Error("GOOGLE_READ_REVOKED");
          ctx.signal.throwIfAborted();
          return token;
        }}),
      };
      accounts.set(expected,{account:connection.account,connectionId:connection.id,generation:connection.generation,authorizer:connection.authorizer});
      return Object.freeze(expected);
    },
    async current(ctx,_scope,expected) {return current(ctx,expected);},
  };
}
