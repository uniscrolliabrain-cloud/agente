import assert from "node:assert/strict";
import { test } from "node:test";
import { recordProfessionalPrompt } from "../apps/server/src/engine/cognition/v2/professional-prompt.ts";
test("G18 rejects invalid budgets before context access",async()=>{
  const fail=()=>{throw Error("unexpected access");};
  const context={prepared:fail,readSnapshot:fail,assertAuthorized:fail};
  await assert.rejects(recordProfessionalPrompt(context,{record:fail},
    {} as Parameters<typeof recordProfessionalPrompt>[2],
    {lane:"fast",runKey:"run",threadId:"thread",runId:"run",messages:[],preamble:"system",query:"q",maxBytes:48001},fail),/PROMPT_BUDGET/);
});
