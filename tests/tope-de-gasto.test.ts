// El tope de gasto cuenta todo el día, distingue chat y tareas, y nunca corta el trabajo porque falle la cuenta.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { GuardrailService } from "../apps/server/src/engine/guardrails/service.ts";
import { quotaReached, recentUsage } from "../apps/server/src/engine/guardrails/usage.ts";

const quota = { tokensPerDay: 1e9, tasksActive: 9, tasksPerHour: 9, eventsPerDay: 9, turnsActive: 9, costEurPerDay: 1e9, fastCallsPerHour: 1e9, slowCallsPerHour: 1e9 };

test("cuenta más de mil llamadas en un día y deja fuera las de ayer", async () => {
  const db = await createStore();
  try {
    const now = Date.now(), at = (hours: number) => new Date(now - hours * 3_600_000).toISOString();
    for (let i = 0; i < 3; i++) await db.put("ana", "llm-usage", { id: `vieja-${i}`, source: "chat", date: at(30), inputTokens: 1000, outputTokens: 0, costEur: 1 });
    for (let i = 0; i < 1100; i++) await db.put("ana", "llm-usage", { id: `hoy-${i}`, source: i % 2 ? "chat" : "task", date: at(i < 100 ? 0.5 : 5), inputTokens: 1, outputTokens: 1, costEur: 0 });
    assert.deepEqual(await recentUsage(db, "ana", "chat", now), { tokensToday: 2200, costToday: 0, callsThisHour: 50 });
    const guardrails = new GuardrailService(db);
    assert.equal(await quotaReached(db, guardrails, "alfa", "ana", "chat"), null);
    await guardrails.setQuota("alfa", { ...quota, slowCallsPerHour: 50 });
    assert.match((await quotaReached(db, guardrails, "alfa", "ana", "task")) ?? "", /50 llamadas slow\/hora/);
    assert.equal(await quotaReached(db, guardrails, "alfa", "ana", "chat"), null);
    await guardrails.setQuota("alfa", { ...quota, tokensPerDay: 2200 });
    assert.match((await quotaReached(db, guardrails, "alfa", "ana", "chat")) ?? "", /2200 tokens\/dia/);
    assert.equal(await quotaReached({ listPaged: async () => { throw Error("base caída"); } } as never, guardrails, "alfa", "ana", "chat"), null);
  } finally { await db.close(); }
});
