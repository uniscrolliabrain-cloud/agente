import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { apiFetch, captureSession, clearSession, getSession, setSession, subscribeToSessionChanges } from "../apps/web/src/api/client.ts";
import { streamChat } from "../apps/web/src/api/chat.ts";

function mockBrowser(t: TestContext) {
  const storage = new Map<string, string>();
  const values = {
    window: new EventTarget(),
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  };
  for (const [key, value] of Object.entries(values)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
}

test("a previous session's 401 cannot close the current session", async (t) => {
  mockBrowser(t);
  t.mock.method(globalThis, "fetch", async () => {
    setSession({ token: "synthetic-next", mode: "live" });
    return new Response(null, { status: 401 });
  });
  setSession({ token: "synthetic-previous", mode: "live" });
  await assert.rejects(apiFetch("/api/workspaces"), { status: 409 });
  assert.equal(getSession()?.token, "synthetic-next");
});

test("logout invalidates the old stream even when the same token is restored", async (t) => {
  mockBrowser(t);
  const session = { token: "synthetic-reused", mode: "live" } as const;
  setSession(session);
  const captured = captureSession();
  let invalidations = 0;
  const unsubscribe = subscribeToSessionChanges(() => { invalidations += 1; });
  try {
    t.mock.method(globalThis, "fetch", async () => {
      clearSession();
      setSession(session);
      return new Response("data: {\"type\":\"TEXT_MESSAGE_CONTENT\",\"delta\":\"old\"}\n\n");
    });
    const events: unknown[] = [];
    await assert.rejects(streamChat({ threadId: "thread", runId: "run", messages: [] },
      (event) => events.push(event), new AbortController().signal), { status: 409 });
    assert.equal(captured.isCurrent(), false);
    assert.equal(invalidations, 2);
    assert.deepEqual(events, []);
  } finally {
    unsubscribe();
  }
});
