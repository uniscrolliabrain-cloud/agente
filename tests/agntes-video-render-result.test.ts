import assert from "node:assert/strict";
import { test } from "node:test";
import { projectVideoRender } from "../apps/server/src/engine/capabilities/video-render-result.ts";
test("G38 video result is bound to the requested render",()=>{
 const projectId="a".repeat(32),jobId="b".repeat(32);
 const expected={projectId,jobId,revision:1,mode:"export" as const};
 const job={id:jobId,project_id:projectId,kind:"export",status:"done",message:"",revision:1,mode:"export",outputs:[{name:"podcast",url:`/api/projects/${projectId}/renders/${jobId}/podcast.mp4`,srt:null}]};
 assert.equal(projectVideoRender(job,expected).status,"reported-done");
 assert.equal(projectVideoRender({...job,status:"running"},expected).outputs.length,0);
 assert.equal(projectVideoRender({...job,status:"cancelled"},expected).status,"cancelled");
 assert.throws(()=>projectVideoRender({...job,kind:"preview"},expected),/VIDEO_JOB_SCOPE/);
 assert.throws(()=>projectVideoRender({...job,revision:2},expected),/VIDEO_RENDER_UNVERIFIED/);
 assert.throws(()=>projectVideoRender({...job,outputs:[{name:"bad",url:"https://example.com/a.mp4",srt:null}]},expected),/VIDEO_OUTPUT_SCOPE/);
});

test("G38 output filenames and subtitles are bound to the exact render",()=>{
 const projectId="a".repeat(32),jobId="b".repeat(32);
 const expected={projectId,jobId,revision:1,mode:"export" as const};
 const prefix="/api/projects/"+projectId+"/renders/"+jobId+"/";
 const output={name:"clip",url:prefix+"clip-01.mp4",srt:prefix+"clip-01.srt"};
 const job={id:jobId,project_id:projectId,kind:"export",status:"done",message:"",revision:1,mode:"export",outputs:[output]};
 assert.equal(projectVideoRender(job,expected).status,"reported-done");
 for(const bad of [{...output,url:prefix+"clip-1.mp4"},{...output,url:prefix+"clip-01Xmp4"},{...output,srt:prefix+"clip-02.srt"},{...output,url:prefix+"../clip-01.mp4"}])
   assert.throws(()=>projectVideoRender({...job,outputs:[bad]},expected),/VIDEO_OUTPUT_SCOPE/);
 assert.throws(()=>projectVideoRender({...job,outputs:[output,output]},expected),/VIDEO_OUTPUT_SCOPE/);
});
