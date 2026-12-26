import {codeSandboxSessionSchema,codeSandboxOperationSchema,type CodeSandboxSession} from "../../../../../packages/domain/src/code-sandbox-session.ts";
// Transport mapping only. Caller must resolve repository binding and authorize through kernel.
export function toSandboxSession(raw:unknown,now=Date.now()){
 const s=codeSandboxSessionSchema.parse(raw);
 if(!Number.isFinite(now)||Date.parse(s.expiresAt)<=now)throw Error("CODE_SESSION_EXPIRED");
 const {tenantId,owner,actorId,revision}=s.scope;
 if([tenantId,owner,actorId].some(v=>v.length>128))throw Error("CODE_SANDBOX_PRINCIPAL_UNSUPPORTED");
 return {id:s.id,principal:{tenantId,ownerId:owner,actorId},repository:s.repository,baseSha:revision,branch:"sandbox/"+s.id,expiresAt:s.expiresAt};
}
export function toSandboxOperation(session:CodeSandboxSession,raw:unknown,now=Date.now()){
 toSandboxSession(session,now);
 const op=codeSandboxOperationSchema.parse(raw);
 if(op.sessionId!==session.id)throw Error("CODE_SESSION_MISMATCH");
 return op;
}
// Legacy provider output is not proof of an effect; never infer confirmation from exitCode.
export function legacySandboxOutcome(_raw:unknown):{outcome:"unknown"}{return {outcome:"unknown"};}
