import { txt } from "../i18n";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";
import { reconcileThreads, retryDelay } from "../lib/thread-list";
import {
  createThread as apiCreateThread,
  deleteThread as apiDeleteThread,
  getThread,
  openAgentChat,
  listThreads,
  renameThread as apiRenameThread,
  updateThread as apiUpdateThread,
  type Thread,
} from "../api/threads";

import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";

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
  const verifiedRef = useRef<number | null>(null);
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  // Conversaciones creadas aquí: una lista pedida antes de crearlas no las trae.
  const created = useRef<Thread[]>([]);
  const failures = useRef(0);
  const [retry, setRetry] = useState(0);

  // THREADS_SCOPE_V1 - lista y selección solo valen para la sesión que las comprobó.
  const adopt = useCallback((next: Thread[], id: string | null, at: number) => {
    verifiedRef.current = at;
    setVerifiedRevision(at);
    setThreads(next);
    setActiveId(id);
  }, []);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    const session = captureSession();
    const before = new Set(created.current.map(({ id }) => id));
    setLoading(true);
    try {
      const list = await listThreads();
      if (!mountedRef.current || !session.isCurrent()) return;
      const next = reconcileThreads(list, created.current.filter(({ id }) => !before.has(id)), activeRef.current);
      adopt(next.threads, next.activeId, revision);
      failures.current = 0;
      setLoaded(true);
      setError(null);
    } catch (err) {
      if (!mountedRef.current || !session.isCurrent()) return;
      setError(err instanceof Error ? err.message : txt("Error cargando conversaciones"));
      setRetry((value) => value + 1);
      // Sin lista, la conversación que estaba abierta se comprueba por su cuenta:
      // un fallo del listado no puede dejar el chat inservible.
      const cached = activeRef.current;
      if (cached && verifiedRef.current !== revision) {
        const own = await getThread(cached).catch(() => null);
        if (mountedRef.current && session.isCurrent() && own?.id === cached && verifiedRef.current !== revision && activeRef.current === cached) {
          setLoaded(false);
          adopt([own], cached, revision);
        }
      }
    } finally {
      if (mountedRef.current && session.isCurrent()) setLoading(false);
    }
  }, [enabled, revision, adopt]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    created.current = [];
    failures.current = 0;
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled || retry === 0) return;
    const timer = setTimeout(() => void refresh(), retryDelay(failures.current++));
    return () => clearTimeout(timer);
  }, [enabled, retry, refresh]);

  useEffect(() => {
    try {
      if (activeId) localStorage.setItem(ACTIVE_KEY, activeId);
      else localStorage.removeItem(ACTIVE_KEY);
    } catch {
      /* localStorage puede fallar en modo privado */
    }
  }, [activeId]);

  const createNew = useCallback(
    async (title?: string, get: () => Promise<Thread> = () => apiCreateThread(title)): Promise<Thread | null> => {
      const session = captureSession();
      try {
        const thread = await get();
        if (!session.isCurrent()) return null;
        created.current = [thread, ...created.current.filter((t) => t.id !== thread.id)];
        const at = getSessionRevision();
        if (verifiedRef.current === at) {
          setThreads((current) => [thread, ...current.filter((t) => t.id !== thread.id)]);
          setActiveId(thread.id);
        } else {
          // La acaba de crear esta sesión: es válida aunque la lista no haya llegado.
          setLoaded(false);
          adopt([thread], thread.id, at);
        }
        setError(null);
        return thread;
      } catch (err) {
        if (!session.isCurrent()) return null;
        setError(err instanceof Error ? err.message : txt("Error creando conversación"));
        return null;
      }
    },
    [adopt],
  );

  /** UN_CHAT_POR_AGENTE_V1 - el chat de un agente; `fresh`: empieza otro y el anterior queda en su línea. */
  const open = useCallback((agent: ChatAgent, fresh = false) => createNew(undefined, () => openAgentChat(agent, fresh)), [createNew]);

  const rename = useCallback(async (id: string, title: string) => {
    const session = captureSession();
    try {
      const updated = await apiRenameThread(id, title);
      if (!session.isCurrent()) return null;
      setThreads((current) => current.map((t) => (t.id === id ? updated : t)));
      setError(null);
      return updated;
    } catch (err) {
      if (!session.isCurrent()) return null;
      setError(err instanceof Error ? err.message : txt("Error renombrando"));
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
      const session = captureSession();
      try {
        const updated = await apiUpdateThread(id, changes);
        if (!session.isCurrent()) return null;
        setThreads((current) => current.map((t) => (t.id === id ? { ...t, ...updated } : t)));
        setError(null);
        return updated;
      } catch (err) {
        if (!session.isCurrent()) return null;
        setError(err instanceof Error ? err.message : txt("Error actualizando la conversación"));
        return null;
      }
    },
    [],
  );

  const remove = useCallback(
    async (id: string) => {
      const session = captureSession();
      try {
        await apiDeleteThread(id);
        if (!session.isCurrent()) return;
        created.current = created.current.filter((thread) => thread.id !== id);
        setThreads((current) => {
          const next = current.filter((t) => t.id !== id);
          if (id === activeId) {
            setActiveId(next.length > 0 ? next[0].id : null);
          }
          return next;
        });
        setError(null);
      } catch (err) {
        if (!session.isCurrent()) return;
        setError(err instanceof Error ? err.message : txt("Error borrando"));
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
    open,
    rename,
    patch,
    remove,
    select,
    touch,
  };
}