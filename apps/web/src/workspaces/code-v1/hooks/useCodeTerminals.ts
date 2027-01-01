// CODE_TERMINALS_V1 - que terminales hay, cual se ve y cuanto ocupa el panel.
import { txt } from "../../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../../api/client";
import { closeTerminal, createTerminal, listTerminals, type CodeTerminal, type TerminalList, type TerminalTarget } from "../adapters/CodeTerminals";

const KEY = "agntia-code.terminal.v1";
type Saved = { ratio: number; visible: string | null; open: boolean };
function readSaved(): Saved {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    if (value) return { ratio: typeof value.ratio === "number" && value.ratio > 0.1 && value.ratio < 0.95 ? value.ratio : 1 / 3, visible: typeof value.visible === "string" ? value.visible : null, open: value.open === true };
  } catch { /* sin memoria: se empieza de cero */ }
  return { ratio: 1 / 3, visible: null, open: false };
}
export function terminalError(error: unknown) {
  const code = error instanceof ApiError ? error.message : "";
  return {
    terminal_disabled: txt("El terminal está desactivado en el Computer."), terminal_limit: txt("Ya tienes el máximo de terminales abiertos."),
    terminal_server_unavailable: txt("La conexión con el servidor aún no está preparada."), terminal_closed: txt("Ese terminal ya se ha cerrado."),
  }[code] ?? txt("No se pudo hablar con el terminal. Prueba otra vez.");
}
export function useCodeTerminals(enabled: boolean) {
  const [list, setList] = useState<TerminalList | null>(null);
  const [saved, setSaved] = useState(readSaved);
  const [error, setError] = useState("");
  const working = useRef(false);
  const save = useCallback((change: Partial<Saved>) => setSaved((previous) => {
    const next = { ...previous, ...change };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* solo esta vez */ }
    return next;
  }), []);
  const refresh = useCallback(async () => {
    const next = await listTerminals();
    setList((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    return next;
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let disposed = false, timer: number | undefined;
    const poll = async () => {
      if (document.visibilityState === "visible") await refresh().catch(() => undefined);
      if (!disposed) timer = window.setTimeout(poll, 3000);
    };
    void poll();
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [enabled, refresh]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(""), 5000);
    return () => window.clearTimeout(timer);
  }, [error]);
  const terminals = list?.terminals ?? [];
  const found = terminals.findIndex((terminal) => terminal.id === saved.visible);
  const index = found >= 0 ? found : terminals.length - 1;
  const visible: CodeTerminal | null = terminals[index] ?? null;
  const open = saved.open && Boolean(visible);

  const act = useCallback(async (work: () => Promise<void>) => {
    if (working.current) return;
    working.current = true;
    setError("");
    try { await work(); } catch (cause) { setError(terminalError(cause)); void refresh().catch(() => undefined); } finally { working.current = false; }
  }, [refresh]);
  const create = (target: TerminalTarget = visible?.target ?? "computer") => act(async () => {
    const made = await createTerminal(target, visible?.cols ?? 48, visible?.rows ?? 14);
    setList((previous) => previous && { ...previous, terminals: [...previous.terminals.filter((item) => item.id !== made.id), made] });
    save({ visible: made.id, open: true });
  });
  return {
    available: list?.enabled === true, server: list?.server === true, max: list?.max ?? 8, terminals, visible, index, open, ratio: saved.ratio, error,
    refresh: () => void refresh().catch(() => undefined),
    clearError: () => setError(""), report: setError,
    show(target?: TerminalTarget) {
      const existing = target ? terminals.filter((terminal) => terminal.target === target).at(-1) : visible;
      if (existing) save({ visible: existing.id, open: true }); else void create(target ?? "computer");
    },
    hide: () => save({ open: false }),
    select: (id: string) => save({ visible: id }),
    resize: (ratio: number) => save({ ratio }),
    create,
    /** Cierra el que se ve y pasa al anterior; si era el unico, se oculta el panel. */
    close: () => act(async () => {
      if (!visible) return;
      const next = terminals[index - 1] ?? terminals[index + 1] ?? null;
      await closeTerminal(visible.id).catch((cause) => { if (!(cause instanceof ApiError && cause.message === "terminal_closed")) throw cause; });
      setList((previous) => previous && { ...previous, terminals: previous.terminals.filter((item) => item.id !== visible.id) });
      save({ visible: next?.id ?? null, ...(next ? {} : { open: false }) });
    }),
  };
}
export type CodeTerminals = ReturnType<typeof useCodeTerminals>;
