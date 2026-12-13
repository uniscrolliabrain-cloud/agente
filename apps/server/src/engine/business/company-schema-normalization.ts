import { createHash } from "node:crypto";
import { z } from "zod";
import { AppError } from "../../errors.ts";
import { businessSchemaV2Schema, fieldTypeSchema, type BusinessSchemaV2 } from "../../../../../packages/domain/src/business-schema.ts";

const record = z.record(z.string(),z.unknown());
const sourceSchema = z.object({id:z.string(),tenantId:z.string().min(1),version:z.string().optional(),createdAt:z.iso.datetime({offset:true}).optional(),updatedAt:z.iso.datetime({offset:true}).optional(),entities:z.array(record).max(200),relations:z.array(record).max(200).default([])}).passthrough();
const normalizedSchema = businessSchemaV2Schema.extend({createdAt:businessSchemaV2Schema.shape.createdAt.optional(),updatedAt:businessSchemaV2Schema.shape.updatedAt.optional()});
// Historic rows can carry the full schema without the publication timestamps.
export type NormalizedCompanySchema = Omit<BusinessSchemaV2, "createdAt" | "updatedAt"> & Partial<Pick<BusinessSchemaV2, "createdAt" | "updatedAt">>;
function unique(values:string[],code:string){if(new Set(values).size!==values.length)throw Error(code);}
export function normalizeCompanySchema(raw:unknown,tenantId:string): NormalizedCompanySchema {
 const source=sourceSchema.parse(raw);
 if(source.id!=="default"||source.tenantId!==tenantId)throw Error("COMPANY_SCHEMA_ROW_SCOPE");
 const entities=source.entities.map(e=>{
   // AG3_SCHEMA_TYPES_V1 (MT01 PS02) — preserve the graph's 422 before Zod parses V2.
   if (Array.isArray(e.fields)) {
     for (const field of e.fields) {
       if (typeof field?.type === "string" && !fieldTypeSchema.safeParse(field.type).success) {
         throw new AppError(`Entity ${e.type} field ${field.name} has unknown type ${field.type}`, 422);
       }
     }
   }
   const states=z.array(z.union([z.string(),record])).parse(e.states??[]);
   if(states.some(s=>typeof s==="string")&&states.some(s=>typeof s!=="string"))throw Error("COMPANY_SCHEMA_MIXED_STATES");
   if(e.initialState!==undefined&&(typeof e.initialState!=="string"||!states.some(s=>typeof s==="string"?s===e.initialState:s.name===e.initialState)))throw Error("COMPANY_SCHEMA_INITIAL_STATE");
   return {...e,states:states.map(s=>{
     if(typeof s==="string")return {name:s,initialState:s===e.initialState};
     if(e.initialState!==undefined&&Boolean(s.initialState)!==(s.name===e.initialState))throw Error("COMPANY_SCHEMA_INITIAL_CONFLICT");
     return s;
   })};
 });
 const relations=source.relations.map(r=>{
   if(r.from!==undefined&&r.fromType!==undefined&&r.from!==r.fromType||r.to!==undefined&&r.toType!==undefined&&r.to!==r.toType)throw Error("COMPANY_SCHEMA_RELATION_CONFLICT");
   return {...r,fromType:r.fromType??r.from,toType:r.toType??r.to};
 });
 const result=normalizedSchema.parse({...source,entities,relations});
 unique(result.entities.map(e=>e.type),"COMPANY_SCHEMA_DUPLICATE_ENTITY");
 unique(result.relations.map(r=>r.type),"COMPANY_SCHEMA_DUPLICATE_RELATION");
 const types=new Set(result.entities.map(e=>e.type));
 for(const e of result.entities){
   unique(e.fields.map(f=>f.name),"COMPANY_SCHEMA_DUPLICATE_FIELD");
   unique(e.states.map(s=>s.name),"COMPANY_SCHEMA_DUPLICATE_STATE");
   if(e.states.filter(s=>s.initialState).length>1)throw Error("COMPANY_SCHEMA_INITIAL_CONFLICT");
 }
 for(const r of result.relations)if(!types.has(r.fromType)||!types.has(r.toType))throw Error("COMPANY_SCHEMA_UNKNOWN_ENDPOINT");
 return result;
}
function digest(value:unknown){return createHash("sha256").update(JSON.stringify(value,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v)).digest("hex");}
/** Offline inventory only. Caller supplies an authorized, complete export and
 * independently verified historical member IDs. No database access or adoption. */
export function planCompanySchemaReconciliation(tenantId:string,rows:readonly {owner:string;data:unknown}[],verifiedOwners:readonly string[]){
 if(!tenantId||tenantId.includes(":")||tenantId==="system")throw Error("COMPANY_SCHEMA_SCOPE_MISMATCH");
 const canonical=tenantId+":"+tenantId;
 const known=new Set(verifiedOwners.filter(x=>x&&!x.includes(":")&&x!=="system"));
 const evidence=rows.map(row=>{
   const kind=row.owner===canonical?"canonical":row.owner===tenantId?"flat-tenant":row.owner.startsWith(tenantId+":")&&known.has(row.owner.slice(tenantId.length+1))?"scoped-owner":known.has(row.owner)?"flat-owner":"unresolved";
   try{
     const {createdAt,updatedAt,...semantic}=normalizeCompanySchema(row.data,tenantId);
     return {owner:row.owner,kind,digest:digest(semantic),sourceDigest:digest(row.data),valid:true};
   }catch{return {owner:row.owner,kind,digest:null,sourceDigest:digest(row.data??null),valid:false};}
 });
 const unresolved=evidence.some(e=>!e.valid||e.kind==="unresolved"||e.kind==="flat-owner"||e.kind==="flat-tenant");
 const conflict=new Set(evidence.map(e=>e.digest).filter(Boolean)).size>1;
 const status=unresolved?"unresolved":conflict?"conflict":evidence.length===0?"empty":evidence.length===1&&evidence[0].kind==="canonical"?"canonical_only":"review_required";
 return {tenantId,status,evidence,writeAllowed:false as const,requiresReview:status!=="canonical_only"&&status!=="empty"};
}
