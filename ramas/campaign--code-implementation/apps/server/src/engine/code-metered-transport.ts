import {OPENROUTER_BASE_URL} from "../llm-config.ts";
import {parseOpenRouterUsage,type CodeUsageMeasurement} from "./code-usage-ledger.ts";

// Observe the stream inline: no detached reader, no tee buffering, no
// request/response content persistence. Await evidence before forwarding it.
export function codeMeteredTransport(model:string,priceClass:"free"|"paid",record:(m:CodeUsageMeasurement)=>Promise<unknown>,transport:typeof fetch=fetch):typeof fetch{
 return async(input,init)=>{
  const request=new Request(input,init);
  if(request.url!==OPENROUTER_BASE_URL+"/chat/completions"||request.method!=="POST")throw Error("CODE_PROVIDER_ENDPOINT_DENIED");
  const payload=await request.json() as Record<string,unknown>;
  if(payload.model!==model||payload.models!==undefined||payload.route!==undefined)throw Error("CODE_PROVIDER_MODEL_DENIED");
  payload.usage={include:true};
  payload.provider={allow_fallbacks:false,...(priceClass==="free"?{max_price:{prompt:0,completion:0,request:0,image:0,audio:0}}:{})};
  const response=await transport(new Request(request,{body:JSON.stringify(payload),redirect:"error"}));
  if(!response.ok||!response.body)return response;
  const observe=async(raw:unknown)=>{
   const m=parseOpenRouterUsage(raw,model);
   if(m)await record(m);
  };
  if(!response.headers.get("content-type")?.includes("text/event-stream")){
   await observe(await response.clone().json());
   return response;
  }
  const decoder=new TextDecoder();
  let buffer="";
  const process=async(chunk:string,final=false)=>{
   buffer+=chunk;
   const frames=buffer.split(/\r?\n\r?\n/);
   buffer=frames.pop()??"";
   if(final&&buffer){frames.push(buffer);buffer="";}
   if(buffer.length>2_000_000)throw Error("CODE_PROVIDER_FRAME_TOO_LARGE");
   for(const frame of frames){
    const data=frame.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join("\n");
    if(data&&data!=="[DONE]")await observe(JSON.parse(data));
   }
  };
  const stream=response.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({
   async transform(chunk,controller){await process(decoder.decode(chunk,{stream:true}));controller.enqueue(chunk);},
   async flush(){await process(decoder.decode(),true);}
  }));
  const headers=new Headers(response.headers);
  headers.delete("content-length");headers.delete("content-encoding");
  return new Response(stream,{status:response.status,statusText:response.statusText,headers});
 };
}
