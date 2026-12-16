import { useCallback, useEffect, useRef, useState } from "react";
import { captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";
import { useSyncExternalStore } from "react";
import {
  createThread as apiCreateThread,
  deleteThread as apiDeleteThread,
  listThreads,
  renameThread as apiRenameThread,
  updateThread as apiUpdateThread,
  type Thread,
} from "../api/threads";

const ACTIVE_KEY = "agente_active_thread";

export function useThreads(enabled: boolean) {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  const [verifiedRevision, setVerifiedRevision] = useState<number | null>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ACTIVE_KEY);
    } catch {
      return null;
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // THREADS_LOADED_V1 - la lista se ha leido bien al menos una vez. Una lista
  // vacia por error no es "sin conversaciones".
  const [loaded, setLoaded] = useState(false);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    const session = captureSession();
    setLoading(true);
    try {
      const list = await listThreads();
      if (!mountedRef.current || !session.isCurrent()) return;
      setThreads(list);
      setActiveId((id) => id && list.some((thread) => thread.id === id) ? id : list[0]?.id ?? null);
      setVerifiedRevision(revision);
      setLoaded(true);
      setError(null);
    } catch (err) {
      if (!mountedRef.current || !session.isCurrent()) return;
      setError(err instanceof Error ? err.message : "Error cargando conversaciones");
    } finally {
      if (mountedRef.current && session.isCurrent()) setLoading(false);
    }
  }, [enabled, revision]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    try {
      if (activeId) localStorage.setItem(ACTIVE_KEY, activeId);
      else localStorage.removeItem(ACTIVE_KEY);
    } catch {
      /* localStorage puede fallar en modo privado */
    }
  }, [activeId]);

  const createNew = useCallback(
    async (title?: string): Promise<Thread | null> => {
      const session = captureSession();
      try {
        const thread = await apiCreateThread(title);
        if (!session.isCurrent()) return null;
        setThreads((current) => [thread, ...current]);
        setActiveId(thread.id);
        setError(null);
        return thread;
      } catch (err) {
        if (!session.isCurrent()) return null;
        setError(err instanceof Error ? err.message : "Error creando conversación");
        return null;
      }
    },
    [],
  );

  const rename = useCallback(async (id: string, title: string) => {
    try {
      const updated = await apiRenameThread(id, title);
      setThreads((current) => current.map((t) => (t.id === id ? updated : t)));
      setError(null);
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error renombrando");
      return null;
    }
  }, []);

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
      try {
        const updated = await apiUpdateThread(id, changes);
        setThreads((current) => current.map((t) => (t.id === id ? { ...t, ...updated } : t)));
        setError(null);
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error actualizando la conversación");
        return null;
      }
    },
    [],
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        await apiDeleteThread(id);
        setThreads((current) => {
          const next = current.filter((t) => t.id !== id);
          if (id === activeId) {
            setActiveId(next.length > 0 ? next[0].id : null);
          }
          return next;
        });
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error borrando");
      }
    },
    [activeId],
  );

  const select = useCallback((id: string | null) => {
    setActiveId(id);
  }, []);

  const touch = useCallback((id: string, updatedAt?: string) => {
    setThreads((current) => {
      const idx = current.findIndex((t) => t.id === id);
      if (idx < 0) return current;
      const item = current[idx];
      const next = [...current];
      next[idx] = { ...item, updatedAt: updatedAt ?? new Date().toISOString() };
      next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return next;
    });
  }, []);

  return {
    threads: enabled && verifiedRevision === revision ? threads : [],
    activeId: enabled && verifiedRevision === revision ? activeId : null,
    error,
    loading,
    loaded: enabled && loaded && verifiedRevision === revision,
    refresh,
    createNew,
    rename,
    patch,
    remove,
    select,
    touch,
  };
}