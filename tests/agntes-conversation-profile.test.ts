import assert from "node:assert/strict";
import { test } from "node:test";
import { renderConversationProfile } from "../apps/server/src/engine/agents/personas/conversation-profile.ts";
test("G17 separates professional representation from proposal lane",()=>{
  const profile={schemaVersion:"1.0",personaId:"laia",displayName:"LAIA",role:"Supervisión",language:"es",personality:{tone:"warm",formality:"professional",traits:[],quirks:[]},authority:"none"} as Parameters<typeof renderConversationProfile>[0];
  const fast=renderConversationProfile(profile);
  const slow=renderConversationProfile(profile,"slow");
  assert.match(fast,/biografía simulada/);
  assert.match(fast,/resultado confirmado/);
  assert.match(slow,/kernel autoriza/);
  assert.notEqual(fast,slow);
  assert.throws(()=>renderConversationProfile({...profile,displayName:"x".repeat(9000)}),/PROFILE_BUDGET/);
});
