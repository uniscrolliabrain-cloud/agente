import { describe,it } from "node:test";
import assert from "node:assert/strict";
import { PolicyDecisionPoint,type PolicyContext } from "./pdp.ts";
import { FieldFilter } from "./field-filter.ts";
import { defaultPolicies } from "./policies.ts";
import { agentActor } from "../../../../../packages/domain/src/actor.ts";
const ctx: PolicyContext = {tenantId:"company-a",actor:{kind:"human",id:"u",userId:"u",tenantId:"company-a",roles:["employee"],active:true,profile:{name:"User",language:"es"}}};
const target={ownerId:"u"};
describe("AG1 PDP boundaries",()=>{
  it("denies inactive and cross-tenant humans",async()=>{
    const pdp=new PolicyDecisionPoint(defaultPolicies());
    assert.equal(await pdp.can({...ctx,tenantId:"company-b"},"read","task",undefined,target),"deny");
    assert.equal(await pdp.can({...ctx,actor:{...ctx.actor,active:false}},"read","task",undefined,target),"deny");
  });
  it("requires a fresh membership when configured",async()=>{
    const pdp=new PolicyDecisionPoint(defaultPolicies(),{requireFreshHuman:true,resolveHumanRoles:async()=>null});
    assert.equal(await pdp.can(ctx,"read","task",undefined,target),"deny");
  });
  it("redacts unclassified fields and retains authorized display DTO",async()=>{
    const pdp=new PolicyDecisionPoint(defaultPolicies());
    const filter=new FieldFilter(pdp);
    assert.deepEqual(await filter.filter(ctx,"agentTask",{id:"t",title:"Task",credential:"private"},target),{id:"t",title:"Task",credential:"[REDACTED]"});
  });
  it("does not grant an agent with an empty role permission set",async()=>{
    const pdp=new PolicyDecisionPoint(defaultPolicies(),{requireExplicitAgentPermission:true,getAgentRole:async()=>({id:"r",active:true,permissions:[],allowedTools:[]} as never)});
    const actor=agentActor({tenantId:"company-a",actorId:"runtime",roleId:"r"});
    assert.equal(await pdp.can({tenantId:"company-a",actor},"read","task",undefined,target),"deny");
  });
});
