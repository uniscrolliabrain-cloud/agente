import { z } from "zod";
import { actorIdSchema } from "./actors/manifest.ts";
const hhmm=z.string().regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/);
const windowSchema=z.strictObject({weekday:z.number().int().min(0).max(6),start:hhmm,end:hhmm})
  .refine(w=>w.start<w.end,"Window must end after start; split overnight windows");
export const companyScheduleSchema=z.strictObject({
 id:z.string().min(1).max(200),tenantId:z.string().min(1).max(100).refine(v=>v!=="system"&&!v.includes(":")&&v.trim()===v),
 revision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
 positionId:actorIdSchema,timeZone:z.string().min(1).max(100).refine(v=>{
 try{new Intl.DateTimeFormat("en",{timeZone:v});return true;}catch{return false;}
 }),enabled:z.boolean(),windows:z.array(windowSchema).max(100),
}).superRefine((s,ctx)=>{
 for(let i=0;i<s.windows.length;i++)for(let j=i+1;j<s.windows.length;j++){
 const a=s.windows[i]!,b=s.windows[j]!;
 if(a.weekday===b.weekday&&a.start<b.end&&b.start<a.end)
 ctx.addIssue({code:"custom",path:["windows",j],message:"Overlapping working windows"});
 }
});
export type CompanySchedule=z.infer<typeof companyScheduleSchema>;
