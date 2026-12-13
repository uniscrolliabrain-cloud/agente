import { z } from "zod";
import type { GoogleClient } from "../../../../../packages/integrations/src/google.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext, CapabilityExecutor } from "../../../../../packages/domain/src/capability-package.ts";

const searchInput = z.strictObject({query:z.string().trim().min(1).max(500),pageSize:z.number().int().min(1).max(50).default(20)});
const fileInput = z.strictObject({fileId:z.string().regex(/^[A-Za-z0-9_-]+$/).max(200)});
const ids = ["search_drive_files","read_drive_file"] as const;
type Operation = typeof ids[number];
type Scope = {operation:Operation;input:unknown};
export interface GoogleReadConnection {
  tenantId:string; actorId:string; connectionId:string; revision:string;
  client:Pick<GoogleClient,"listDriveFiles"|"readDriveFile">;
}
/** Trusted server port must enforce account and resource-level permission.
 * A readiness probe, API key, or supplied resource ID is not a grant.
 */
export interface GoogleReadAuthorization {
  resolve(ctx:CapabilityExecutionContext,scope:Scope):Promise<GoogleReadConnection>;
  current(ctx:CapabilityExecutionContext,scope:Scope,connection:GoogleReadConnection):Promise<boolean>;
}
export function createGoogleReadPackage(auth:GoogleReadAuthorization):CapabilityPackage {
  const executors:Record<string,CapabilityExecutor> = {};
  const capabilities = ids.map(id => {
    const schema = id === "search_drive_files" ? searchInput : fileInput;
    executors[id] = async (raw,ctx) => {
      const input = id === "search_drive_files" ? searchInput.parse(raw) : fileInput.parse(raw);
      const scope:Scope = {operation:id,input};
      ctx.signal.throwIfAborted();
      if (!ctx.idempotencyKey.trim()) throw Error("GOOGLE_READ_CLAIM_REQUIRED");
      const connection = await auth.resolve(ctx,scope);
      if (connection.tenantId !== ctx.tenantId || connection.actorId !== ctx.actorId || !connection.connectionId || !connection.revision)
        throw Error("GOOGLE_READ_SCOPE_MISMATCH");
      if (!await auth.current(ctx,scope,connection)) throw Error("GOOGLE_READ_DENIED");
      ctx.signal.throwIfAborted();
      // AG7_READ_ERROR_BOUNDARY_V1: provider error bodies must not reach runtime logs.
      let output: unknown;
      try {
        output = id === "search_drive_files"
          ? await connection.client.listDriveFiles((input as z.infer<typeof searchInput>).query,(input as z.infer<typeof searchInput>).pageSize)
          : await connection.client.readDriveFile((input as z.infer<typeof fileInput>).fileId);
      } catch {
        ctx.signal.throwIfAborted();
        throw Error("GOOGLE_READ_PROVIDER_FAILED");
      }
      ctx.signal.throwIfAborted();
      if (!await auth.current(ctx,scope,connection)) throw Error("GOOGLE_READ_REVOKED");
      let serialized: string | undefined;
      try { serialized = JSON.stringify(output); }
      catch { throw Error("GOOGLE_READ_OUTPUT_INVALID"); }
      if (serialized === undefined) throw Error("GOOGLE_READ_OUTPUT_INVALID");
      if (Buffer.byteLength(serialized,"utf8") > 512*1024) throw Error("GOOGLE_READ_OUTPUT_BUDGET");
      return {outcome:"confirmed",output};
    };
    return capabilityContractSchema.parse({id,version:"1.0.0",name:id,kind:"tool",
      description:"Read through the server-selected tenant Google Drive connection.",
      inputs:{schema:z.toJSONSchema(schema)},outputs:{},risk:"low",
      sideEffects:[{kind:"read",target:"google-drive",reversible:true}],
      idempotency:"idempotent",retryable:false,requiresApproval:false,tags:["connector","google-drive"]});
  });
  return {manifest:{packageName:"@agntia/google-drive-read",version:"1.0.0",contractVersion:1,origin:"connector:google-workspace",capabilities},executors};
}
