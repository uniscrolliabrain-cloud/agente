// Provider adapter for the certified OpenRouter CLI dialects.
// Other providers remain unavailable until their exact CLI/configuration is tested.
export type Engine = "pi" | "opencode";
const modelPattern = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/;
export function openRouterArguments(engine:Engine,model:string):string[]{
 if(!modelPattern.test(model))throw Error("CODE_MODEL_INVALID");
 return engine==="pi"
 ? ["--mode","json","-p","--provider","openrouter","--model",model]
 : ["run","--format","json","--model","openrouter/"+model];
}
// Codex is not a CLI flag dialect: the trusted CLI speaks the official App
// Server protocol and consumes its fixed model argument only.
export function codexArguments(model:string):string[]{
 if(!modelPattern.test(model))throw Error("CODE_MODEL_INVALID");
 return ["--model",model];
}
export function codexAppServerArguments(model:string):string[]{
 if(!modelPattern.test(model))throw Error("CODE_MODEL_INVALID");
 return [
  "app-server",
  "-c",'model_provider="openrouter"',
  "-c",`model="${model}"`,
  "-c",'model_providers.openrouter.name="OpenRouter"',
  "-c",'model_providers.openrouter.base_url="https://openrouter.ai/api/v1"',
  "-c",'model_providers.openrouter.wire_api="responses"',
  "-c",'model_providers.openrouter.auth.command="sh"',
  "-c",'model_providers.openrouter.auth.args=["-c", "printf %s \\"$AGNTIA_CODE\\""]',
 ];
}
// Do not forward the founder's infrastructure credentials to coding children.
// This is environment minimization, NOT isolation against same-UID processes.
const allowed=new Set(["PATH","HOME","USER","LOGNAME","LANG","LC_ALL","TERM","TMPDIR","XDG_CONFIG_HOME","XDG_DATA_HOME","XDG_STATE_HOME","XDG_CACHE_HOME","COREPACK_HOME","PNPM_HOME","CODE_STATE_ROOT","CODE_REPOS_ROOT","CODE_TMUX_SOCKET","CODE_SANDBOX_REQUIRED","CODE_SANDBOX_LAUNCHER"]);
export function codingEnvironment(source:NodeJS.ProcessEnv, inference=false):NodeJS.ProcessEnv{
 const result:NodeJS.ProcessEnv={};
 for(const [key,value] of Object.entries(source))if(allowed.has(key)&&value!==undefined)result[key]=value;
 if(inference&&source.OPENROUTER_API_KEY)result.OPENROUTER_API_KEY=source.OPENROUTER_API_KEY;
 // CODE_ENGINE_FAST_START_V1 - cada mensaje arranca el engine en frio: sin
 // comprobacion de actualizaciones por red en cada arranque (ademas, un engine
 // no debe auto-actualizarse dentro del sandbox) ni compartir sesiones.
 result.OPENCODE_DISABLE_AUTOUPDATE="1";
 result.OPENCODE_AUTO_SHARE="false";
 return result;
}
// Codex reads its scoped inference credential through the App Server auth
// command; it never receives the legacy OPENROUTER_API_KEY or infra secrets.
export function codexEnvironment(source:NodeJS.ProcessEnv):NodeJS.ProcessEnv{
 const result=codingEnvironment(source,false);
 if(source.AGNTIA_CODE)result.AGNTIA_CODE=source.AGNTIA_CODE;
 return result;
}

/** Canonical PMV model catalogue. Labels never become provider API identifiers. */
export const CODE_MODELS = [
 {id:"muse-spark-1.3-contributor",label:"Muse Contributor",provider:"muse",engines:["openhands"]},
 {id:"amazon/ergo-1.0",label:"Amazon Ergo",provider:"openrouter",engines:["openhands","opencode","pi"]},
 {id:"qwen/qwen3-coder-next",label:"Qwen · Coder Next",provider:"openrouter",engines:["openhands","opencode","pi"]},
 {id:"deepseek/deepseek-v3.2",label:"DeepSeek V3.2",provider:"openrouter",engines:["openhands","opencode","pi"]},
 {id:"openai/gpt-6-luna",label:"GPT-6 Luna",provider:"openrouter",engines:["openhands","opencode","pi"]},
 {id:"openai/gpt-6.2-sol",label:"GPT-6.2 Sol",provider:"openrouter",engines:["openhands","opencode","pi"]},
] as const;
export const CODE_OPENROUTER_MODELS=CODE_MODELS.filter(m=>m.provider==="openrouter").map(m=>m.id);
export function codeModelCatalog(env:NodeJS.ProcessEnv,allowed:readonly string[]){
 return CODE_MODELS.map(m=>({...m,configured:m.provider==="muse"?Boolean(env.MUSE_API_KEY&&env.CODE_MUSE_ENABLED==="1"&&env.CODE_OPENHANDS_ENABLED==="1"):Boolean(env.OPENROUTER_API_KEY&&allowed.includes(m.id)),engines:m.engines.filter(e=>e!=="openhands"||env.CODE_OPENHANDS_ENABLED==="1")}));
}
