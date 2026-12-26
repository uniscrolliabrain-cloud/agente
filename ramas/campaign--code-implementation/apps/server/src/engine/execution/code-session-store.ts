import type { TenantScopedStore } from "../../db-tenant.ts";
import {codeSandboxSessionSchema,type CodeSandboxSession} from "../../../../../packages/domain/src/code-sandbox-session.ts";
import {z} from "zod";
const state=z.enum(["preparing","ready","busy","unknown","closing","closed"]);
const recordSchema=z.strictObject({id:z.uuid(),session:codeSandboxSessionSchema,state,version:z.number().int().positive(),providerId:z.string().min(1).max(256).optional(),attemptId:z.uuid().optional()});
export type CodeSessionRecord=z.infer<typeof recordSchema>;
const kind="code_sandbox_sessions";
const transitions:Record<CodeSessionRecord["state"],readonly CodeSessionRecord["state"][]>={preparing:["ready","unknown"],ready:["busy","closing"],busy:["ready","unknown"],unknown:[],closing:["closed","unknown"],closed:[]};
export class CodeSessionStore {
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent"|"compareAndSwap">,private readonly tenantId:string,private readonly owner:string){}
 private check(s:CodeSandboxSession){if(s.scope.tenantId!==this.tenantId||s.scope.owner!==this.owner)throw Error("CODE_SCOPE_DENIED");}
 async create(raw:unknown){
  const session=codeSandboxSessionSchema.parse(raw);this.check(session);
  const record:CodeSessionRecord={id:session.id,session,state:"preparing",version:1};
  if(!await this.db.insertIfAbsent(this.owner,kind,record))throw Error("CODE_SESSION_EXISTS");
  return record;
 }
 async get(id:string){
  const raw=await this.db.get(this.owner,kind,z.uuid().parse(id));if(!raw)return null;
  const r=recordSchema.parse(raw);this.check(r.session);if(r.id!==id||r.session.id!==id)throw Error("CODE_SESSION_MISMATCH");return r;
 }
 async transition(id:string,version:number,next:CodeSessionRecord["state"],fields:{providerId?:string;attemptId?:string}={}){
  const prior=await this.get(id);
  if(!prior||prior.version!==version||!transitions[prior.state].includes(next))throw Error("CODE_SESSION_TRANSITION_DENIED");
  const record=recordSchema.parse({...prior,...fields,state:next,version:version+1});
  if(next==="ready"&&!record.providerId)throw Error("CODE_PROVIDER_REQUIRED");
  if(next==="busy"&&!fields.attemptId)throw Error("CODE_ATTEMPT_REQUIRED");
  const updated=await this.db.compareAndSwap(this.owner,kind,id,{version,state:prior.state},{...record});
  if(!updated)throw Error("CODE_SESSION_CONFLICT");
  return record;
 }
}
