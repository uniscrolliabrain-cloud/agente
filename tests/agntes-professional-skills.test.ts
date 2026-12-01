import assert from "node:assert/strict";
import { test } from "node:test";
import { readProfessionalSkills } from "../apps/server/src/skills/professional-skills.ts";
test("G23 denies foreign scope before reading skills",async()=>{
  const fail=()=>{throw Error("unexpected access");};
  await assert.rejects(readProfessionalSkills({get:fail},{tenantId:"a",owner:"b:user"},[],fail),/SKILL_SCOPE/);
});
