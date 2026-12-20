import assert from "node:assert/strict";
import { test } from "node:test";
import { startVisiblePolling } from "../apps/web/src/hooks/visiblePolling.ts";

test("visible polling waits while hidden, shares a pending read and aborts on stop", async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "document");
  const browser = Object.assign(new EventTarget(), { visibilityState: "hidden" });
  Object.defineProperty(globalThis, "document", { value: browser, configurable: true });
  let calls = 0;
  let receivedSignal: AbortSignal | undefined;
  let settle: () => void = () => {};
  const poll = startVisiblePolling(signal => {
    calls++;
    receivedSignal = signal;
    return new Promise<void>(resolve => { settle = resolve; });
  });
  try {
    await poll.refresh();
    assert.equal(calls, 0);
    browser.visibilityState = "visible";
    browser.dispatchEvent(new Event("visibilitychange"));
    const first = poll.refresh();
    assert.equal(poll.refresh(), first);
    await Promise.resolve();
    assert.equal(calls, 1);
    browser.visibilityState = "hidden";
    browser.dispatchEvent(new Event("visibilitychange"));
    settle();
    await first;
    await poll.refresh();
    assert.equal(calls, 1);
    browser.visibilityState = "visible";
    browser.dispatchEvent(new Event("visibilitychange"));
    const second = poll.refresh();
    await Promise.resolve();
    assert.equal(calls, 2);
    poll.stop();
    assert.equal(receivedSignal?.aborted, true);
    settle();
    await second;
  } finally {
    poll.stop();
    if (descriptor) Object.defineProperty(globalThis, "document", descriptor);
    else Reflect.deleteProperty(globalThis, "document");
  }
});
