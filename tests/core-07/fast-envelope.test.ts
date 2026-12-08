import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";
test("Fast rechaza historial estructurado antes de admitir o despachar", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const memberships = new TenantService(db, testConfig());
    await memberships.addMembership("alice", "A", "member");
    await db.put("system", "users", { id: "alice", data: { active: true } });
    let calls = 0;
    const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
      stream: async () => { calls++; return "unexpected"; },
    });
    const input = { threadId: "thread", runId: "run", state: {}, context: [], tools: [], forwardedProps: {},
      messages: [{ id: "old", role: "user", content: [{ type: "text", text: "structured" }] }, { id: "new", role: "user", content: "Hola" }] } as unknown as RunAgentInput;
    const events = await new Promise<BaseEvent[]>((resolve, reject) => {
      const all: BaseEvent[] = [];
      runInTenantScope({ tenantId: "A", actorId: "alice" }, () => runtime.chat("alice", input))
        .subscribe({ next: e => all.push(e), error: reject, complete: () => resolve(all) });
    });
    assert.equal(events.at(-1)?.type, EventType.RUN_ERROR);
    assert.equal(calls, 0);
    assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_chat_runs WHERE tenant='A'")).length, 0);
  } finally { await db.close(); }
});
