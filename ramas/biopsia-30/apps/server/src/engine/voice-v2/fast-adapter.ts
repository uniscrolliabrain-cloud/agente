// C13_SHARED_FAST_ADAPTER_V2: voice reuses the chat runtime and its authority.
import { EventType } from "@ag-ui/core";
import type { Subscription } from "rxjs";
import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import type { CognitionV2Runtime } from "../cognition/v2/runtime.ts";
import { runInTenantScope } from "../../tenant-scope.ts";
import type { SharedFastVoicePort } from "./contracts.ts";
export class CognitionFastVoiceAdapter implements SharedFastVoicePort {
  constructor(readonly runtime: CognitionV2Runtime) {}
  async stream(identity: CognitiveIdentity, input: { threadId: string; turnId: string; text: string; contextSnapshotId: string },
    signal: AbortSignal, onText: (text: string) => Promise<void>): Promise<{ receiptId: string; text: string }> {
    signal.throwIfAborted();
    // A voice session may reference only an authorized, currently valid snapshot.
    if (!await this.runtime.context.readSnapshot(identity, input.contextSnapshotId)) throw Error("VOICE_CONTEXT_REVOKED");
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      let text = "", succeeded = false, ended = false, draining = false;
      let receiptId: string | undefined;
      let subscription: Subscription | undefined;
      let writes = Promise.resolve();
      const finish = (error?: Error) => {
        if (ended) return;
        if (!error && receiptId) {
          if (draining) return;
          draining = true;
          subscription?.unsubscribe();
          const durableReceipt = receiptId;
          // AG5_A15_DRAIN_FENCE_V1: cancellation stays live until queued delivery ends.
          void writes.then(async () => {
            if (ended) return;
            if (!await this.runtime.context.readSnapshot(identity, input.contextSnapshotId)) throw Error("VOICE_CONTEXT_REVOKED");
            if (ended) return;
            if (signal.aborted) { abort(); return; }
            ended = true;
            signal.removeEventListener("abort", abort);
            resolve({ text, receiptId: durableReceipt });
          }).catch(() => finish(Error("VOICE_OUTPUT_REJECTED")));
          return;
        }
        ended = true;
        signal.removeEventListener("abort", abort);
        subscription?.unsubscribe();
        reject(error ?? Error("VOICE_FAST_INCOMPLETE"));
      };
      const abort = () => finish(Error("VOICE_INTERRUPTED"));
      if (signal.aborted) { abort(); return; }
      signal.addEventListener("abort", abort, { once: true });
      subscription = runInTenantScope({ tenantId: identity.tenantId, actorId: identity.actorId }, () =>
        this.runtime.chat(identity.owner, { threadId: input.threadId, runId: input.turnId,
          messages: [{ id: `${input.turnId}:user`, role: "user", content: input.text }], state: {}, tools: [], context: [], forwardedProps: {} }, {
          contextSnapshotId: input.contextSnapshotId,
          onReceipt: (receipt) => {
            if (ended || draining) return;
            if (receipt.contextSnapshotId !== input.contextSnapshotId || !receipt.id || (receiptId && receiptId !== receipt.id)) {
              finish(Error("VOICE_CONTEXT_MISMATCH"));
              return;
            }
            receiptId = receipt.id;
          },
        })
          .subscribe({
            next: (event) => {
              if (ended || draining) return;
              if (event.type === EventType.TEXT_MESSAGE_CONTENT && "delta" in event && typeof event.delta === "string") {
                const delta = event.delta;
                if (text.length + delta.length > 16000) { finish(Error("VOICE_OUTPUT_TOO_LARGE")); return; }
                text += delta; writes = writes.then(async () => {
                  if (ended || signal.aborted) throw Error("VOICE_INTERRUPTED");
                  if (!await this.runtime.context.readSnapshot(identity, input.contextSnapshotId)) throw Error("VOICE_CONTEXT_REVOKED");
                  if (ended || signal.aborted) throw Error("VOICE_INTERRUPTED");
                  await onText(delta);
                });
                void writes.catch(() => finish(Error("VOICE_OUTPUT_REJECTED")));
              } else if (event.type === EventType.RUN_ERROR) finish(Error("VOICE_FAST_FAILED"));
              else if (event.type === EventType.RUN_FINISHED) succeeded = true;
            },
            error: () => finish(Error("VOICE_FAST_FAILED")),
            complete: () => finish(succeeded ? undefined : Error("VOICE_FAST_INCOMPLETE")),
          }));
      if (ended || draining) subscription.unsubscribe();
    });
  }
}
