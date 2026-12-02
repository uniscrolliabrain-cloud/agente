// Local MCP protocol probe, no tool execution and no external network.
import { createInterface } from "node:readline";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
// Founder provisioned executable path and args. No shell, no model input.
const config=JSON.parse(await readFile(join(homedir(),".code-pmv","mcp-local.json"),"utf8"));
if(typeof config.command!=="string"||!config.command.startsWith("/")||!Array.isArray(config.args)||!config.args.every(x=>typeof x==="string"))throw Error("MCP_CONFIG_INVALID");
const child=spawn(config.command,config.args,{stdio:["pipe","pipe","ignore"],shell:false,env:{PATH:process.env.PATH,HOME:homedir()}});
const lines=createInterface({input:child.stdout});
let phase=0;
const send=msg=>child.stdin.write(JSON.stringify(msg)+"\n");
try{
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("MCP_TIMEOUT")),10000);
  const fail=e=>{clearTimeout(timer);reject(e)};
  child.once("error",fail);child.once("exit",()=>fail(Error("MCP_EXIT")));
  child.stdin.on("error",fail);
  lines.on("line",line=>{
   try{
    const msg=JSON.parse(line);
    if(msg.id===1&&phase===0){
     if(msg.error||!msg.result?.protocolVersion)throw Error("MCP_INIT_FAILED");
     phase=1;send({jsonrpc:"2.0",method:"notifications/initialized"});
     send({jsonrpc:"2.0",id:2,method:"ping"});
    }else if(msg.id===2&&phase===1){
     if(msg.error||!msg.result)throw Error("MCP_PING_FAILED");
     clearTimeout(timer);resolve();
    }
   }catch(e){fail(e)}
  });
  send({jsonrpc:"2.0",id:1,method:"initialize",params:{protocolVersion:"2025-03-26",capabilities:{},clientInfo:{name:"agntia-code",version:"0.1.0"}}});
 });
 console.log(JSON.stringify({mcp:"local",initialize:true,ping:true}));
}finally{lines.close();child.stdin.destroy();child.kill();}
