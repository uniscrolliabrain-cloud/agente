// WORKSPACE_VIEW_HOOK_V1 - carga la definicion del workspace y ejecuta una de
// sus vistas declaradas. No usa el resolver del chat: la vista del workspace
// tiene su propio workspaceId y su propia query.
import { useEffect, useState } from "react";
import { captureSession, subscribeToSessionChanges } from "../api/client";
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import {
  getWorkspaceDetail,
  getWorkspaceView,
  type WorkspaceDetail,
} from "../api/workspaces";

export function useWorkspaceView(workspaceId: string | null, viewId: string | null) {
  const [detail, setDetail] = useState<WorkspaceDetail | null>(null);
  const [view, setView] = useState<ViewEnvelope | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId) {
      setDetail(null);
      setView(null);
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    const { isCurrent } = captureSession();
    const isActive = () => !cancelled && isCurrent();
    const unsubscribe = subscribeToSessionChanges(() => {
      cancelled = true;
      setDetail(null);
      setView(null);
      setError(null);
      setLoading(false);
    });
    setLoading(true);
    setError(null);
    void (async () => {
      try {
        const nextDetail = await getWorkspaceDetail(workspaceId);
        if (!isActive()) return;
        setDetail(nextDetail);
        const target = viewId ?? nextDetail.viewDefinitions[0]?.id;
        if (!target) {
          setView(null);
          return;
        }
        const nextView = await getWorkspaceView(workspaceId, target);
        if (isActive()) setView(nextView);
      } catch (err) {
        if (isActive()) {
          setError(err instanceof Error ? err.message : "No se pudo cargar el workspace");
          setView(null);
        }
      } finally {
        if (isActive()) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [workspaceId, viewId]);

  return { detail, view, loading, error };
}
