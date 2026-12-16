import assert from "node:assert/strict";
import { test } from "node:test";
import { renderConversationProfile } from "../apps/server/src/engine/agents/personas/conversation-profile.ts";
test("G17 separates professional representation from proposal lane",()=>{
  const profile={schemaVersion:"1.0",personaId:"laia",displayName:"LAIA",role:"Supervisión",language:"es",personality:{tone:"warm",formality:"neutral",traits:[],quirks:[]},authority:"none"} as Parameters<typeof renderConversationProfile>[0];
  const fast=renderConversationProfile(profile);
  const slow=renderConversationProfile(profile,"slow");
  assert.match(fast,/biografía simulada/);
  assert.match(fast,/resultado confirmado/);
  assert.match(slow,/kernel autoriza/);
  assert.notEqual(fast,slow);
  assert.throws(()=>renderConversationProfile({...profile,displayName:"x".repeat(9000)}),/PROFILE_BUDGET/);
});

import { authorizedConversationProfile } from "../apps/server/src/engine/agents/personas/conversation-profile.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { agentPersonaSchema, agentStatsSchema } from "../packages/domain/src/agent-persona.ts";

test("C02 profile boundary preserves stable selection and denies duplicate identity, revocation and foreign scope", () => {
  const registry = new PersonaRegistry();
  const stats = agentStatsSchema.parse({archetype:"assistant"});
  const register = (tenantId:string, id:string, identityId:string, enabled=true) => {
    registry.register(tenantId,agentPersonaSchema.parse({id,displayName:"Ana",role:"Assistant",
      personality:{tone:"Clear"},capabilities:{scope:"descriptive"},metadata:{identityId,revision:1,digest:"a".repeat(64)}}),
      stats,{enabled,owners:["human"]});
  };
  const scope={tenantId:"company-a",actorId:"human"};
  register(scope.tenantId,"ana-one","identity-one");
  register(scope.tenantId,"ana-two","identity-two");
  register("company-b","ana-foreign","identity-one");
  assert.equal(authorizedConversationProfile(registry,scope,"ana-one")?.personaId,"ana-one");
  assert.equal(authorizedConversationProfile({get:registry.get.bind(registry)},scope,"ana-one"),null,"read-only cache cannot establish governed identity uniqueness");
  assert.equal(authorizedConversationProfile(registry,scope,"ana-two")?.authority,"none");
  assert.equal(authorizedConversationProfile(registry,scope,"Ana"),null);
  assert.equal(authorizedConversationProfile(registry,scope,"ana-foreign"),null);
  assert.equal(authorizedConversationProfile(registry,{...scope,actorId:"other"},"ana-one"),null);
  register(scope.tenantId,"ana-duplicate","identity-one");
  assert.equal(authorizedConversationProfile(registry,scope,"ana-one"),null);
  assert.equal(authorizedConversationProfile(registry,scope,"ana-duplicate"),null);
  registry.remove(scope.tenantId,"ana-duplicate");
  assert.equal(authorizedConversationProfile(registry,scope,"ana-one")?.personaId,"ana-one");
  register(scope.tenantId,"ana-one","identity-one",false);
  assert.equal(authorizedConversationProfile(registry,scope,"ana-one"),null);
  assert.equal(authorizedConversationProfile(registry,scope,"ana-two")?.personaId,"ana-two");
});
