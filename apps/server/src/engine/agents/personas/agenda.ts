import { z } from "zod";
import { companyScheduleSchema, type CompanySchedule } from "../../../../../../packages/domain/src/company-schedule.ts";
import { sopSchema } from "../../../../../../packages/domain/src/sop.ts";
import { parseCron } from "../../sop-triggers.ts";

const agendaInputSchema=z.strictObject({
 tenantId:z.string().min(1),positionId:z.string().min(1),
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
