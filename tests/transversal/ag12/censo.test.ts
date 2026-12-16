import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(path:string)=>readFileSync(new URL("../../../"+path,import.meta.url),"utf8");
const runtime=()=>read("apps/server/src/engine/cognition/v2/runtime.ts");
const chat=()=>read("apps/web/src/hooks/useChat.ts");
test("baseline: manual persona selection is consumed by Cognition",()=>{
  assert.match(chat(),/\bpersonaId\b/);
  assert.match(runtime(),/authorizedConversationProfile\(/);
  assert.match(runtime(),/readPublishedActorProfessionalContext\(/);
});
test("baseline: history retains persona and digest isolation",()=>{
  const journal=read("apps/server/src/engine/cognition/v2/human-turns.ts");
  assert.match(journal,/persona_id IS NOT DISTINCT FROM/);
  assert.match(journal,/persona_digest IS NOT DISTINCT FROM/);
});
test("baseline: conversation.routed has registered schema",()=>{
  assert.match(read("apps/server/src/engine/events/schemas.ts"),/"conversation\.routed"\s*:/);
});
// These are deliberately baseline assertions. After wiring, replace the
// absence assertions with positive integration tests; do not weaken them silently.
test("baseline: runtime does not reference the frozen transversal orchestrator",()=>{
  assert.doesNotMatch(runtime(),/\b(?:orchestrateTurn|TransversalOrchestrator|TRANSVERSAL_V3)\b/);
});
test("baseline: web hook does not consume the transversal presentation event directly",()=>{
  assert.doesNotMatch(chat(),/agntia\.interlocutor\.v1|INTERLOCUTOR_EVENT_NAME/);
});
