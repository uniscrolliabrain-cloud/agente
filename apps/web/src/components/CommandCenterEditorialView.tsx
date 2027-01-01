// COMMAND_CENTER_EDITORIAL_VIEW_V1 - misma carga y contratos que
// CommandCenterView, con la composición editorial aprobada en UI Lab.
// Se puede revertir con VITE_COMMAND_CENTER_V2=false.
import { txt } from "../i18n";
import { useEffect, useState, useRef, useSyncExternalStore, type ComponentType } from "react";
import { captureSession, getSessionRevision, subscribeToSessionChanges, isSyntheticWorkspace } from "../api/client";
import { getCompanyOverview, type CompanyOverview } from "../api/company";
import { startVisiblePolling } from "../hooks/visiblePolling";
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
  const poll = useRef<ReturnType<typeof startVisiblePolling> | null>(null);
  const [overview, setOverview] = useState<CompanyOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    const loop = startVisiblePolling(async signal => {
      const current = () => !signal.aborted && session.isCurrent();
      if (!current()) return;
      setRefreshing(true);
      try {
        const value = await getCompanyOverview(signal);
        if (!current()) return;
        if (!isSyntheticWorkspace() && (!session.session?.tenantId || value.tenant.id !== session.session.tenantId)) {
          throw Error(txt("Empresa de respuesta no verificada"));
        }
        setOverview(value);
        setUpdatedAt(new Date().toISOString());
        setError(null);
      } catch (error) {
        if (current()) {
          setOverview(null);
          setUpdatedAt(null);
          setError(error instanceof Error ? error.message : txt("No se pudo cargar la empresa"));
        }
        throw error;
      } finally {
        if (current()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }, 30_000);
    poll.current = loop;
    return () => {
      poll.current = null;
      loop.stop();
    };
  }, [session]);

  if(!session.isCurrent())return null;
  return (
    <Presentation
      overview={overview}
      loading={loading}
      refreshing={refreshing}
      error={error}
      updatedAt={updatedAt}
      demoSession={isSyntheticWorkspace()}
      onRefresh={() => void poll.current?.refresh()}
      onReload={() => poll.current?.refresh() ?? Promise.resolve()}
      {...(onOpenTask ? { onOpenTask } : {})}
      {...(onReviewTask ? { onReviewTask } : {})}
      {...(onOpenTasksView ? { onOpenTasksView } : {})}
      {...(onOpenAgentsView ? { onOpenAgentsView } : {})}
      {...(onOpenTeamView ? { onOpenTeamView } : {})}
      {...(onOpenChat ? { onOpenChat } : {})}
    />
  );
}
