import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  createThread as apiCreateThread,
  deleteThread as apiDeleteThread,
  listThreads,
  renameThread as apiRenameThread,
  updateThread as apiUpdateThread,
  type Thread,
} from "../api/threads";

import { captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";

const ACTIVE_KEY = "agente_active_thread";

export function useThreads(enabled: boolean) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  const [stateRevision, setStateRevision] = useState(revision);
  const rememberedId = useRef<string | null>(null);
  const initialized = useRef(false);
  const requestVersion = useRef(0);
  const mutationVersion = useRef(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // THREADS_LOADED_V1 - la lista se ha leido bien al menos una vez. Una lista
  // vacia por error no es "sin conversaciones".
  const [loaded, setLoaded] = useState(false);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!enabled || revision !== getSessionRevision()) return;
    const session = captureSession();
    const request = ++requestVersion.current;
    const mutation = mutationVersion.current;
    const current = () => mountedRef.current && session.isCurrent() && requestVersion.current === request;
    setLoading(true);
    try {
      const list = await listThreads();
      if (!current()) return;
      if (mutation !== mutationVersion.current) return;
      setThreads(list);
      // A stored ID is only useful after the current company's list confirms it.
      const restoredId = list.some(thread => thread.id === rememberedId.current) ? rememberedId.current : null;
      setActiveId(current => current && list.some(thread => thread.id === current) ? current : current === null ? restoredId : null);
      setLoaded(true);
      setError(null);
    } catch (err) {
      if (!current()) return;
      setError(err instanceof Error ? err.message : "Error cargando conversaciones");
    } finally {
      if (current()) setLoading(false);
    }
  }, [enabled, revision]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    ++requestVersion.current;
    setThreads([]);
    setActiveId(null);
    setLoaded(false);
    setLoading(false);
    setError(null);
    setStateRevision(revision);
    const previousRemembered = rememberedId.current;
    rememberedId.current = null;
    // Legacy selection is only restored on the first enabled session, never
    // carried across a session change (even when tenant thread IDs coincide).
    if (!enabled) return;
    if (!initialized.current) {
      initialized.current = true;
      try { rememberedId.current = localStorage.getItem(ACTIVE_KEY); } catch {}
    } else if (stateRevision === revision) {
      rememberedId.current = previousRemembered;
    }
    void refresh();
    return () => { ++requestVersion.current; };
  }, [enabled, revision, refresh]);

  useEffect(() => {
    if (!enabled || stateRevision !== revision || revision !== getSessionRevision() || (!loaded && !activeId)) return;
    try {
      rememberedId.current = activeId;
      if (activeId) localStorage.setItem(ACTIVE_KEY, activeId);
      else localStorage.removeItem(ACTIVE_KEY);
    } catch {
      /* localStorage puede fallar en modo privado */
    }
  }, [activeId, loaded, enabled, stateRevision, revision]);

  const createNew = useCallback(
    async (title?: string): Promise<Thread | null> => {
      if (!enabled || stateRevision !== revision || revision !== getSessionRevision()) return null;
      const session = captureSession();
      try {
        const thread = await apiCreateThread(title);
        if (!mountedRef.current || !session.isCurrent()) return null;
        ++mutationVersion.current;
        setThreads((current) => [thread, ...current.filter(t => t.id !== thread.id)]);
        setActiveId(thread.id);
        setError(null);
        return thread;
      } catch (err) {
        if (!mountedRef.current || !session.isCurrent()) return null;
        setError(err instanceof Error ? err.message : "Error creando conversación");
        return null;
      }
    },
    [enabled, stateRevision, revision],
  );

  const rename = useCallback(async (id: string, title: string) => {
      if (!enabled || stateRevision !== revision || revision !== getSessionRevision()) return null;
      const session = captureSession();
    try {
      const updated = await apiRenameThread(id, title);
        if (!mountedRef.current || !session.isCurrent()) return null;
        ++mutationVersion.current;
      setThreads((current) => current.map((t) => (t.id === id ? updated : t)));
      setError(null);
      return updated;
    } catch (err) {
      if (!mountedRef.current || !session.isCurrent()) return null;
        setError(err instanceof Error ? err.message : "Error renombrando");
      return null;
    }
  }, [enabled, stateRevision, revision]);

  // THREAD_ORGANIZE_V1 - mover a proyecto o asignar responsable sin recargar.
  const patch = useCallback(
    async (
      id: string,
      changes: Partial<{
        projectId: string | null;
        assignedTo: string | null;
        assignedKind: "human" | "agent" | null;
      }>,
    ) => {
      if (!enabled || stateRevision !== revision || revision !== getSessionRevision()) return null;
      const session = captureSession();
      try {
        const updated = await apiUpdateThread(id, changes);
        if (!mountedRef.current || !session.isCurrent()) return null;
        ++mutationVersion.current;
        setThreads((current) => current.map((t) => (t.id === id ? { ...t, ...updated } : t)));
        setError(null);
        return updated;
      } catch (err) {
        if (!mountedRef.current || !session.isCurrent()) return null;
        setError(err instanceof Error ? err.message : "Error actualizando la conversación");
        return null;
      }
    },
    [enabled, stateRevision, revision],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!enabled || stateRevision !== revision || revision !== getSessionRevision()) return undefined;
      const session = captureSession();
      try {
        await apiDeleteThread(id);
        if (!mountedRef.current || !session.isCurrent()) return undefined;
        ++mutationVersion.current;
        setThreads((current) => {
          const next = current.filter((t) => t.id !== id);
          setActiveId(selected => selected === id ? next[0]?.id ?? null : selected);
          return next;
        });
        setError(null);
      } catch (err) {
        if (!mountedRef.current || !session.isCurrent()) return undefined;
        setError(err instanceof Error ? err.message : "Error borrando");
      }
    },
    [enabled, stateRevision, revision],
  );

  const select = useCallback((id: string | null) => {
    if (!enabled || stateRevision !== revision || revision !== getSessionRevision()) return;
    rememberedId.current = id;
    setActiveId(id);
  }, [enabled, stateRevision, revision]);

  const touch = useCallback((id: string, updatedAt?: string) => {
    if (!enabled || stateRevision !== revision || revision !== getSessionRevision()) return;
    setThreads((current) => {
      const idx = current.findIndex((t) => t.id === id);
      if (idx < 0) return current;
      const item = current[idx];
      const next = [...current];
      next[idx] = { ...item, updatedAt: updatedAt ?? new Date().toISOString() };
      next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return next;
    });
  }, [enabled, stateRevision, revision]);

  const visible = enabled && stateRevision === revision;
  return {
    threads: visible ? threads : [],
    activeId: visible ? activeId : null,
    error: visible ? error : null,
    loading: visible && loading,
    loaded: visible && loaded,
    refresh,
    createNew,
    rename,
    patch,
    remove,
    select,
    touch,
  };
}