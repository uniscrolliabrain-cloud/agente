import {test} from "node:test";
import assert from "node:assert/strict";
import {terminalMetaHint} from "../../apps/server/src/engine/cognition/v2/meta-receipt.ts";
test("terminal receipt meta rules reuse historic policy without claiming progress",()=>{
 const at="2026-12-11T12:00:00Z";
 assert.equal(terminalMetaHint("completed",at)?.rule,"slow_ready_fast_idle");
 assert.equal(terminalMetaHint("failed",at)?.rule,"slow_failed_urgent");
 assert.equal(terminalMetaHint("cancelled",at),null);
 assert.equal(terminalMetaHint("completed","invalid"),null);
});
