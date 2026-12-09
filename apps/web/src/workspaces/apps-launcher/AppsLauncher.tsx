// Launcher empresarial V3 · simulación de UX aislada en UI Lab.
//
// Android como referencia de interacción (reposo, escritorio, cajón, recientes,
// apertura de apps) traducido al lenguaje de AgntiaPro. Sin backend, sin
// autenticación real, sin APIs ni servicios externos: todo el contenido es
// sintético y está identificado como demostración.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { APP_BY_ID, type LauncherApp } from "./launcher-catalog";
import { useClock, useInputModality, useLauncher, usePrefersReducedMotion } from "./launcher-state";
import { RestScreen } from "./RestScreen";
import { LauncherHome } from "./LauncherHome";
import { AppDrawer } from "./AppDrawer";
import { RecentApps } from "./RecentApps";
import { AppTransition } from "./AppTransition";
import { LauncherFolder } from "./LauncherFolder";
import { EMPTY_WORKSPACE_STATE, type WorkspaceActivity } from "./workspaces/WorkspaceDemo";
import { WORKSPACES_BY_ID, type DemoRecord } from "./workspaces/scenarios";
import "./launcher.css";
import { isSyntheticWorkspace, getSessionRevision, subscribeToSessionChanges } from "../../api/client";
import { LiveAppsLauncher } from "./LiveAppsLauncher";

export default function AppsLauncher() {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  return isSyntheticWorkspace() ? <DemoAppsLauncher key={revision} /> : <LiveAppsLauncher key={revision} />;
}

function DemoAppsLauncher() {
  const api = useLauncher();
  const modality = useInputModality();
  const reduced = usePrefersReducedMotion();
  const now = useClock();
  const [, setHovered] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const [workspaceState, setWorkspaceState] = useState(EMPTY_WORKSPACE_STATE);
  const [linkedRecord, setLinkedRecord] = useState<{ appId: string; recordId: string } | null>(null);
  const closeTimer = useRef<number | null>(null);
  const restTouchStart = useRef<number | null>(null);

  // Ratón: el clic abre. Táctil: el primer toque selecciona y revela el nombre;
  // el segundo, sobre el mismo icono, abre. Teclado: Enter/Espacio abren.
  const activate = useCallback(
    (app: LauncherApp, element: HTMLButtonElement) => {
      const rect = element.getBoundingClientRect();
      if (modality === "touch" && api.selectedId !== app.id) {
        api.select(app.id);
        return;
      }
      setLinkedRecord(null);
      api.openApp(app.id, rect);
    },
    [api, modality],
  );

  const requestClose = useCallback(() => {
    if (reduced) {
      api.closeApp();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setClosing(false);
      api.closeApp();
    }, 240);
  }, [api, reduced]);

  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (api.folderId) api.closeFolder();
        else if (api.screen === "drawer" || api.screen === "recents") api.goHome();
        else if (api.selectedId) api.clearSelection();
      }
      if (event.key === "Enter" && api.screen === "rest") api.unlock();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [api, requestClose]);

  const activeApp = api.activeAppId ? APP_BY_ID.get(api.activeAppId) ?? null : null;

  function openRelated(appId: string, subject: string) {
    const record = WORKSPACES_BY_ID.get(appId)?.records.find(item => item.subject === subject);
    setLinkedRecord(record ? { appId, recordId: record.id } : null);
    api.openApp(appId, null);
  }

  function updateWorkspace(
    record: DemoRecord,
    change: { stage: number } | { note: string },
    workspaceId = activeApp?.id,
    expectedStage?: number,
  ) {
    const workspace = workspaceId && WORKSPACES_BY_ID.get(workspaceId);
    if (!workspace || !workspace.records.some(item => item.id === record.id)) return;
    if ("stage" in change && (!Number.isInteger(change.stage) || change.stage < 0 || change.stage >= workspace.stages.length)) return;
    setWorkspaceState(previous => {
      if (expectedStage !== undefined && (previous.stages[record.id] ?? record.stage) !== expectedStage) return previous;
      const event: WorkspaceActivity = {
        id: (previous.activity[0]?.id ?? 0) + 1,
        app: workspace.name,
        record: record.title,
        subject: record.subject,
        detail: "stage" in change ? workspace.stages[change.stage] : "Nota guardada",
      };
      return {
        stages: "stage" in change ? { ...previous.stages, [record.id]: change.stage } : previous.stages,
        notes: "note" in change
          ? { ...previous.notes, [record.id]: [...(previous.notes[record.id] ?? []), change.note] }
          : previous.notes,
        activity: [event, ...previous.activity].slice(0, 100),
      };
    });
  }

  return (
    <div className={`alp-root alp-mod-${modality}${reduced ? " alp-reduced" : ""}`} data-screen={api.screen}>
      {api.screen === "rest" ? (
        <div
          className="alp-rest-layer"
          onClick={() => api.unlock()}
          onTouchStart={(event) => {
            restTouchStart.current = event.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(event) => {
            const start = restTouchStart.current;
            const end = event.changedTouches[0]?.clientY ?? null;
            if (start !== null && end !== null && start - end > 40) api.unlock();
            restTouchStart.current = null;
          }}
        >
          <RestScreen
            now={now}
            onUnlock={api.unlock}
            onOpenNotification={(appId) => api.openApp(appId, null)}
            onOpenLaia={() => api.openApp("08-chatgpt", null)}
          />
        </div>
      ) : null}

      {api.screen === "home" ? (
        <div
          className="alp-screen"
          onClick={(event) => {
            // Tocar espacio vacío cancela la selección; los controles del
            // escritorio gestionan su propia interacción.
            const target = event.target as HTMLElement;
            if (target.closest(".alp-app, .alp-folder, .alp-widget, .alp-dock, .alp-recent-chip, .alp-tool, .alp-recents-row")) return;
            if (api.selectedId) api.clearSelection();
          }}
        >
          <LauncherHome
            now={now}
            favorites={api.favorites}
            recents={api.recents}
            dock={api.dock}
            selectedId={api.selectedId}
            onActivate={activate}
            onOpenApp={(id, element) => api.openApp(id, element?.getBoundingClientRect() ?? null)}
            onHover={setHovered}
            onOpenFolder={api.openFolder}
            onOpenDrawer={api.openDrawer}
            onOpenRecents={api.openRecents}
            onOpenLaia={() => api.openApp("08-chatgpt", null)}
            onLock={api.lock}
            onMoveFavorite={api.moveFavorite}
            onRemoveFavorite={api.toggleFavorite}
          />
        </div>
      ) : null}

      {api.screen === "drawer" ? (
        <div className="alp-screen alp-screen--drawer">
          <AppDrawer
            query={api.query}
            onQuery={api.setQuery}
            selectedId={api.selectedId}
            onActivate={activate}
            onOpenResult={id => { setLinkedRecord(null); api.openApp(id, null); }}
            onClose={api.goHome}
            onHover={setHovered}
            recents={api.recents}
            favorites={api.favorites}
            onToggleFavorite={api.toggleFavorite}
          />
        </div>
      ) : null}

      {api.screen === "recents" ? (
        <div className="alp-screen">
          <RecentApps
            recents={api.recents}
            onOpen={(app) => api.openApp(app.id, null)}
            onClear={api.clearRecents}
            onHome={api.goHome}
          />
        </div>
      ) : null}

      {api.screen === "app" && activeApp ? (
        <AppTransition
          app={activeApp}
          origin={api.origin}
          closing={closing}
          isFavorite={api.isFavorite(activeApp.id)}
          onClose={requestClose}
          onHome={api.goHome}
          onRecents={api.openRecents}
          onToggleFavorite={() => api.toggleFavorite(activeApp.id)}
          workspaceState={workspaceState}
          initialRecordId={linkedRecord?.appId === activeApp.id ? linkedRecord.recordId : undefined}
          onAdvance={(record, stage) => updateWorkspace(record, { stage })}
          onSaveNote={(record, note) => updateWorkspace(record, { note })}
          onOpenWorkspace={openRelated}
          onConfirmAdvance={(id, record, expectedStage) => updateWorkspace(record, { stage: expectedStage + 1 }, id, expectedStage)}
        />
      ) : null}

      {api.folderId ? (
        <LauncherFolder
          folderId={api.folderId}
          selectedId={api.selectedId}
          onActivate={activate}
          onClose={api.closeFolder}
          onHover={setHovered}
        />
      ) : null}
    </div>
  );
}
