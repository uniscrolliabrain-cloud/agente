import {z} from "zod";
import {actorScreenCategories,actorScreenIds,actorScreenAuditSource,type ActorScreenId} from "../../../../../../packages/domain/src/actor-screen-catalog.ts";
import {cognitiveIdentitySchema,type CognitiveIdentity} from "../../../../../../packages/domain/src/cognition-v2.ts";
import {agentPersonaSchema} from "../../../../../../packages/domain/src/agent-persona.ts";
import {currentTenantScope} from "../../../tenant-scope.ts";
import type {ContextServingFacade} from "../../cognition/v2/context.ts";
import {digest} from "../../cognition/v2/storage.ts";
import {readPublishedActorProfessionalContext} from "./actor-knowledge.ts";
import type {PersonaRegistry} from "./registry.ts";

export const actorScreenIdSchema=z.enum(actorScreenIds);
const personaIdSchema=z.string().min(1).max(80).regex(/^[a-z][a-z0-9-]*$/);
type Source={kind:"actor-publication"|"activation-receipt"|"professional-context";id:string;digest:string;revision:number};
type FieldValue={status:"declared"|"verified";value:unknown;source:Source;meaning:string};
type Field=({name:string}&FieldValue)|{name:string;status:"unavailable";value:null;reason:"source-not-bound"};
type Values=Readonly<Record<string,Readonly<Record<string,FieldValue>>>>;

/** This is a read projection, not a second ontology, store, memory or agent.
 * Field names are audit candidates; only exact native mappings are populated. */
export function projectActorScreen(screen:ActorScreenId,values:Values){
  return actorScreenCategories.filter(category=>category.screen===screen).map(category=>({
    id:category.id,label:category.label,cadence:category.cadence,dataPlane:category.dataPlane,
    fields:category.atomicFields.map((name):Field=>{
      const value=values[category.id]?.[name];
      return value?{name,...value}:{name,status:"unavailable",value:null,reason:"source-not-bound"};
    }),
  }));
}

export class ActorScreenReader {
  constructor(private readonly context:ContextServingFacade,private readonly registry:Pick<PersonaRegistry,"get">,
    private readonly reconcile:(tenantId:string)=>Promise<void>){}
  async read(rawIdentity:CognitiveIdentity,rawPersonaId:string,rawScreen:unknown){
    const identity=cognitiveIdentitySchema.parse(rawIdentity),personaId=personaIdSchema.parse(rawPersonaId),screen=actorScreenIdSchema.parse(rawScreen);
    const authorize=async()=>{
      const scope=currentTenantScope();
      if(!scope||scope.tenantId!==identity.tenantId||scope.actorId!==identity.actorId||identity.owner!==identity.actorId)
        throw Error("ACTOR_SCREEN_SCOPE_DENIED");
      await this.context.assertAuthorized(identity);
    };
    const load=async()=>{
      await authorize();await this.reconcile(identity.tenantId);
      const entry=this.registry.get(identity.tenantId,personaId);
      if(!entry||!entry.activation.enabled||!entry.activation.owners.includes(identity.actorId))return null;
      const persona=agentPersonaSchema.parse(entry.persona);
      const activation=structuredClone(entry.activation);
      if(persona.id!==personaId)return null;
      const proof=await readPublishedActorProfessionalContext(this.context.projections.db,this.registry,identity,personaId);
      if(!proof)return null; // legacy/unpublished cannot serve as a governed projection
      const binding=z.object({identityId:z.string().min(1),revision:z.number().int().positive(),digest:z.string().regex(/^[a-f0-9]{64}$/)}).parse(persona.metadata);
      const current=this.registry.get(identity.tenantId,personaId);
      if(!current||digest(current.persona)!==digest(persona)||digest(current.activation)!==digest(activation))
        throw Error("ACTOR_SCREEN_CHANGED_RETRY");
      for(const id of [proof.publicationId,proof.activationReceiptId]){
        if(await this.context.projections.revoked(identity.tenantId,id))return null;
      }
      await authorize();
      return {persona,activation,proof,binding};
    };
    const first=await load();
    if(!first)return null;
    const {persona,activation,proof,binding}=first;
    const manifest:Source={kind:"actor-publication",id:proof.publicationId,digest:binding.digest,revision:binding.revision};
    const activationSource:Source={kind:"activation-receipt",id:proof.activationReceiptId,
      digest:digest(activation),revision:proof.activationRevision};
    const declared=(value:unknown,meaning:string,source=manifest):FieldValue=>({status:"declared",value,meaning,source});
    const verified=(value:unknown,meaning:string):FieldValue=>({status:"verified",value,meaning,source:manifest});
    const values:Record<string,Record<string,FieldValue>>={
      "perfil-01":{"identidad":verified({identityId:binding.identityId,personaId},"Exact installed publication binding; not authentication"),
        "alias":declared(persona.displayName,"Professional display name"),
        "revisión":verified(binding.revision,"Manifest revision matched to retained publication")},
      "perfil-03":{"puesto":declared(persona.role,"Declared professional role")},
      "perfil-04":{"tono":declared(persona.personality.tone,"Declared presentation tone"),"rasgos":declared(persona.personality.traits,"Declared traits")},
      "perfil-05":{"alcance":declared(persona.capabilities.scope,"Declared role scope, not effective authority")},
      "inteligencia-01":{"dominio":declared(persona.capabilities.domains,"Declared domains, not resolved domain registry"),
        "alcance":declared(persona.capabilities.scope,"Descriptive professional scope")},
      "programacion-06":{"procedimiento":declared(activation.sopIds,"Assigned SOP identifiers; availability, version and execution permission not established",activationSource)},
      "programacion-17":{"revisión":verified(binding.revision,"Current manifest revision only; not a history")},
      "evolucion-13":{"revisión":verified(binding.revision,"Current published identity revision; not a historical change or learning event")},
      "programacion-13":{"restricción":declared(persona.capabilities.scope,"Declared professional scope; not an effective policy or permission")},
    };
    if(persona.avatar){
      // Editorial asset declaration only. Never fetch the URL or assert availability.
      const avatar={kind:persona.avatar.kind,...(persona.avatar.seed?{seed:persona.avatar.seed}:{}),...(persona.avatar.style?{style:persona.avatar.style}:{})};
      values["perfil-02"]={"referencia audiovisual":declared(avatar,"Declared avatar descriptor; not a verified asset")};
      values["universo-01"]={"aspecto":declared(avatar,"Editorial representation only, not a business fact")};
    }
    if(proof.context){
      const professional:Source={kind:"professional-context",id:proof.publicationId,digest:proof.context.contextDigest,revision:binding.revision};
      values["inteligencia-01"]={...values["inteligencia-01"],
        "revisión":verified(binding.revision,"Revision of professional declaration, not a domain registry revision")};
      values["inteligencia-13"]={"alcance":declared({memoryClass:proof.context.memoryClass,
        trust:proof.context.trust,topicCount:proof.context.topics.length,truncated:proof.context.truncated},
        "Count of declared professional topics; not retrieved documents or measured competencies",professional)};
      values["inteligencia-14"]={"laguna":declared({unresolvedKnowledgeCount:proof.context.unresolvedKnowledgeCount,truncated:proof.context.truncated},
        "Unresolved declared references, not a measured competence deficit",professional)};
    }
    // A current activation receipt proves assignment state, not SOP execution or learning.
    values["programacion-06"]={...values["programacion-06"],
      "estado":{status:"verified",value:{assignmentRevision:proof.activationRevision,assignedCount:activation.sopIds.length},
        source:activationSource,meaning:"Current retained activation assignment; individual SOP lifecycle and execution remain unknown"}};
    const categories=projectActorScreen(screen,values);
    if(digest(await load())!==digest(first))throw Error("ACTOR_SCREEN_CHANGED_RETRY");
    await authorize();
    return {schemaVersion:"1.0" as const,tenantId:identity.tenantId,actorId:identity.actorId,personaId,identityId:binding.identityId,
      screen,publication:manifest,activation:activationSource,asOf:new Date().toISOString(),coverage:"partial" as const,
      dataMode:"published-descriptive" as const,authority:"none" as const,catalogCommit:actorScreenAuditSource.commit,categories};
  }
}
