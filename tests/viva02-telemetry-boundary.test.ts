import assert from "node:assert/strict";
import { test } from "node:test";
import { observeKernel, registerKernelTelemetrySink, type KernelObservation } from "../apps/server/src/engine/observability/hooks.ts";

test("runtime extras never cross the telemetry sink boundary", () => {
  const received: KernelObservation[] = [];
  const off = registerKernelTelemetrySink({ record: entry => { received.push(entry); } });
  try {
    const input = { stage: "bus.commit" as const, status: "ok" as const, durationMs: 2,
      correlationId: "fixture-correlation", tenantId: "fixture-tenant", prompt: "fixture-private",
      payload: { secret: "fixture-secret" } };
    observeKernel(input);
    assert.deepEqual(received, [{ stage: "bus.commit", status: "ok", durationMs: 2, correlationId: "fixture-correlation" }]);
  } finally { off(); }
});

test("sink mutation and failure do not contaminate another sink", () => {
  const received: KernelObservation[] = [];
  const offA = registerKernelTelemetrySink({ record: entry => { entry.durationMs = 99; throw new Error("fixture"); } });
  const offB = registerKernelTelemetrySink({ record: entry => { received.push(entry); } });
  try {
    const input: KernelObservation = { stage: "kernel.denial", status: "denied", durationMs: 3 };
    observeKernel(input);
    assert.deepEqual(received, [input]);
    assert.equal(input.durationMs, 3);
  } finally { offA(); offB(); }
});
