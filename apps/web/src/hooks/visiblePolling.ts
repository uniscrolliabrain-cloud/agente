const MIN_INTERVAL = 15_000;
const MAX_BACKOFF = 120_000;

/** One in-flight request, a delay after settlement, and no new work when hidden. */
export function startVisiblePolling(
  load: (signal: AbortSignal) => Promise<void>,
  interval = MIN_INTERVAL,
) {
  const period = Math.max(MIN_INTERVAL, interval);
  let delay = period;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | undefined;
  const controller = new AbortController();
  const visible = () => document.visibilityState === "visible";
  const schedule = () => {
    clearTimeout(timer);
    if (!controller.signal.aborted && visible()) timer = setTimeout(() => void refresh(), delay);
  };
  const refresh = () => {
    clearTimeout(timer);
    if (controller.signal.aborted || !visible()) return Promise.resolve();
    if (running) return running;
    running = Promise.resolve().then(() => {
      controller.signal.throwIfAborted();
      return load(controller.signal);
    }).then(
      () => { delay = period; },
      () => { delay = Math.min(Math.max(period, MAX_BACKOFF), delay * 2); },
    ).finally(() => {
      running = undefined;
      schedule();
    });
    return running;
  };
  const onVisibility = () => {
    if (visible()) void refresh();
    else clearTimeout(timer);
  };
  document.addEventListener("visibilitychange", onVisibility);
  void refresh();
  return {
    refresh,
    stop() {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
