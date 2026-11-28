import { registerKernelTelemetrySink, type KernelObservation } from "./hooks.ts";

type Sample = Pick<KernelObservation, "stage" | "status" | "durationMs">;
const stages = new Set(["kernel.decision","kernel.denial","runtime.claim","runtime.result","runtime.reconciliation","bus.commit","bus.rollback"]);
const statuses = new Set(["ok","denied","failed","unknown"]);

/** Exporter transport is explicitly injected by trusted bootstrap. No IDs or payloads leave this boundary. */
export function startBatchTelemetrySink(
  send: (batch: readonly Sample[], signal: AbortSignal) => Promise<void>,
  options: { capacity?: number; batchSize?: number; timeoutMs?: number } = {},
) {
  const { capacity = 1024, batchSize = 64, timeoutMs = 5000 } = options;
  if (![capacity,batchSize,timeoutMs].every(Number.isSafeInteger) || capacity < 1 || capacity > 10000 ||
      batchSize < 1 || batchSize > capacity || timeoutMs < 1 || timeoutMs > 60000) throw Error("TELEMETRY_CONFIG_INVALID");
  const queue: Sample[] = [];
  let stopped = false, active = false, scheduled: ReturnType<typeof setImmediate> | undefined;
  let controller: AbortController | undefined;
  let accepted = 0, exported = 0, rejected = 0, discarded = 0, uncertain = 0, inFlight = 0;
  let timedOut = false;
  function schedule() {
    if (stopped || active || scheduled || !queue.length) return;
    scheduled = setImmediate(() => { scheduled = undefined; void drain(); });
    scheduled.unref();
  }
  async function drain() {
    if (stopped || active || !queue.length) return;
    active = true;
    const batch = queue.splice(0, batchSize);
    inFlight = batch.length;
    timedOut = false;
    controller = new AbortController();
    const signal = controller.signal;
    const timer = setTimeout(() => { timedOut = true; controller?.abort(); }, timeoutMs);
    timer.unref();
    try {
      // Transport must honor cancellation. Keep single flight even if it does not.
      await send(batch, signal);
      if (signal.aborted) uncertain += batch.length;
      else exported += batch.length;
    } catch { uncertain += batch.length; }
    finally {
      clearTimeout(timer); controller = undefined; inFlight = 0; active = false; schedule();
    }
  }
  const unregister = registerKernelTelemetrySink({ record(o) {
    if (stopped) return;
    if (!stages.has(o.stage) || !statuses.has(o.status) || !Number.isFinite(o.durationMs) ||
        o.durationMs < 0 || queue.length + inFlight >= capacity) { rejected++; return; }
    queue.push({ stage:o.stage,status:o.status,durationMs:o.durationMs }); accepted++; schedule();
  } });
  return {
    stats: () => ({ received: accepted + rejected, accepted, exported, dropped: rejected + discarded, rejected, discarded, uncertain, queued: queue.length, inFlight, stopped, stalled: active && timedOut }),
    stop() {
      if (stopped) return;
      stopped = true; unregister();
      if (scheduled) clearImmediate(scheduled);
      scheduled = undefined; discarded += queue.length; queue.length = 0; controller?.abort();
    },
  };
}
