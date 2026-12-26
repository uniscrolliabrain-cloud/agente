import { describe, it, expect } from "vitest";
import { discoverCodeGitHubRepositories } from "../apps/server/src/engine/execution/code-github-inventory.ts";

const env = { CODE_GITHUB_READ_TOKEN:"test-token", CODE_GITHUB_REPOSITORY_GRANTS:JSON.stringify([
 {tenantId:"a",owner:"alice",repository:"org/repo",repositoryId:"123"},
 {tenantId:"b",owner:"bob",repository:"org/private",repositoryId:"456"}
]) };
describe("GitHub repository discovery",()=>{
 it("does not query GitHub for an unrelated principal",async()=>{
  const fetcher:typeof fetch=async()=>{throw Error("unexpected request");};
  expect(await discoverCodeGitHubRepositories("a","bob",env,fetcher)).toEqual([]);
 });
 it("returns only authorized repository and observed branch",async()=>{
  const fetcher:typeof fetch=async(input)=>{
   const url=String(input);
   if(url==="https://api.github.com/repos/org/repo")return Response.json({id:123,full_name:"org/repo",default_branch:"main",archived:false});
   if(url==="https://api.github.com/repos/org/repo/branches?per_page=100")return Response.json([{name:"main",commit:{sha:"a".repeat(40)}}]);
   throw Error("unexpected request");
  };
  const rows=await discoverCodeGitHubRepositories("a","alice",env,fetcher);
  expect(rows).toHaveLength(1);
  expect(rows[0]?.branches).toEqual([{name:"main",head:"a".repeat(40)}]);
 });
 it("rejects a repository with a different numeric identity",async()=>{
  const fetcher:typeof fetch=async()=>Response.json({id:999,full_name:"org/repo",default_branch:"main",archived:false});
  await expect(discoverCodeGitHubRepositories("a","alice",env,fetcher)).rejects.toThrow("CODE_GITHUB_IDENTITY_MISMATCH");
 });
});
