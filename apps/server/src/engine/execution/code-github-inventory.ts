import { z } from "zod";
const bindingSchema = z.strictObject({
 tenantId: z.string().min(1), owner: z.string().min(1),
 repository: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/),
 repositoryId: z.string().regex(/^[0-9]{1,30}$/),
});
const repoSchema = z.object({id:z.number().int().positive().safe(),full_name:z.string(),default_branch:z.string(),archived:z.boolean()});
const branchSchema = z.array(z.object({name:z.string(),commit:z.object({sha:z.string().regex(/^[a-f0-9]{40}$/)})}));
/** Explicit host grants only; never enumerate all repositories accessible to a shared token. */
export async function discoverCodeGitHubRepositories(tenantId:string,owner:string,env:NodeJS.ProcessEnv=process.env,fetcher:typeof fetch=fetch){
 const grants=z.array(bindingSchema).max(100).parse(JSON.parse(env.CODE_GITHUB_REPOSITORY_GRANTS??"[]"));
 const selected=grants.filter(g=>g.tenantId===tenantId&&g.owner===owner);
 if(!selected.length)return [];
 if(!env.CODE_GITHUB_READ_TOKEN)throw Error("CODE_GITHUB_NOT_CONFIGURED");
 const get=async(path:string)=>{
  const response=await fetcher("https://api.github.com"+path,{redirect:"error",signal:AbortSignal.timeout(10000),headers:{Authorization:"Bearer "+env.CODE_GITHUB_READ_TOKEN,Accept:"application/vnd.github+json"}});
  if(!response.ok)throw Error("CODE_GITHUB_DISCOVERY_FAILED");
  return response.json();
 };
 return Promise.all(selected.map(async grant=>{
  const path="/repos/"+grant.repository.split("/").map(encodeURIComponent).join("/");
  const repo=repoSchema.parse(await get(path));
  if(String(repo.id)!==grant.repositoryId||repo.full_name.toLowerCase()!==grant.repository.toLowerCase())throw Error("CODE_GITHUB_IDENTITY_MISMATCH");
  const branches=branchSchema.parse(await get(path+"/branches?per_page=100"));
  return {repositoryId:grant.repositoryId,repository:repo.full_name,defaultBranch:repo.default_branch,archived:repo.archived,branches:branches.map(b=>({name:b.name,head:b.commit.sha})),possiblyTruncated:branches.length===100};
 }));
}
