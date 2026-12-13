import assert from "node:assert/strict";
import { test } from "node:test";
import { cognitiveSkillCatalog, cognitiveSkillCatalogDigest, journalSkillGuidance } from "../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts";
import { renderCognitiveSkillPrompt } from "../../apps/server/src/engine/cognition/v2/prompts.ts";

test("B33 thirteen cognitive skills have distinct informational methods and frozen stopping criteria", () => {
  assert.equal(cognitiveSkillCatalog.length, 13);
  assert.equal(new Set(cognitiveSkillCatalog.map(journalSkillGuidance)).size, 13);
  for (const skill of cognitiveSkillCatalog) {
    const prompt = renderCognitiveSkillPrompt({
      skill: { id: skill.id, version: skill.version, catalogDigest: cognitiveSkillCatalogDigest },
      origin: { threadId: "thread", runId: "run", inputEventId: "event" },
      prompt: journalSkillGuidance(skill),
    });
    assert.ok(prompt.includes(skill.stop));
    assert.ok(prompt.includes(journalSkillGuidance(skill)));
  }
  assert.equal(renderCognitiveSkillPrompt({ prompt: "plain task" }), "plain task");
  assert.throws(() => renderCognitiveSkillPrompt({
    skill: { id: cognitiveSkillCatalog[0]!.id, version: "1.0.0", catalogDigest: "invalid" }, prompt: "task",
  }), /SLOW_SKILL_BINDING_INVALID/);
});
