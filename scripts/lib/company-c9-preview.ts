import { z } from "zod";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { companyRevisionPinSchema } from "../../packages/domain/src/company-definition.ts";
import { procedureSchema, triggerSchema, authorityRuleSchema } from "../../packages/domain/src/kernel-contracts.ts";
import { previewCompanyDefinition } from "./viva-domain-plan.ts";

const teamSchema=z.strictObject({personas:z.array(z.strictObject({id:z.string().min(1),sopIds:z.array(z.string().min(1))})).max(1000)});
const bindingSchema=z.strictObject({personaId:z.string().min(1),positionId:z.string().min(1),sopId:z.string().min(1),procedure:companyRevisionPinSchema});
const nativeSchema=z.strictObject({tenantId:z.string().min(1),revision:z.number().int().positive(),profile:companyRevisionPinSchema,businessSchema:companyRevisionPinSchema,enterpriseDomain:companyRevisionPinSchema,organization:companyRevisionPinSchema,positionIds:z.array(z.string().min(1)),bindings:z.array(bindingSchema),procedures:z.array(procedureSchema),triggers:z.array(triggerSchema).default([]),rules:z.array(authorityRuleSchema).default([])});
/** Editorial preview only. Native snapshot must be resolved by a trusted server
 * from authorized, reviewed records; never accept it from a client. Legacy team
 * names are not actor IDs or positions. No inferred role, procedure or grant. */
export function compileCompanyTeamPreview(tenantId:string,rawTeam:unknown,rawNative:unknown){
 const team=teamSchema.parse(rawTeam);
 const native=nativeSchema.parse(rawNative);
 if(native.tenantId!==tenantId)throw Error("C9_NATIVE_SCOPE");
 if(new Set(team.personas.map(p=>p.id)).size!==team.personas.length)throw Error("C9_DUPLICATE_PERSONA");
 const key=(personaId:string,sopId:string)=>JSON.stringify([personaId,sopId]);
 const bindings=new Map(native.bindings.map(b=>[key(b.personaId,b.sopId),b]));
 if(bindings.size!==native.bindings.length)throw Error("C9_AMBIGUOUS_ASSIGNMENT");
 const procedures=new Map(native.procedures.map(p=>[p.id,p]));
 if(procedures.size!==native.procedures.length)throw Error("C9_AMBIGUOUS_PROCEDURE");
 if(native.triggers.some(t=>t.tenantId!==tenantId)||native.rules.some(r=>r.tenantId!==tenantId))throw Error("C9_KERNEL_SCOPE");
 const catalog:unknown[]=[
 {kind:"profile",tenantId,...native.profile},{kind:"businessSchema",tenantId,...native.businessSchema},
 {kind:"enterpriseDomain",tenantId,...native.enterpriseDomain},{kind:"organization",tenantId,...native.organization,positionIds:native.positionIds},
 ...native.procedures.map(p=>({kind:"sop",tenantId,id:p.id,revision:p.version,digest:digest(p)}))];
 const processes=[];
 const used=new Set<string>();
 for(const person of team.personas){
   if(new Set(person.sopIds).size!==person.sopIds.length)throw Error("C9_DUPLICATE_ASSIGNMENT");
   for(const sopId of person.sopIds){
     const k=key(person.id,sopId),binding=bindings.get(k);
     if(!binding)throw Error("C9_ASSIGNMENT_UNRESOLVED:"+k);
     const procedure=procedures.get(binding.procedure.id);
     if(!procedure||procedure.version!==binding.procedure.revision||digest(procedure)!==binding.procedure.digest)throw Error("C9_PROCEDURE_DRIFT");
     used.add(k);
     processes.push({id:"assignment-"+digest([person.id,sopId]).slice(0,40),label:procedure.name,objective:procedure.name,responsiblePositionId:binding.positionId,sopRefs:[binding.procedure]});
   }
 }
 if(used.size!==bindings.size)throw Error("C9_UNUSED_BINDING");
 const preview=previewCompanyDefinition({schemaVersion:"1.0",tenantId,revision:native.revision,profile:native.profile,businessSchema:native.businessSchema,enterpriseDomain:native.enterpriseDomain,organization:native.organization,processes,authority:"none"},tenantId,catalog);
 return {...preview,legacyTeamDigest:digest(team),assignmentCount:used.size,professionalCount:team.personas.length,authority:"none" as const,installable:false as const};
}
