import { createHash } from "node:crypto";
import { agentPersonaSchema } from "../agent-persona.ts";
import { actorManifestSchema, actorImportRequestSchema, identityComponentSchema, professionalComponentSchema, cognitionComponentSchema, relationshipsComponentSchema, representationComponentSchema, narrativeComponentSchema,
  type ActorIdentity, type ActorImportRequest, type ActorManifest, type ActorProfessional } from "./manifest.ts";
export const sha256 = (bytes: Uint8Array | string) => createHash("sha256").update(bytes).digest("hex");
export function canonical(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value))) return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype) {
    const obj = value as Record<string, unknown>;
    return "{" + Object.keys(obj).sort().filter(k=>obj[k]!==undefined).map(k=>JSON.stringify(k)+":"+canonical(obj[k])).join(",") + "}";
  }
  throw new Error("ACTOR_NON_CANONICAL");
}
export type ReadComponent = (path: string) => Promise<Uint8Array>;
export async function compileActor(raw: unknown, requestRaw: unknown, read: ReadComponent) {
  const manifest: ActorManifest = actorManifestSchema.parse(raw);
  const request: ActorImportRequest = actorImportRequestSchema.parse(requestRaw);
  if (manifest.identityId !== request.identityId || manifest.revision !== request.revision) throw new Error("ACTOR_REVISION_MISMATCH");
  if (manifest.status !== "reviewed") throw new Error("ACTOR_NOT_REVIEWED");
  const digest = sha256(canonical(manifest));
  if (digest !== request.digest) throw new Error("ACTOR_DIGEST_MISMATCH");
  const seen = new Set<string>();
  async function load(ref: {path:string;sha256:string}) {
    if(seen.has(ref.path)) throw new Error("ACTOR_DUPLICATE_COMPONENT");
    seen.add(ref.path);
    const bytes = await read(ref.path);
    if(bytes.length > 262144 || sha256(bytes)!==ref.sha256) throw new Error("ACTOR_COMPONENT_INTEGRITY");
    return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes)) as unknown;
  }
  const c=manifest.components;
  const identity: ActorIdentity = identityComponentSchema.parse(await load(c.identity));
  if(!c.professional) throw new Error("ACTOR_PROFESSIONAL_REQUIRED");
  const professional: ActorProfessional = professionalComponentSchema.parse(await load(c.professional));
  const cognition=c.cognition?cognitionComponentSchema.parse(await load(c.cognition)):undefined;
  const relationships=c.relationships?relationshipsComponentSchema.parse(await load(c.relationships)):undefined;
  const representation=c.representation?representationComponentSchema.parse(await load(c.representation)):undefined;
  const narrative=c.narrative?narrativeComponentSchema.parse(await load(c.narrative)):undefined;
  if(relationships?.relationships.some(r=>r.targetIdentityId===manifest.identityId)) throw new Error("ACTOR_SELF_RELATION");
  const persona=agentPersonaSchema.parse({
    id:request.personaId,displayName:manifest.displayName,role:professional.role,
    personality:identity.personality,language:identity.language,age:identity.age,gender:identity.gender,values:identity.values,
    capabilities:{domains:[],scope:"descriptive-only",knowsEveryone:false,crossTenant:false},
    peers:[],avatar:{kind:"initials"},metadata:{enabled:false,identityId:manifest.identityId,revision:manifest.revision,digest}
  });
  const unresolved=[...professional.domainRefs.map(id=>({kind:"domain",id})),...professional.capabilityRefs.map(id=>({kind:"capability",id})),...professional.sopRefs.map(id=>({kind:"sop",id})),...professional.skillRefs.map(id=>({kind:"skill",id})),...request.assignments.map(id=>({kind:"assignment",id})),...(cognition?.knowledgeRefs??[]).map(id=>({kind:"knowledge",id})),...(relationships?.relationships??[]).map(r=>({kind:"identity",id:r.targetIdentityId}))];
  return {schemaVersion:"1.0",kind:"actor-import-plan",authority:"none",installable:false,tenantId:request.tenantId,identityId:manifest.identityId,revision:manifest.revision,digest,persona,activation:{enabled:false,owners:[],sopIds:[]},unresolved,professional,cognition,relationships,representation,narrative,checksPending:["provenance","asset-integrity","reference-resolution","policy-review","tenant-authorization"]} as const;
}