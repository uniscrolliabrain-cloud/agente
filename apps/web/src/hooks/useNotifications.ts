import { txt } from "../i18n";
import { useCallback } from "react";
import { apiFetch } from "../api/client";
import { fetchNotifications } from "../api/notifications";
import { createSharedPolling } from "./sharedPolling";

export interface AgentNotification {
  id: string;
  type?: string;
  taskId?: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

const notifications = createSharedPolling<AgentNotification[]>(
  [], async signal => (await fetchNotifications<AgentNotification>(signal)).notifications,
  txt("Error cargando notificaciones"),
);

export function useNotifications(enabled: boolean) {
  const { data: items, error } = notifications.useState(enabled);

  const markRead = useCallback(async (id: string) => {
    notifications.update(current => current.map(n => n.id === id ? { ...n, read: true } : n));
    await apiFetch(`/api/agent/notifications/${encodeURIComponent(id)}/read`, { method: "POST", body: {} })
      .catch(() => notifications.refresh());
  }, []);

  const markAllRead = useCallback(async () => {
    const ids = items.filter(n => !n.read).map(n => n.id);
    notifications.update(current => current.map(n => ({ ...n, read: true })));
    const writes = await Promise.allSettled(ids.map(id =>
      apiFetch(`/api/agent/notifications/${encodeURIComponent(id)}/read`, { method: "POST", body: {} }),
    ));
    if (writes.some(result => result.status === "rejected")) await notifications.refresh();
  }, [items]);

  return { items, unread: items.filter(n => !n.read).length, error, refresh: notifications.refresh, markRead, markAllRead };
}
