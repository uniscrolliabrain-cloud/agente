// WORKSPACE_VIEW_HOOK_V1 - carga la definicion del workspace y ejecuta una de
// sus vistas declaradas. No usa el resolver del chat: la vista del workspace
// tiene su propio workspaceId y su propia query.
import { useEffect, useState } from "react";
import { parseViewEnvelope, type ViewEnvelope } from "@agente/domain/view-envelope";
import {
  getWorkspaceDetail,
  getWorkspaceView,
  type WorkspaceDetail,
} from "../api/workspaces";

export function useWorkspaceView(workspaceId: string | null, viewId: string | null, scope?: { tenantId: string; generation: number }) {
  const tenantId = scope?.tenantId;
  const generation = scope?.generation;
  const requestKey = JSON.stringify([workspaceId, viewId, tenantId, generation]);
  const [resolvedKey, setResolvedKey] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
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
    setDetail(null);
    setView(null);
    setResolvedKey(null);
    setLoading(true);
    setError(null);
    void (async () => {
      try {
        const nextDetail = await getWorkspaceDetail(workspaceId);
        if (cancelled) return;
        setDetail(nextDetail);
        const target = viewId ?? (tenantId ? undefined : nextDetail.viewDefinitions[0]?.id);
        if (!target) {
          setView(null);
          return;
        }
        const nextView = await getWorkspaceView(workspaceId, target);
        if (cancelled) return;
        const parsed = parseViewEnvelope(nextView);
        if (!parsed || parsed.workspaceId !== workspaceId || (tenantId && (parsed.tenantId !== tenantId || parsed.id !== `${workspaceId}:${target}` || !parsed.permissions.canView))) {
          throw new Error("Proyección incompatible con el contexto");
        }
        setView(parsed);
        setResolvedKey(requestKey);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "No se pudo cargar el workspace");
          setView(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId, viewId, tenantId, generation, requestKey, refresh]);

  return { detail: tenantId && resolvedKey !== requestKey ? null : detail, view: resolvedKey === requestKey ? view : null, loading, error, invalidate: () => { setResolvedKey(null); setRefresh(n => n + 1); } };
}
