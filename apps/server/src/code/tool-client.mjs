#!/usr/bin/env node
// Cooperative engine client. No founder token. No credential in argv or output.
const operation=process.argv[2];
if(!operation||process.argv.length!==3||!/^[a-z][a-z0-9.]{1,80}$/.test(operation))throw Error("CODE_TOOL_OPERATION_REQUIRED");
const token=process.env.CODE_TOOL_TOKEN,base=process.env.CODE_TOOL_URL;
if(!token||!base)throw Error("CODE_TOOL_CHANNEL_UNAVAILABLE");
async function call(path,body){
 const response=await fetch(base+path,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(35000)});
 if(!response.ok)throw Error("CODE_TOOL_HTTP_"+response.status);
 return response.json();
}
let result=await call("/engine-tools/request",{operation});
const deadline=Date.now()+10*60*1000;
while(result.status==="pending"||result.status==="running"){
 if(Date.now()>=deadline)throw Error("CODE_TOOL_APPROVAL_TIMEOUT");
 await new Promise(resolve=>setTimeout(resolve,1500));
 result=await call("/engine-tools/receipt/"+encodeURIComponent(result.id));
}
console.log(JSON.stringify({operation,status:result.status,output:result.output??""}));
if(result.status!=="completed")process.exitCode=1;
