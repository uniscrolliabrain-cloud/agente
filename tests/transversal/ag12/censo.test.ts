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
test("history stays with its professional, whatever revision of the profile",()=>{
  const journal=read("apps/server/src/engine/cognition/v2/human-turns.ts");
  assert.match(journal,/persona_id IS NOT DISTINCT FROM/);
  assert.doesNotMatch(journal,/persona_digest IS NOT DISTINCT FROM/, "republishing must not erase the conversation (founder, 26-12-2026)");
});
test("baseline: conversation.routed has registered schema",()=>{
  assert.match(read("apps/server/src/engine/events/schemas.ts"),/"conversation\.routed"\s*:/);
});
// Cableado (2026-12-16): lo que aquí se comprobaba como ausente ahora debe existir.
test("cableado: el runtime llama a la composición real y mantiene la puerta de perfiles",()=>{
  assert.match(runtime(),/this\.transversal!\.orchestrate\(/);
  assert.match(runtime(),/PERSONA_CONVERSATION_DENIED/);
});
test("cableado: el chat web consume el evento transversal",()=>{
  assert.match(chat(),/useInterlocutor/);
});
test("cableado: apagado por defecto",()=>{
  assert.match(read("apps/server/src/engine/transversal/compose.ts"),/!== "1"\) return new Set\(\)/);
});
