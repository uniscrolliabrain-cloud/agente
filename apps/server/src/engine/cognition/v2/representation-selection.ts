import { z } from "zod";
import { semanticIdentitySchema, semanticKey } from "../../../../../../packages/domain/src/semantic-lexicon.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { CognitiveGraphQuery } from "./graph.ts";
import { capabilityContractSchema } from "../../../../../../packages/domain/src/capability.ts";
import type { CapabilityProvider } from "../../capabilities/registry.ts";
import { authorizedConversationProfile } from "../../agents/personas/conversation-profile.ts";
import type { PersonaRegistry } from "../../agents/personas/registry.ts";
import { digest } from "./storage.ts";

export const representationRequestSchema=z.strictObject({
  target:semanticIdentitySchema,
  preferred:semanticIdentitySchema.optional(),
  modes:z.array(z.enum(["static","adaptive","served"])).min(1).max(3),
});
type Discovery=NonNullable<Awaited<ReturnType<CognitiveGraphQuery["representations"]>>>;
type Surface=Discovery["surfaces"][number];
export class RepresentationSelection {
  constructor(private readonly graph:CognitiveGraphQuery,
    private readonly canRepresent:(identity:CognitiveIdentity,surface:Surface)=>Promise<boolean>,
    private readonly capabilities?:CapabilityProvider,
    private readonly actors?: { registry:Pick<PersonaRegistry,"get">; resolvePersona:(identity:CognitiveIdentity,key:string)=>Promise<string|null> }) {}
  async select(identity:CognitiveIdentity,raw:unknown){
    const request=representationRequestSchema.parse(raw);
    await this.graph.context.assertAuthorized(identity);
    const readCapability=async()=>{
      if(request.target.family!=="capability")return null;
      if(!this.capabilities)throw Error("REPRESENTATION_CAPABILITY_PROVIDER_REQUIRED");
      if(!this.capabilities.getFresh)throw Error("REPRESENTATION_FRESH_CAPABILITY_PROVIDER_REQUIRED");
      const raw=await this.capabilities.getFresh(identity.tenantId,request.target.key);
      if(!raw)return null;
      const contract=capabilityContractSchema.parse(raw);
      if(contract.id!==request.target.key)throw Error("REPRESENTATION_CAPABILITY_ID_MISMATCH");
      return {id:contract.id,version:contract.version,digest:digest(contract)};
    };
    const readActor=async()=>{
      if(request.target.family!=="actor")return null;
      if(!this.actors)throw Error("REPRESENTATION_ACTOR_PROVIDER_REQUIRED");
      const personaId=await this.actors.resolvePersona(identity,request.target.key);
      if(!personaId)return null;
      const profile=authorizedConversationProfile(this.actors.registry,identity,personaId);
      return profile?{personaId,profileDigest:digest(profile)}:null;
    };
    const actor=await readActor();
    if(request.target.family==="actor"&&!actor)return null;
    const capability=await readCapability();
    if(request.target.family==="capability"&&!capability)return null;
    const discovered=await this.graph.representations(identity,request.target);
    if(!discovered)return null;
    const candidates=discovered.surfaces.filter(s=>request.modes.includes(s.mode))
      .filter(s=>!request.preferred||semanticKey(s.identity)===semanticKey(request.preferred))
      .sort((a,b)=>request.modes.indexOf(a.mode)-request.modes.indexOf(b.mode)||
        (semanticKey(a.identity)<semanticKey(b.identity)?-1:semanticKey(a.identity)>semanticKey(b.identity)?1:0));
    for(const surface of candidates){
      if(!await this.canRepresent(identity,surface))continue;
      const current=await this.graph.representations(identity,request.target);
      if(!current||current.manifestDigest!==discovered.manifestDigest||current.publicationEventId!==discovered.publicationEventId||
        !current.surfaces.some(s=>digest(s)===digest(surface)))throw Error("REPRESENTATION_CHANGED_RETRY");
      if(!await this.canRepresent(identity,surface))throw Error("REPRESENTATION_DENIED");
      if(digest(await readCapability())!==digest(capability))throw Error("REPRESENTATION_CAPABILITY_CHANGED_RETRY");
      if(digest(await readActor())!==digest(actor))throw Error("REPRESENTATION_ACTOR_CHANGED_RETRY");
      await this.graph.context.assertAuthorized(identity);
      const provenance={tenantId:identity.tenantId,actorId:identity.actorId,
        publicationEventId:current.publicationEventId,manifestDigest:current.manifestDigest,lexiconRevision:current.lexiconRevision,
        ontologyRevision:current.revision,target:request.target,surface:surface.identity,
        surfaceRevision:surface.revision,mode:surface.mode,selectionRule:"ordered-mode-semantic-key-v1" as const,
        capability,actor,requestDigest:digest(request),truncated:current.truncated};
      return {surface,provenance,decisionDigest:digest(provenance),authority:"none" as const};
    }
    return null;
  }
}