import { useSyncExternalStore } from "react";
import { captureSession, subscribeToSessionChanges } from "../api/client";
import { startVisiblePolling } from "./visiblePolling";

type State<T> = { data: T; error: string | null };

/** A single source per resource. Session changes clear the previous tenant synchronously. */
export function createSharedPolling<T>(initial: T, load: (signal: AbortSignal) => Promise<T>, errorMessage: string, interval?: number) {
  const empty: State<T> = { data: initial, error: null };
  let current = empty;
  let signature: string | undefined;
  const listeners = new Set<() => void>();
  let poll: ReturnType<typeof startVisiblePolling> | undefined;
  let unsubscribeSession: (() => void) | undefined;

  const publish = (next: State<T>) => {
    const nextSignature = JSON.stringify(next);
    if (nextSignature === signature) return;
    signature = nextSignature;
    current = next;
    for (const listener of listeners) listener();
  };

  const start = () => {
    poll?.stop();
    publish(empty);
    const session = captureSession();
    if (!session.session) return;
    poll = startVisiblePolling(async signal => {
      try {
        const data = await load(signal);
        if (!signal.aborted && session.isCurrent()) publish({ data, error: null });
      } catch (error) {
        if (!signal.aborted && session.isCurrent()) {
          publish({ data: current.data, error: error instanceof Error ? error.message : errorMessage });
        }
        throw error;
      }
    }, interval);
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (listeners.size === 1) {
      unsubscribeSession = subscribeToSessionChanges(start);
      start();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size) return;
      unsubscribeSession?.();
      poll?.stop();
      poll = undefined;
      signature = undefined;
      current = empty;
    };
  };
  const noSubscription = () => () => {};
  const emptyState = () => empty;
  const snapshot = () => current;
  return {
    useState(enabled: boolean) {
      return useSyncExternalStore(enabled ? subscribe : noSubscription, enabled ? snapshot : emptyState, emptyState);
    },
    refresh: () => poll?.refresh() ?? Promise.resolve(),
    update: (transform: (data: T) => T) => publish({ data: transform(current.data), error: current.error }),
  };
}
