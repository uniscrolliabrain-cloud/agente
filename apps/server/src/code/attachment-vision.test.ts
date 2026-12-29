import { test } from "node:test";
import assert from "node:assert/strict";
import { rasterImageType } from "./attachment-vision.ts";
import { CodexAppServerProtocol } from "./codex-app-server.ts";
import { CODE_MODELS, modelSees } from "./providers.ts";

test("recognizes supported raster signatures",()=>{
 const cases = [
  [[137,80,78,71,13,10,26,10],"image/png"],
  [[255,216,255],"image/jpeg"],
  [[71,73,70,56,55,97],"image/gif"],
  [[71,73,70,56,57,97],"image/gif"],
  [[82,73,70,70,0,0,0,0,87,69,66,80],"image/webp"],
 ] as const;
 for(const [bytes,mime] of cases) assert.equal(rasterImageType(Uint8Array.from(bytes)),mime);
});
test("rejects unknown and incomplete signatures",()=>{
 for(const bytes of [[],[137,80,78,71],[255,216],[82,73,70,70],Array.from(Buffer.from("<svg/>"))]){
  assert.equal(rasterImageType(Uint8Array.from(bytes)),undefined);
 }
});
test("a photo travels to Codex as an image, and only to models that see",()=>{
 const ask=(images?:string[])=>(new CodexAppServerProtocol({model:"m",cwd:"/x",prompt:"mira",onThreadId:()=>{},...(images?{images}:{})}) as unknown as {turnStartParams():{input:unknown[]}}).turnStartParams().input;
 assert.deepEqual(ask(["/run/code-attachments/input.bin"]),[{type:"text",text:"mira"},{type:"localImage",path:"/run/code-attachments/input.bin"}]);
 assert.equal(ask().length,1);
 assert.equal(modelSees("deepseek/deepseek-v3.2"),false);
 assert.ok(CODE_MODELS.some(model=>modelSees(model.id)));
});
