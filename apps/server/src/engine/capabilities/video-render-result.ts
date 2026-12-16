import { z } from "zod";
const id=z.string().regex(/^[a-f0-9]{32}$/);
const jobSchema=z.object({id,project_id:id,kind:z.string().min(1),status:z.enum(["queued","running","done","error","cancelled","unknown"]),message:z.string(),outputs:z.array(z.object({name:z.string(),url:z.string(),srt:z.string().nullable()})).max(1000),revision:z.number().int().nonnegative().optional(),mode:z.enum(["preview","export"]).optional()});
/** Local mapping of @agntia/video 0.4.0 Job. Never dispatches or downloads. */
export function projectVideoRender(raw:unknown,expected:{projectId:string;jobId:string;revision:number;mode:"preview"|"export"}){
 const job=jobSchema.parse(raw);
 if(job.project_id!==expected.projectId||job.id!==expected.jobId||job.kind!==expected.mode)throw Error("VIDEO_JOB_SCOPE");
 if(job.revision!==expected.revision||job.mode!==expected.mode)throw Error("VIDEO_RENDER_UNVERIFIED");
 if(job.status==="queued"||job.status==="running")return {status:"accepted" as const,outputs:[]};
 if(job.status==="cancelled")return {status:"cancelled" as const,outputs:[]};
 if(job.status==="error"||job.status==="unknown")return {status:"unknown" as const,outputs:[]};
 if(!job.outputs.length)throw Error("VIDEO_RENDER_UNVERIFIED");
 const prefix="/api/projects/"+job.project_id+"/renders/"+job.id+"/";
 const seen=new Set<string>();
 const outputs=job.outputs.map(output=>{
  if(!output.url.startsWith(prefix)||! /^(podcast|clip-\d{2})\.mp4$/.test(output.url.slice(prefix.length))||seen.has(output.url))throw Error("VIDEO_OUTPUT_SCOPE");
  if(output.srt!==null&&output.srt!==output.url.replace(/\.mp4$/,".srt"))throw Error("VIDEO_OUTPUT_SCOPE");
  seen.add(output.url);return output;
 });
 return {status:"reported-done" as const,outputs};
}
