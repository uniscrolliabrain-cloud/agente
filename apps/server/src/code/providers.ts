// Codex is the only coding engine. It talks to OpenRouter through the
// Responses API with the scoped AGNTIA_CODE credential.
import { ETHICAL_INSTRUCTIONS, ETHICAL_MODEL } from "./ethical-hacker.ts";
import { JUEGO_ESTUDIO, JUEGO_INSTRUCTIONS, JUEGO_VIDEO } from "./juego/instrucciones.ts";
const modelPattern = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/;
// Codex is not a CLI flag dialect: the trusted CLI speaks the official App
// Server protocol and consumes its fixed model argument only.
export function codexArguments(model:string):string[]{
 if(!modelPattern.test(model))throw Error("CODE_MODEL_INVALID");
 return ["--model",model];
}
/** Terminales y video del fundador: servidores MCP del puente, con el token de esta ejecucion en el entorno. */
export function codexFounderArguments(source:NodeJS.ProcessEnv,instructions:{terminal:string;video:string;estudio?:string;gpu?:string}):string[]{
 const terminal=source.CODE_TERMINAL_TOOLS==="1",video=source.CODE_VIDEO_TOOLS==="1",estudio=source.CODE_ESTUDIO_TOOLS==="1",gpu=source.CODE_GPU_TOOLS==="1";
 if(!terminal&&!video&&!estudio&&!gpu)return [];
 const base=source.CODE_TOOL_URL??"";
 if(!/^http:\/\/(?:127\.0\.0\.1|fly-local-6pn):\d{2,5}$/.test(base))throw Error("CODE_TOOL_URL_INVALID");
 return [
  ...(terminal?[
   "-c",`mcp_servers.terminal.url="${base}/engine-tools/mcp"`,
   "-c",'mcp_servers.terminal.bearer_token_env_var="CODE_TOOL_TOKEN"',
   "-c","mcp_servers.terminal.tool_timeout_sec=90",
  ]:[]),
  ...(video?[
   "-c",`mcp_servers.video.url="${base}/engine-tools/video-mcp"`,
   "-c",'mcp_servers.video.bearer_token_env_var="CODE_TOOL_TOKEN"',
   "-c","mcp_servers.video.tool_timeout_sec=100",
  ]:[]),
  ...(estudio?[
   "-c",`mcp_servers.estudio.url="${base}/engine-tools/estudio-mcp"`,
   "-c",'mcp_servers.estudio.bearer_token_env_var="CODE_TOOL_TOKEN"',
   "-c","mcp_servers.estudio.tool_timeout_sec=100",
  ]:[]),
  ...(gpu?[
   "-c",`mcp_servers.blender.url="${base}/engine-tools/gpu-mcp"`,
   "-c",'mcp_servers.blender.bearer_token_env_var="CODE_TOOL_TOKEN"',
   "-c","mcp_servers.blender.tool_timeout_sec=1560",
  ]:[]),
  "-c","developer_instructions="+JSON.stringify([...(terminal?[instructions.terminal]:[]),...(video?[instructions.video]:[]),...(estudio&&instructions.estudio?[instructions.estudio]:[]),...(gpu&&instructions.gpu?[instructions.gpu]:[])].join("\n\n")),
 ];
}
/** Ethical Hacker solo tiene a su experto: ni terminales, ni servidor, ni video, ni Estudio. */
export function codexEthicalArguments(source:NodeJS.ProcessEnv):string[]{
 const base=source.CODE_TOOL_URL??"";
 if(!/^http:\/\/(?:127\.0\.0\.1|fly-local-6pn):\d{2,5}$/.test(base))throw Error("CODE_TOOL_URL_INVALID");
 return ["-c",`mcp_servers.experto.url="${base}/engine-tools/experto-mcp"`,"-c",'mcp_servers.experto.bearer_token_env_var="CODE_TOOL_TOKEN"',
  "-c","mcp_servers.experto.tool_timeout_sec=120","-c","developer_instructions="+JSON.stringify(ETHICAL_INSTRUCTIONS)];
}
/** JUEGO_CAJA_V1 - en la caja de un juego: sus instrucciones y, si están encendidos, el Estudio y el vídeo de esa persona. */
export function codexJuegoArguments(source:NodeJS.ProcessEnv={}):string[]{
 const manos=[...(source.CODE_ESTUDIO_TOOLS==="1"?[["estudio",JUEGO_ESTUDIO]]:[]),...(source.CODE_VIDEO_TOOLS==="1"?[["video",JUEGO_VIDEO]]:[])] as [string,string][];
 return ["-c",'web_search="disabled"',
  ...manos.flatMap(([n])=>["-c",`mcp_servers.${n}.url="${CABLE_JUEGO}/engine-tools/${n}-mcp"`,"-c",`mcp_servers.${n}.bearer_token_env_var="CODE_TOOL_TOKEN"`,"-c",`mcp_servers.${n}.tool_timeout_sec=100`]),
  "-c","developer_instructions="+JSON.stringify([JUEGO_INSTRUCTIONS,...manos.map(([,dice])=>dice)].join("\n\n"))];
}
/** El único sitio al que se llega desde la caja de un juego. */
export const CABLE_JUEGO="http://127.0.0.1:8791";
/** `base`: la caja de un juego no tiene red y habla con el modelo por su enchufe. */
export function codexAppServerArguments(model:string,base="https://openrouter.ai/api/v1"):string[]{
 if(!modelPattern.test(model))throw Error("CODE_MODEL_INVALID");
 return [
  "app-server",
  "-c",'model_provider="openrouter"',
  "-c",`model="${model}"`,
  "-c",'model_providers.openrouter.name="OpenRouter"',
  "-c",`model_providers.openrouter.base_url="${base}"`,
  "-c",'model_providers.openrouter.wire_api="responses"',
  "-c",'model_providers.openrouter.auth.command="sh"',
  "-c",'model_providers.openrouter.auth.args=["-c", "printf %s \\"$AGNTIA_CODE\\""]',
 ];
}
// Do not forward the founder's infrastructure credentials to coding children.
// This is environment minimization, NOT isolation against same-UID processes.
const allowed=new Set(["PATH","HOME","USER","LOGNAME","LANG","LC_ALL","TERM","TMPDIR","XDG_CONFIG_HOME","XDG_DATA_HOME","XDG_STATE_HOME","XDG_CACHE_HOME","COREPACK_HOME","PNPM_HOME","CODE_STATE_ROOT","CODE_REPOS_ROOT","CODE_TMUX_SOCKET","CODE_SANDBOX_REQUIRED","CODE_SANDBOX_LAUNCHER","CODE_JUEGO","CODE_CAJA","CODE_APP_ROOT","CODE_JUEGO_CABLE"]);
export function codingEnvironment(source:NodeJS.ProcessEnv):NodeJS.ProcessEnv{
 const result:NodeJS.ProcessEnv={};
 for(const [key,value] of Object.entries(source))if(allowed.has(key)&&value!==undefined)result[key]=value;
 return result;
}
// Codex reads its scoped inference credential through the App Server auth
// command; it never receives OPENROUTER_API_KEY or infra secrets.
export function codexEnvironment(source:NodeJS.ProcessEnv):NodeJS.ProcessEnv{
 const result=codingEnvironment(source);
 if(source.AGNTIA_CODE)result.AGNTIA_CODE=source.AGNTIA_CODE;
 // Only repository-scoped GitHub credentials are explicitly forwarded.
 if(source.GH_TOKEN)result.GH_TOKEN=source.GH_TOKEN;
 if(source.GITHUB_TOKEN)result.GITHUB_TOKEN=source.GITHUB_TOKEN;
 return result;
}

/** Codex model catalogue (OpenRouter ids). Labels never become provider API identifiers. */
export const CODE_MODELS = [
 {id:"deepseek/deepseek-v4.1-flash-1214",label:"DeepSeek 4.1 Flash · ve fotos",provider:"openrouter",engines:["codex"]},
 {id:"deepseek/deepseek-v3.2",label:"DeepSeek V3.2",provider:"openrouter",engines:["codex"]},
 {id:"qwen/qwen3-coder-next",label:"Qwen · Coder Next",provider:"openrouter",engines:["codex"]},
 {id:"amazon/ergo-1.0",label:"Amazon Ergo",provider:"openrouter",engines:["codex"]},
 {id:"openai/gpt-6-luna",label:"GPT-6 Luna",provider:"openrouter",engines:["codex"]},
 {id:"openai/gpt-6.2-sol",label:"GPT-6.2 Sol",provider:"openrouter",engines:["codex"]},
 {id:ETHICAL_MODEL,label:"Ethical Hacker",provider:"openrouter",engines:["codex"]},
] as const;
/** Los que ven fotos, segun la lista de OpenRouter. A los demas no se les manda: rechazarian el mensaje entero. */
const SEES=new Set(["deepseek/deepseek-v4.1-flash-1214","openai/gpt-6-luna","openai/gpt-6.2-sol"]);
export const modelSees=(model:string)=>SEES.has(model);
export const CODE_OPENROUTER_MODELS=CODE_MODELS.map(m=>m.id);
export function codeModelCatalog(env:NodeJS.ProcessEnv,allowed:readonly string[]){
 return CODE_MODELS.map(m=>({...m,configured:Boolean(env.AGNTIA_CODE&&allowed.includes(m.id)&&(m.id!==ETHICAL_MODEL||env.DEEPSEEK_CIBERSAFE))}));
}
