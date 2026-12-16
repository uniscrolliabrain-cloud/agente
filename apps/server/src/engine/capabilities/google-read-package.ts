import { z } from "zod";
import type { GoogleClient } from "../../../../../packages/integrations/src/google.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext, CapabilityExecutor } from "../../../../../packages/domain/src/capability-package.ts";

const searchInput = z.strictObject({query:z.string().trim().min(1).max(500),pageSize:z.number().int().min(1).max(50).default(20)});
const fileInput = z.strictObject({fileId:z.string().regex(/^[A-Za-z0-9_-]+$/).max(200)});
const metadata = z.object({
  id:z.string().regex(/^[A-Za-z0-9_-]+$/).max(200),
  name:z.string().min(1).max(4096),
  mimeType:z.string().min(1).max(255),
  size:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
  modifiedTime:z.string().max(80).optional(),
  createdTime:z.string().max(80).optional(),
  webViewLink:z.string().max(4096).optional(),
});
const provenance = z.strictObject({
  provider:z.literal("google-drive"), connectionId:z.string().min(1).max(200),
  revision:z.string().min(1).max(200), tenantId:z.string().min(1).max(100),
  actorId:z.string().min(1).max(200),
});
const searchOutput=z.strictObject({source:provenance,files:z.array(metadata).max(50),pageSize:z.number().int().min(1).max(50),coverage:z.literal("single-page")});
const fileOutput=z.strictObject({source:provenance,file:metadata,text:z.string().optional(),note:z.string().max(4096).optional()});
const ids = ["search_drive_files","read_drive_file"] as const;
type Operation = typeof ids[number];
/** Drive content must be authorized again at the moment it is served. */
export const isGoogleDriveReadCapability = (id: string): boolean => ids.some(capabilityId => capabilityId === id);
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
      const parsed = id === "search_drive_files" ? searchInput.safeParse(raw) : fileInput.safeParse(raw);
      if(!parsed.success) throw Error("GOOGLE_READ_INPUT_INVALID");
      const input = Object.freeze(parsed.data);
      const scope:Scope = Object.freeze({operation:id,input});
      ctx.signal.throwIfAborted();
      if (!ctx.idempotencyKey.trim()) throw Error("GOOGLE_READ_CLAIM_REQUIRED");
      let connection:GoogleReadConnection;
      try { connection = await auth.resolve(ctx,scope); }
      catch { ctx.signal.throwIfAborted(); throw Error("GOOGLE_READ_DENIED"); }
      ctx.signal.throwIfAborted();
      if (connection.tenantId !== ctx.tenantId || connection.actorId !== ctx.actorId || !connection.connectionId || !connection.revision)
        throw Error("GOOGLE_READ_SCOPE_MISMATCH");
      const binding=provenance.safeParse({provider:"google-drive",connectionId:connection.connectionId,
        revision:connection.revision,tenantId:ctx.tenantId,actorId:ctx.actorId});
      if(!binding.success)throw Error("GOOGLE_READ_SCOPE_MISMATCH");
      const current=async (failure:string)=>{
        let allowed=false;
        try { allowed=await auth.current(ctx,scope,connection); }
        catch { ctx.signal.throwIfAborted(); throw Error(failure); }
        ctx.signal.throwIfAborted();
        if(!allowed)throw Error(failure);
      };
      await current("GOOGLE_READ_DENIED");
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
      await current("GOOGLE_READ_REVOKED");
      // Revocation lookup itself is asynchronous: do not publish a result if the\n      // lease or request was cancelled while the final authorization was pending.
      ctx.signal.throwIfAborted();
      const sourceResult=provenance.safeParse({provider:"google-drive",connectionId:connection.connectionId,
        revision:connection.revision,tenantId:ctx.tenantId,actorId:ctx.actorId});
      if(!sourceResult.success || sourceResult.data.connectionId!==binding.data.connectionId ||
        sourceResult.data.revision!==binding.data.revision || connection.tenantId!==binding.data.tenantId ||
        connection.actorId!==binding.data.actorId || ctx.tenantId!==binding.data.tenantId || ctx.actorId!==binding.data.actorId)
        throw Error("GOOGLE_READ_SCOPE_MISMATCH");
      const source=sourceResult.data;
      let result:unknown;
      if(id==="search_drive_files"){
        const pageSize=(input as z.infer<typeof searchInput>).pageSize;
        const files=z.array(metadata).max(pageSize).safeParse(output);
        if(!files.success || new Set(files.data.map(f=>f.id)).size!==files.data.length)
          throw Error("GOOGLE_READ_OUTPUT_INVALID");
        result=searchOutput.parse({source,files:files.data,pageSize,coverage:"single-page"});
      }else{
        const file=z.object({file:metadata,text:z.string().optional(),note:z.string().max(4096).optional()}).safeParse(output);
        if(!file.success || file.data.file.id!==(input as z.infer<typeof fileInput>).fileId)
          throw Error("GOOGLE_READ_OUTPUT_INVALID");
        result=fileOutput.parse({source,...file.data});
      }
      let serialized: string | undefined;
      try { serialized = JSON.stringify(result); }
      catch { throw Error("GOOGLE_READ_OUTPUT_INVALID"); }
      if (serialized === undefined) throw Error("GOOGLE_READ_OUTPUT_INVALID");
      if (Buffer.byteLength(serialized,"utf8") > 512*1024) throw Error("GOOGLE_READ_OUTPUT_BUDGET");
      return {outcome:"confirmed",output:JSON.parse(serialized)};
    };
    return capabilityContractSchema.parse({id,version:"2.0.0",name:id,kind:"tool",
      description:"Read through the server-selected tenant Google Drive connection.",
      inputs:{schema:z.toJSONSchema(schema)},outputs:{schema:z.toJSONSchema(id==="search_drive_files"?searchOutput:fileOutput)},risk:"low",
      sideEffects:[{kind:"read",target:"google-drive",reversible:true}],
      idempotency:"idempotent",retryable:false,requiresApproval:false,tags:["connector","google-drive"]});
  });
  return {manifest:{packageName:"@agntia/google-drive-read",version:"2.0.0",contractVersion:1,origin:"connector:google-workspace",capabilities},executors};
}
