import assert from "node:assert/strict";
import { test } from "node:test";
import { assertSopResumeBinding } from "../apps/server/src/engine/sop-executor.ts";
test("G27 human answer is bound to the exact waiting step",()=>{
  assert.doesNotThrow(()=>assertSopResumeBinding({pendingInputStepId:"ask",answer:"yes"},"ask","ask_user"));
  assert.throws(()=>assertSopResumeBinding({pendingInputStepId:"ask",answer:"yes"},"send","prepare_email"),/SOP_RESUME_BINDING_MISMATCH/);
  assert.throws(()=>assertSopResumeBinding({approvalResult:{ok:true}},"send","prepare_email"),/SOP_RESUME_BINDING_MISMATCH/);
  assert.throws(()=>assertSopResumeBinding({pendingInputStepId:"ask",pendingApprovalStepId:"ask"},"ask","ask_user"),/SOP_RESUME_BINDING_MISMATCH/);
});
