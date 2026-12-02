// OpenHands headless is explicitly trusted, not a granular approval boundary.
// Official CLI: --headless --override-with-envs -t; verify installed version before use.
import { codingEnvironment } from "./providers.ts";
export function openHandsInvocation(input:{provider:"openrouter"|"muse";model:string;prompt:string;contributorConsent:boolean},source:NodeJS.ProcessEnv){
 const env=codingEnvironment(source);
 if(input.provider==="muse"){
  if(!input.contributorConsent)throw Error("CODE_CONTRIBUTOR_CONSENT_REQUIRED");
  if(!["muse-spark-1.3-contributor","muse-spark-1.2-contributor"].includes(input.model))throw Error("CODE_MODEL_INVALID");
  if(!source.MUSE_API_KEY)throw Error("CODE_MUSE_KEY_MISSING");
  env.LLM_API_KEY=source.MUSE_API_KEY;
  env.LLM_MODEL="openai/"+input.model;
  env.LLM_BASE_URL="https://api.meta.ai/v1";
 }else{
  if(!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/.test(input.model))throw Error("CODE_MODEL_INVALID");
  if(!source.OPENROUTER_API_KEY)throw Error("CODE_OPENROUTER_KEY_MISSING");
  env.LLM_API_KEY=source.OPENROUTER_API_KEY;
  env.LLM_MODEL="openrouter/"+input.model;
  env.LLM_BASE_URL="https://openrouter.ai/api/v1";
 }
 return {binary:"openhands",args:["--headless","--json","--override-with-envs","--task",input.prompt],env};
}
