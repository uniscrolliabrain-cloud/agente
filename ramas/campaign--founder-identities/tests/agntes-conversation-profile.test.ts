import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadPersonaFile } from "../apps/server/src/engine/agents/personas/loader.ts";
import { founderDigitalPositions } from "../packages/domain/src/actors/founder-organization.ts";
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


test("The founder roster supplies distinct profiles for both prompt lanes", async () => {
  const roles = new Set<string>();
  for (const [, , identityId] of founderDigitalPositions) {
    const folder = identityId === "agntia-juan-gestoria" ? "juan" : identityId.replace(/^agntia-/, "");
    const path = fileURLToPath(new URL(`../clientes/agntia/personas/${folder}/persona.json`, import.meta.url));
    const persona = await loadPersonaFile(path);
    assert.ok(persona, identityId);
    assert.equal(persona.capabilities.crossTenant, false);
    if (folder !== "laia") {
      assert.equal(persona.metadata.enabled, false);
      assert.equal(persona.metadata.identityId, identityId);
    }
    roles.add(persona.role);
    const {id: personaId, displayName, role, language, personality} = persona;
    const profile = {schemaVersion: "1.0", personaId, displayName, role, language, personality, authority: "none"} as const;
    for (const lane of ["fast", "slow"] as const) {
      const prompt = renderConversationProfile(profile, lane);
      assert.ok(prompt.includes(personality.tone));
      assert.match(prompt, /episódica.*semántica.*procedimental.*autobiográfica/);
    }
  }
  assert.equal(roles.size, 5);
});
