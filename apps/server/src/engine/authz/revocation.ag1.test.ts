import { describe,it } from "node:test";
import assert from "node:assert/strict";
import { createHumanRoleResolver } from "./human-authority.ts";
import { resolveTenantPrincipal } from "../../tenant-principal.ts";
import { runInTenantScope,currentTenantScope } from "../../tenant-scope.ts";
import type { HumanActor } from "../../../../../packages/domain/src/actor.ts";
import type { User } from "../../users.ts";
import type { TenantMembership } from "../tenant.ts";
const actor:HumanActor={kind:"human",id:"u",userId:"u",tenantId:"company-a",roles:["owner"],active:true,profile:{name:"User",language:"es"}};
const user:User={id:"u",email:"u@example.test",name:"User",role:"admin",active:true,setup:{sopIds:[],allowedTools:[],greeting:""},createdAt:"2026-01-01",updatedAt:"2026-01-01"};
const membership:TenantMembership={id:"company-a",tenantId:"company-a",userId:"u",role:"member",createdAt:"2026-01-01"};
describe("AG1 live authority boundaries",()=>{
  it("uses tenant role rather than platform admin or stale owner",async()=>{
    const resolve=createHumanRoleResolver({users:{getById:async()=>user},tenants:{findMembership:async()=>membership,tenantState:async()=>({suspended:false}),hasDurableMemberships:async()=>true},legacyFallbackAllowed:false});
    assert.deepEqual(await resolve("company-a",actor),["employee"]);
    assert.equal(await resolve("company-b",actor),null);
  });
  it("denies membership removed mid-resolution",async()=>{
    let calls=0;
    const resolve=createHumanRoleResolver({users:{getById:async()=>user},tenants:{findMembership:async()=>++calls===1?membership:null,tenantState:async()=>({suspended:false}),hasDurableMemberships:async()=>true},legacyFallbackAllowed:false});
    assert.equal(await resolve("company-a",actor),null);
  });
  it("does not revive a revoked durable membership in legacy mode",async()=>{
    const resolve=createHumanRoleResolver({users:{getById:async()=>user},tenants:{findMembership:async()=>null,tenantState:async()=>({suspended:false}),hasDurableMemberships:async()=>true},legacyFallbackAllowed:true});
    assert.equal(await resolve("company-a",actor),null);
  });
  it("denies session selection after revocation instead of switching tenants",async()=>{
    const result=await resolveTenantPrincipal({legacyFallbackAllowed:false,owner:"u",sessionTenant:async()=>"company-a",membershipTenant:async()=>({tenantId:"company-b",source:"database"}),membershipsFor:async()=>[{tenantId:"company-b"}],requestId:"req"});
    assert.equal(result.ok,false);
    if(!result.ok)assert.equal(result.code,"NO_MEMBERSHIP");
  });
  it("isolates concurrent async tenant scopes",async()=>{
    const results=await Promise.all(["company-a","company-b"].map(tenantId=>runInTenantScope({tenantId,actorId:"u"},async()=>{
      await Promise.resolve();
      return currentTenantScope()?.tenantId;
    })));
    assert.deepEqual(results,["company-a","company-b"]);
    assert.equal(currentTenantScope(),undefined);
  });
});
