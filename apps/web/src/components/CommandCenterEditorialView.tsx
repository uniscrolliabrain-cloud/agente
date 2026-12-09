// COMMAND_CENTER_EDITORIAL_VIEW_V1 - misma carga y contratos que
// CommandCenterView, con la composición editorial aprobada en UI Lab.
// Se puede revertir con VITE_COMMAND_CENTER_V2=false.
import { useCallback, useEffect, useState, useRef, useSyncExternalStore, type ComponentType } from "react";
import { captureSession, getSessionRevision, subscribeToSessionChanges, isSyntheticWorkspace } from "../api/client";
import { getCompanyOverview, type CompanyOverview } from "../api/company";
import CommandCenterEditorial, { type CommandCenterEditorialProps } from "./command-center-editorial-legacy/CommandCenterEditorial";

export type CommandCenterPresentation = ComponentType<CommandCenterEditorialProps>;

interface Props {
  presentation?: CommandCenterPresentation;
  onOpenTask?: (taskId: string) => void;
  onReviewTask?: (taskId: string) => void;
  onOpenTasksView?: () => void;
  onOpenAgentsView?: () => void;
  onOpenTeamView?: () => void;
  onOpenChat?: () => void;
}

export default function CommandCenterEditorialView(props: Props) {
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  return <ScopedCommandCenter key={revision} {...props}/>;
}
function ScopedCommandCenter({
  presentation: Presentation = CommandCenterEditorial,
  onOpenTask,
  onReviewTask,
  onOpenTasksView,
  onOpenAgentsView,
  onOpenTeamView,
  onOpenChat,
}: Props) {
  const [session]=useState(captureSession);
  const pending=useRef<AbortController|null>(null);
  const [overview, setOverview] = useState<CompanyOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const load = useCallback(async (background = false) => {
    pending.current?.abort();
    const controller=new AbortController();pending.current=controller;
    const current=()=>!controller.signal.aborted&&session.isCurrent()&&pending.current===controller;
    if (background) setRefreshing(true);
    else setLoading(true);
    try {
      const value=await getCompanyOverview(controller.signal);
      if(!current())return;
      if(!isSyntheticWorkspace()&&(!session.session?.tenantId||value.tenant.id!==session.session.tenantId))throw Error("Empresa de respuesta no verificada");
      setOverview(value);
      setUpdatedAt(new Date().toISOString());
      setError(null);
    } catch (err) {
      if(!current())return;
      setOverview(null);setUpdatedAt(null);
      setError(err instanceof Error ? err.message : "No se pudo cargar la empresa");
    } finally {
      if(current()){setLoading(false);setRefreshing(false);}
    }
  }, [session]);

  useEffect(() => {
    void load();
    const poll = window.setInterval(() => void load(true), 30000);
    return () => {window.clearInterval(poll);pending.current?.abort();};
  }, [load]);

  if(!session.isCurrent())return null;
  return (
    <Presentation
      overview={overview}
      loading={loading}
      refreshing={refreshing}
      error={error}
      updatedAt={updatedAt}
      demoSession={isSyntheticWorkspace()}
      onRefresh={() => void load(true)}
      onReload={() => load(true)}
      {...(onOpenTask ? { onOpenTask } : {})}
      {...(onReviewTask ? { onReviewTask } : {})}
      {...(onOpenTasksView ? { onOpenTasksView } : {})}
      {...(onOpenAgentsView ? { onOpenAgentsView } : {})}
      {...(onOpenTeamView ? { onOpenTeamView } : {})}
      {...(onOpenChat ? { onOpenChat } : {})}
    />
  );
}
