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
export type ReadActorSource = (source: ActorManifest["provenance"][number]) => Promise<{ blob: string; bytes: Uint8Array }>;
const MAX_COMPONENT_BYTES = 262144;

export async function verifyActorSource(source: ActorManifest["provenance"][number], readSource: ReadActorSource): Promise<void> {
  if (!source.blob) throw new Error("ACTOR_PROVENANCE_INVALID");
  const resolved = await readSource(source);
  if (resolved.blob !== source.blob || resolved.bytes.length > MAX_COMPONENT_BYTES)
    throw new Error("ACTOR_PROVENANCE_INTEGRITY");
  const actualBlob = createHash("sha1").update("blob " + resolved.bytes.length + "\0").update(resolved.bytes).digest("hex");
  if (actualBlob !== source.blob) throw new Error("ACTOR_PROVENANCE_INTEGRITY");
}

// The source reader is a trusted repository port: it must resolve the exact
// path in the pinned commit, not a working-tree file or an arbitrary blob.
async function compileActorPlan(raw: unknown, requestRaw: unknown, read: ReadComponent, readSource: ReadActorSource | undefined, candidate: boolean) {
  const manifest: ActorManifest = actorManifestSchema.parse(raw);
  const request: ActorImportRequest = actorImportRequestSchema.parse(requestRaw);
  if (manifest.identityId !== request.identityId || manifest.revision !== request.revision) throw new Error("ACTOR_REVISION_MISMATCH");
  if (candidate ? manifest.status !== "draft" : manifest.status !== "reviewed") throw new Error("ACTOR_NOT_REVIEWED");
  const digest = sha256(canonical(manifest));
  if (digest !== request.digest) throw new Error("ACTOR_DIGEST_MISMATCH");
  if (!readSource) throw new Error("ACTOR_PROVENANCE_READER_REQUIRED");
  const sourceKeys = new Set<string>();
  for (const source of manifest.provenance) {
    const key = canonical([source.commit, source.path]);
    if (sourceKeys.has(key) || !source.blob) throw new Error("ACTOR_PROVENANCE_INVALID");
    sourceKeys.add(key);
    await verifyActorSource(source, readSource);
  }
  const aliases = manifest.aliases.map(alias => alias.normalize("NFKC").trim().toLowerCase());
  if (aliases.some(alias => !alias) || new Set(aliases).size !== aliases.length)
    throw new Error("ACTOR_DUPLICATE_ALIAS");
  if (new Set(request.assignments).size !== request.assignments.length) throw new Error("ACTOR_DUPLICATE_ASSIGNMENT");
  const seen = new Set<string>();
  async function verifiedBytes(ref: {path:string;sha256:string}) {
    if(seen.has(ref.path)) throw new Error("ACTOR_DUPLICATE_COMPONENT");
    seen.add(ref.path);
    const bytes = await read(ref.path);
    if(bytes.length > MAX_COMPONENT_BYTES || sha256(bytes)!==ref.sha256) throw new Error("ACTOR_COMPONENT_INTEGRITY");
    return bytes;
  }
  async function load(ref: {path:string;sha256:string}) {
    const bytes = await verifiedBytes(ref);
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
  if (representation?.portrait) await verifiedBytes(representation.portrait);
  for (const document of narrative?.documents ?? []) await verifiedBytes(document);
  if(relationships?.relationships.some(r=>r.targetIdentityId===manifest.identityId)) throw new Error("ACTOR_SELF_RELATION");
  const persona=agentPersonaSchema.parse({
    id:request.personaId,displayName:manifest.displayName,role:professional.role,
    personality:identity.personality,language:identity.language,age:identity.age,gender:identity.gender,values:identity.values,
    capabilities:{domains:[],scope:"descriptive-only",knowsEveryone:false,crossTenant:false},
    peers:[],avatar:{kind:"initials"},metadata:{enabled:false,identityId:manifest.identityId,revision:manifest.revision,digest}
  });
  const unresolved=[...professional.domainRefs.map(id=>({kind:"domain",id})),...professional.capabilityRefs.map(id=>({kind:"capability",id})),...professional.sopRefs.map(id=>({kind:"sop",id})),...professional.skillRefs.map(id=>({kind:"skill",id})),...request.assignments.map(id=>({kind:"assignment",id})),...(cognition?.knowledgeRefs??[]).map(id=>({kind:"knowledge",id})),...(relationships?.relationships??[]).map(r=>({kind:"identity",id:r.targetIdentityId}))];
  return {schemaVersion:"1.0",kind:"actor-import-plan",authority:"none",installable:false,tenantId:request.tenantId,identityId:manifest.identityId,revision:manifest.revision,digest,persona,activation:{enabled:false,owners:[],sopIds:[]},unresolved,professional,cognition,relationships,representation,narrative,provenance:manifest.provenance,checksPending:["reference-resolution","policy-review","tenant-authorization"]} as const;
}

// Reviewed plans alone may enter the separately governed staging/publication path.
export function compileActor(raw: unknown, requestRaw: unknown, read: ReadComponent, readSource?: ReadActorSource) {
  return compileActorPlan(raw, requestRaw, read, readSource, false);
}

// Explicit dry-run for draft catalog entries. Never return an import-plan kind.
export async function compileActorCandidate(raw: unknown, requestRaw: unknown, read: ReadComponent, readSource: ReadActorSource) {
  const plan = await compileActorPlan(raw, requestRaw, read, readSource, true);
  return { ...plan, kind: "actor-candidate-plan", checksPending: ["identity-review", ...plan.checksPending] } as const;
}
