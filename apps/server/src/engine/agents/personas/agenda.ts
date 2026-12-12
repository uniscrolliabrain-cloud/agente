import { z } from "zod";
import type { Store } from "../../../db.ts";
import type { TenantService } from "../../tenant.ts";
import { readOwnProfessionalProfile } from "../../actors/professional-profile.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import { digest } from "../../authority/gate.ts";
import { companyScheduleSchema, type CompanySchedule } from "../../../../../../packages/domain/src/company-schedule.ts";
import { sopSchema } from "../../../../../../packages/domain/src/sop.ts";
import { parseCron } from "../../sop-triggers.ts";

const agendaInputSchema=z.strictObject({
 tenantId:z.string().min(1).max(100),positionId:z.string().min(1).max(200),
 date:z.iso.date(),schedule:companyScheduleSchema,suspended:z.boolean(),
 sops:z.array(z.strictObject({id:sopSchema.shape.id,version:sopSchema.shape.version,
 name:sopSchema.shape.name,active:z.boolean(),trigger:sopSchema.shape.trigger})).max(100),
});
/** Pure read projection. The caller must supply authorized, revision-pinned
 * SOPs assigned to this position, verified schedule and fresh tenant state.
 * No dispatch, claims, persistence or execution authority.
 * UTC cron semantics are identical to the existing runtime parser.
 */
export function projectDailyAgenda(raw:unknown,expectedTenantId:string){
 const input=agendaInputSchema.parse(raw);
 const {tenantId,positionId,date,suspended}=input;
 const schedule:CompanySchedule=input.schedule;
 if(tenantId!==expectedTenantId||schedule.tenantId!==tenantId||schedule.positionId!==positionId)
 throw Error("AGENDA_SCOPE_MISMATCH");
 if(new Set(input.sops.map(s=>s.id)).size!==input.sops.length)throw Error("AGENDA_DUPLICATE_SOP");
 const entries:Array<{id:string;sopId:string;sopVersion:number;at:string;title:string;state:"planned";authority:"none"}>=[];
 const base={tenantId,positionId,date,timeZone:schedule.timeZone,scheduleRevision:schedule.revision,authority:"none" as const};
 if(suspended||!schedule.enabled)return {...base,state:"suspended" as const,entries};
 const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:schedule.timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 const weekday=new Date(date+"T00:00:00Z").getUTCDay();
 const windows=schedule.windows.filter(w=>w.weekday===weekday);
 const recurring=input.sops.filter(s=>s.active&&s.trigger.type==="cron").map(s=>({s,matches:parseCron(s.trigger.value)}));
 // Scan UTC minutes around the local date; DST folds remain distinct UTC
 // occurrences and gaps are not invented. The runtime alone may dispatch.
 const utc=Date.parse(date+"T00:00:00Z");
 for(let ms=utc-86400000;ms<utc+172800000;ms+=60000){
 const instant=new Date(ms);
 const parts=Object.fromEntries(fmt.formatToParts(instant).map(p=>[p.type,p.value]));
 if([parts.year,parts.month,parts.day].join("-")!==date)continue;
 const local=parts.hour+":"+parts.minute;
 if(!windows.some(w=>w.start<=local&&local<w.end))continue;
 for(const {s,matches} of recurring){
 if(!matches(instant))continue;
 if(entries.length>=5000)throw Error("AGENDA_PROJECTION_LIMIT");
 const at=instant.toISOString();
 entries.push({id:JSON.stringify([tenantId,positionId,s.id,s.version,at]),sopId:s.id,sopVersion:s.version,at,title:s.name,state:"planned",authority:"none"});
 }
 }
 entries.sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
 return {...base,state:"projected" as const,entries};
}

const pageSchema=z.strictObject({limit:z.number().int().min(1).max(200).default(50),cursor:z.string().max(4096).optional()});
const cursorSchema=z.strictObject({snapshot:z.string().min(1),lastId:z.string().min(1)});
/** D13: bounded read pages over a fresh, authorized projection.
 * A cursor is a position, not authorization. Re-project on every page and
 * reject drift instead of silently skipping or duplicating occurrences.
 * Never use projected IDs as runtime claims or proof of execution.
 */
export function pageDailyAgenda(raw:unknown,expectedTenantId:string,options:unknown={}){
 const request=pageSchema.parse(options);
 const input=agendaInputSchema.parse(raw);
 const projection=projectDailyAgenda(input,expectedTenantId);
 // Bind the cursor to all input pins, including inactive SOPs or changed windows
 // that happen to leave this day\x27s visible occurrences unchanged.
 const snapshot=digest({input:{...input,sops:[...input.sops].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)},projection});
 let offset=0;
 if(request.cursor){
  let cursor:z.infer<typeof cursorSchema>;
  try{cursor=cursorSchema.parse(JSON.parse(request.cursor));}catch{throw Error("AGENDA_CURSOR_INVALID");}
  if(cursor.snapshot!==snapshot)throw Error("AGENDA_CURSOR_STALE");
  const index=projection.entries.findIndex(entry=>entry.id===cursor.lastId);
  if(index<0)throw Error("AGENDA_CURSOR_INVALID");
  offset=index+1;
 }
 const entries=projection.entries.slice(offset,offset+request.limit);
 const last=entries.at(-1);
 const nextCursor=last&&offset+entries.length<projection.entries.length
  ?JSON.stringify({snapshot,lastId:last.id}):null;
 const conflicts=conflictsFromProjection(projection).conflicts;
 const visibleIds=new Set(entries.map(e=>e.id));
 return {...projection,entries,nextCursor,snapshot,total:projection.entries.length,
  conflicts:conflicts.filter(c=>c.occurrenceIds.some(id=>visibleIds.has(id)))};
}

/** A collision is advisory, never a resource lease. Simultaneous occurrences
 * for one position may compete even if their SOPs differ. */
export function projectAgendaConflicts(raw:unknown,expectedTenantId:string){
 const projection=projectDailyAgenda(raw,expectedTenantId);
 return conflictsFromProjection(projection);
}
function conflictsFromProjection(projection:ReturnType<typeof projectDailyAgenda>){
 const groups=new Map<string,string[]>();
 for(const entry of projection.entries){
  const ids=groups.get(entry.at)??[];
  ids.push(entry.id);
  groups.set(entry.at,ids);
 }
 return {tenantId:projection.tenantId,positionId:projection.positionId,date:projection.date,
  scheduleRevision:projection.scheduleRevision,
  conflicts:[...groups.entries()].filter(([,ids])=>ids.length>1)
    .map(([at,occurrenceIds])=>({at,occurrenceIds,kind:"position-overlap" as const})),
  authority:"none" as const,leaseGranted:false as const};
}

const agendaReadRequest=z.strictObject({positionId:z.string().min(1).max(200),date:z.iso.date(),
 limit:z.number().int().min(1).max(200).default(50),cursor:z.string().max(16384).optional()});
const readBindingSchema=z.strictObject({
 tenantId:z.string().min(1),actorId:z.string().min(1),positionId:z.string().min(1),
 principalRevision:z.string().min(1).max(200),assignmentDigest:z.string().regex(/^[a-f0-9]{64}$/),
 input:agendaInputSchema
});
export interface AgendaReadDeps {
 /** Resolve from native membership, current professional assignments, schedule
  * and authorized SOP pins. Must reject revoked or unverified principals. */
 resolveAuthorized(scope:{tenantId:string;actorId:string},positionId:string,date:string):Promise<unknown>;
}
/** Scoped, bounded read only. The client never supplies schedules or SOP pins.
 * A second native read rejects concurrent edits and revocation. No scheduler. */
export async function readProfessionalAgenda(deps:AgendaReadDeps,raw:unknown){
 const request=agendaReadRequest.parse(raw);
 const scope=currentTenantScope();
 if(!scope)throw Error("AGENDA_SCOPE_REQUIRED");
 const binding=readBindingSchema.parse(await deps.resolveAuthorized(scope,request.positionId,request.date));
 if(binding.tenantId!==scope.tenantId||binding.actorId!==scope.actorId||
    binding.positionId!==request.positionId||binding.input.date!==request.date||
    binding.input.positionId!==request.positionId)throw Error("AGENDA_READ_BINDING");
 const bindingDigest=digest(binding);
 // Wrap the existing cursor with the authenticated assignment and principal
 // revision so it cannot be reused after a role or publication changes.
 const cursorShape=z.strictObject({bindingDigest:z.string().regex(/^[a-f0-9]{64}$/),inner:z.string().max(4096)});
 let inner:string|undefined;
 if(request.cursor){
  let parsed:z.infer<typeof cursorShape>;
  try{parsed=cursorShape.parse(JSON.parse(request.cursor));}catch{throw Error("AGENDA_CURSOR_INVALID");}
  if(parsed.bindingDigest!==bindingDigest)throw Error("AGENDA_CURSOR_STALE");
  inner=parsed.inner;
 }
 const page=pageDailyAgenda(binding.input,scope.tenantId,{limit:request.limit,...(inner?{cursor:inner}:{})});
 const latest=readBindingSchema.parse(await deps.resolveAuthorized(scope,request.positionId,request.date));
 if(digest(latest)!==bindingDigest)throw Error("AGENDA_READ_STALE");
 const active=currentTenantScope();
 if(!active||active.tenantId!==scope.tenantId||active.actorId!==scope.actorId)throw Error("AGENDA_SCOPE_CHANGED");
 return {...page,nextCursor:page.nextCursor?JSON.stringify({bindingDigest,inner:page.nextCursor}):null,
  assignmentDigest:binding.assignmentDigest,execution:"unverified" as const};
}

/** Human self-agenda adapter: the native self-profile reader checks membership,
 * active user, tenant state, physical RLS owner and profile revision.
 * Position references are descriptive; a separate native assignment/catalog
 * reader must independently authorize the precise position and SOP pins. */
export function createHumanAgendaReader(db:Store,tenants:TenantService,assignments:AgendaReadDeps){
 const deps:AgendaReadDeps={async resolveAuthorized(scope,positionId,date){
   const profile=await readOwnProfessionalProfile(db,tenants,{tenantId:scope.tenantId,userId:scope.actorId});
   if(!profile||!profile.positionRefs.includes(positionId)||!profile.scheduleRef)
     throw Error("AGENDA_PROFILE_UNAVAILABLE");
   const authorized=readBindingSchema.parse(await assignments.resolveAuthorized(scope,positionId,date));
   if(authorized.tenantId!==scope.tenantId||authorized.actorId!==scope.actorId||
      authorized.positionId!==positionId||authorized.input.positionId!==positionId||
      authorized.input.schedule.id!==profile.scheduleRef||authorized.input.date!==date)
     throw Error("AGENDA_PROFILE_BINDING");
   const latest=await readOwnProfessionalProfile(db,tenants,{tenantId:scope.tenantId,userId:scope.actorId});
   if(!latest||digest(latest)!==digest(profile))throw Error("AGENDA_PROFILE_CHANGED");
   return {...authorized,principalRevision:digest([authorized.principalRevision,profile.revision,digest(profile)])};
 }};
 return (request:unknown)=>readProfessionalAgenda(deps,request);
}
