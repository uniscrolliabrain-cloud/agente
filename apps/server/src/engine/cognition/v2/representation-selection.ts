import { z } from "zod";
import { semanticIdentitySchema, semanticKey } from "../../../../../../packages/domain/src/semantic-lexicon.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { CognitiveGraphQuery } from "./graph.ts";
import { capabilityContractSchema } from "../../../../../../packages/domain/src/capability.ts";
import type { CapabilityProvider } from "../../capabilities/registry.ts";
import { authorizedConversationProfile } from "../../agents/personas/conversation-profile.ts";
import { readPublishedActorProfessionalContext } from "../../agents/personas/actor-knowledge.ts";
import type { PersonaRegistry } from "../../agents/personas/registry.ts";
import { digest } from "./storage.ts";

export const representationRequestSchema=z.strictObject({
  target:semanticIdentitySchema,
  preferred:semanticIdentitySchema.refine(s=>["app","metaapp","workspace","view","component"].includes(s.family)).optional(),
  modes:z.array(z.enum(["static","adaptive","served"])).min(1).max(3).refine(m=>new Set(m).size===m.length,"Duplicate representation mode"),
});
type Request=z.infer<typeof representationRequestSchema>;
type Discovery=NonNullable<Awaited<ReturnType<CognitiveGraphQuery["representations"]>>>;
type Surface=Discovery["surfaces"][number];
type ActorProvider={
  registry:Pick<PersonaRegistry,"get">;
  resolvePersona:(identity:CognitiveIdentity,key:string)=>Promise<string|null>;
  reconcile?:(tenantId:string)=>Promise<void>;
};

export class RepresentationSelection {
  constructor(private readonly graph:CognitiveGraphQuery,
    // Trusted PDP must evaluate the requested target as well as the surface.
    private readonly canRepresent:(identity:CognitiveIdentity,surface:Surface,target:Request["target"])=>Promise<boolean>,
    private readonly capabilities?:CapabilityProvider,
    private readonly actors?:ActorProvider) {}
  async select(rawIdentity:CognitiveIdentity,raw:unknown){
    const identity=structuredClone(rawIdentity);
    const request=representationRequestSchema.parse(raw);
    const authorize=()=>this.graph.context.assertAuthorized(structuredClone(identity));
    await authorize();
    const readCapability=async()=>{
      if(request.target.family!=="capability")return null;
      const provider=this.capabilities;
      if(!provider)throw Error("REPRESENTATION_CAPABILITY_PROVIDER_REQUIRED");
      if(!provider.getFresh)throw Error("REPRESENTATION_FRESH_CAPABILITY_PROVIDER_REQUIRED");
      const raw=await provider.getFresh(identity.tenantId,request.target.key);
      if(!raw)return null;
      const contract=capabilityContractSchema.parse(raw);
      if(contract.id!==request.target.key)throw Error("REPRESENTATION_CAPABILITY_ID_MISMATCH");
      let bundle:null|{revision:number;publicationDigest:string|null}=null;
      if(provider.resolveBundle){
        const fresh=await provider.resolveBundle(identity.tenantId,true);
        if(!Number.isSafeInteger(fresh.version)||fresh.version<1||
          (fresh.publicationDigest!==undefined&&!/^[a-f0-9]{64}$/.test(fresh.publicationDigest)))
          throw Error("REPRESENTATION_CAPABILITY_BUNDLE_INVALID");
        const matches=fresh.capabilities.filter(c=>c.id===contract.id);
        if(matches.length!==1||digest(capabilityContractSchema.parse(matches[0]))!==digest(contract))
          throw Error("REPRESENTATION_CAPABILITY_CHANGED_RETRY");
        bundle={revision:fresh.version,publicationDigest:fresh.publicationDigest??null};
      }
      return {id:contract.id,version:contract.version,digest:digest(contract),bundle};
    };
    const readActor=async()=>{
      if(request.target.family!=="actor")return null;
      const provider=this.actors;
      if(!provider)throw Error("REPRESENTATION_ACTOR_PROVIDER_REQUIRED");
      if(!provider.reconcile)throw Error("REPRESENTATION_FRESH_ACTOR_PROVIDER_REQUIRED");
      await provider.reconcile(identity.tenantId);
      const personaId=await provider.resolvePersona(structuredClone(identity),request.target.key);
      if(!personaId)return null;
      const profile=authorizedConversationProfile(provider.registry,identity,personaId);
      if(!profile)return null;
      const entry=provider.registry.get(identity.tenantId,personaId);
      if(!entry||entry.persona.metadata.identityId!==request.target.key)return null;
      const publication=await readPublishedActorProfessionalContext(this.graph.context.projections.db,provider.registry,identity,personaId);
      if(!publication)return null; // legacy presentation alone is not an actor publication
      return {personaId,profileDigest:digest(profile),publicationDigest:publication.publicationDigest,
        activationRevision:publication.activationRevision,activationReceiptId:publication.activationReceiptId,
        professionalContextDigest:digest(publication)};
    };
    const load=async()=>{
      const result=await this.graph.representations(identity,request.target);
      if(!result)return null;
      if(result.tenantId!==identity.tenantId||result.authority!=="none"||result.layer!=="representation"||
         !result.publicationEventId||!/^[a-f0-9]{64}$/.test(result.manifestDigest)||
         !Number.isSafeInteger(result.revision)||result.revision<1||
         !Number.isSafeInteger(result.lexiconRevision)||result.lexiconRevision<1||result.surfaces.length>50||
         new Set(result.surfaces.map(s=>semanticKey(s.identity))).size!==result.surfaces.length)
        throw Error("REPRESENTATION_DISCOVERY_INVALID");
      return structuredClone(result);
    };
    const discovered=await load();
    // A bounded discovery is not the complete candidate universe. Never claim
    // an optimum or missing preference from an incomplete window.
    if(!discovered||discovered.truncated){await authorize();return null;}
    const actor=await readActor();
    if(request.target.family==="actor"&&!actor){await authorize();return null;}
    const capability=await readCapability();
    if(request.target.family==="capability"&&!capability){await authorize();return null;}
    const candidates=discovered.surfaces.filter(s=>request.modes.includes(s.mode))
      .filter(s=>!request.preferred||semanticKey(s.identity)===semanticKey(request.preferred))
      .sort((a,b)=>request.modes.indexOf(a.mode)-request.modes.indexOf(b.mode)||
        (semanticKey(a.identity)<semanticKey(b.identity)?-1:semanticKey(a.identity)>semanticKey(b.identity)?1:0));
    const allowed=async(surface:Surface)=>{
      await authorize();
      const permitted=await this.canRepresent(structuredClone(identity),structuredClone(surface),structuredClone(request.target));
      return permitted===true;
    };
    const choose=async()=>{
      for(const surface of candidates)if(await allowed(surface))return surface;
      return null;
    };
    const selected=await choose();
    const current=await load();
    if(!current||digest(current)!==digest(discovered))throw Error("REPRESENTATION_CHANGED_RETRY");
    if(digest(await readCapability())!==digest(capability))throw Error("REPRESENTATION_CAPABILITY_CHANGED_RETRY");
    if(digest(await readActor())!==digest(actor))throw Error("REPRESENTATION_ACTOR_CHANGED_RETRY");
    // Recheck the entire ranked prefix (including earlier denials), not just
    // the chosen surface. Do not silently fall back after a policy change.
    const reselected=await choose();
    if(digest(reselected)!==digest(selected))throw Error("REPRESENTATION_POLICY_CHANGED_RETRY");
    const final=await load();
    if(!final||digest(final)!==digest(discovered))throw Error("REPRESENTATION_CHANGED_RETRY");
    if(digest(await readCapability())!==digest(capability))throw Error("REPRESENTATION_CAPABILITY_CHANGED_RETRY");
    if(digest(await readActor())!==digest(actor))throw Error("REPRESENTATION_ACTOR_CHANGED_RETRY");
    await authorize();
    if(!selected)return null;
    if(!await allowed(selected))throw Error("REPRESENTATION_POLICY_CHANGED_RETRY");
    await authorize();
    const provenance={tenantId:identity.tenantId,actorId:identity.actorId,
      publicationEventId:final.publicationEventId,manifestDigest:final.manifestDigest,lexiconRevision:final.lexiconRevision,
      ontologyRevision:final.revision,target:request.target,surface:selected.identity,
      surfaceRevision:selected.revision,mode:selected.mode,selectionRule:"ordered-mode-semantic-key-v1" as const,
      capability,actor,requestDigest:digest(request),truncated:false};
    return {surface:selected,provenance,decisionDigest:digest(provenance),authority:"none" as const};
  }
}
