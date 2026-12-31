// CODE_WORK_UI_V1 - estado compartido de los trabajos de codigo del usuario.
import { txt } from "../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { decideCodeWork, delegateCodeWork, listCodeWork, type CodeWorkItem } from "../../api/codeWork";
import { pollInterval } from "./model";

export function useCodeWork() {
  const [enabled, setEnabled] = useState(false);
  const [items, setItems] = useState<CodeWorkItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const refresh = useCallback(async () => {
    try {
      const view = await listCodeWork();
      // La demo responde sin lista: sin esta comprobacion el chat tumbaba toda la app.
      if (!Array.isArray(view?.items)) throw new Error("Respuesta de trabajos no valida");
      if (!mounted.current) return view.items;
      setEnabled(view.enabled);
      setItems(view.items);
      setError(null);
      return view.items;
    } catch {
      // Sin backend de codigo (otro tenant o rama sin el endpoint) no se muestra nada.
      if (mounted.current) setEnabled(false);
      return [];
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const loop = async () => {
      const current = await refresh();
      if (!mounted.current) return;
      timer.current = setTimeout(loop, pollInterval(current));
    };
    void loop();
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, [refresh]);

  const delegate = useCallback(async (prompt: string) => {
    setBusy("delegate");
    try {
      await delegateCodeWork(prompt, crypto.randomUUID());
      setError(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : txt("No se pudo encargar"));
      throw err;
    } finally {
      if (mounted.current) setBusy(null);
    }
  }, [refresh]);

  const decide = useCallback(async (item: CodeWorkItem, approve: boolean) => {
    setBusy(item.taskId);
    try {
      await decideCodeWork(item, approve);
      setError(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : txt("No se pudo enviar la decisión"));
    } finally {
      if (mounted.current) setBusy(null);
    }
  }, [refresh]);

  return { enabled, items, error, busy, delegate, decide };
}
