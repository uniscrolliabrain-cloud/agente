// Provider adapter for the certified OpenRouter CLI dialects.
// Other providers remain unavailable until their exact CLI/configuration is tested.
export type Engine = "pi" | "opencode";
export function openRouterArguments(engine:Engine,model:string):string[]{
 if(!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/.test(model))throw Error("CODE_MODEL_INVALID");
 return engine==="pi"
 ? ["--mode","json","-p","--provider","openrouter","--model",model]
 : ["run","--format","json","--model","openrouter/"+model];
}
// Do not forward the founder's infrastructure credentials to coding children.
// This is environment minimization, NOT isolation against same-UID processes.
const allowed=new Set(["PATH","HOME","USER","LOGNAME","LANG","LC_ALL","TERM","TMPDIR","XDG_CONFIG_HOME","XDG_DATA_HOME","XDG_STATE_HOME","XDG_CACHE_HOME","COREPACK_HOME","PNPM_HOME","CODE_STATE_ROOT","CODE_REPOS_ROOT","CODE_TMUX_SOCKET"]);
export function codingEnvironment(source:NodeJS.ProcessEnv, inference=false):NodeJS.ProcessEnv{
 const result:NodeJS.ProcessEnv={};
 for(const [key,value] of Object.entries(source))if(allowed.has(key)&&value!==undefined)result[key]=value;
 if(inference&&source.OPENROUTER_API_KEY)result.OPENROUTER_API_KEY=source.OPENROUTER_API_KEY;
 return result;
}
