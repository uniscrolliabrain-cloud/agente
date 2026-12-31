// NOTIFICATIONS_DROPDOWN_V1 - campana en el topbar con lista.

import { useEffect, useId, useRef, useState } from "react";
import { local, txt, txtDato } from "../i18n";
import { Bell, Check, CheckCheck } from "lucide-react";
import { isSyntheticWorkspace } from "../api/client";
import { useNotifications } from "../hooks/useNotifications";


const TYPE_ICON: Record<string, string> = {
  "task-done": "✓",
  review: "!",
  input: "?",
  escalate: "↑",
  "watch-error": "⚠",
  info: "i",
};

/** Nunca se enseña el nombre interno: lo desconocido es un aviso. */
const TYPE_LABEL: Record<string, string> = {
  "task-done": txt("Terminados"), review: txt("Por revisar"), input: txt("Te preguntan"), escalate: txt("Urgentes"), "watch-error": txt("Problemas"),
};

export default function NotificationsDropdown() {
  const { items, unread, markRead, markAllRead } = useNotifications(true);
  const [open, setOpen] = useState(() => new URLSearchParams(location.search).get("avisos") === "1");
  const [filter, setFilter] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();


  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const visible = filter ? items.filter((n) => n.type === filter) : items;
  const types = Array.from(new Set(items.map((n) => n.type ?? "info")));

  return (
    <div className="v2-notifications" ref={ref} onKeyDown={(event) => {
      if (event.key !== "Escape" || !open) return;
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    }}>
      <button
        ref={trigger}
        type="button"
        className="v2-pill v2-notifications-trigger"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={txt("Notificaciones")}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title={txt("Notificaciones")}
      >
        <Bell size={14} />
        {unread > 0 && (
          <span
            style={{
              position: "absolute",
              top: -4,
              right: -4,
              background: "var(--v2-purple)",
              color: "#fff",
              fontSize: 9,
              borderRadius: 999,
              padding: "1px 5px",
              minWidth: 14,
              textAlign: "center",
            }}
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <section id={panelId} className="v3-cc-panel v2-notifications-panel" aria-label={txt("Notificaciones")}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 13 }}>{txt("Notificaciones")}</strong>
            {unread > 0 && (
              <button className="v2-pill" onClick={markAllRead} title={txt("Marcar todas como leídas")}>
                <CheckCheck size={12} /> {" "}{txt("Todas")}</button>
            )}
          </div>

          {types.length > 1 && (
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              <button className={`v2-pill ${filter === null ? "active" : ""}`} onClick={() => setFilter(null)}>{txt("Todas")}</button>
              {types.map((t) => (
                <button key={t} className={`v2-pill ${filter === t ? "active" : ""}`} onClick={() => setFilter(t)}>
                  {TYPE_LABEL[t] ? txtDato(TYPE_LABEL[t]!) : txt("Avisos")}
                </button>
              ))}
            </div>
          )}

          {visible.length === 0 && <div className="v3-cc-empty" style={{ fontSize: 11 }}>{txt("Sin notificaciones.")}</div>}

          {visible.slice(0, 20).map((n) => (
            <button
              type="button"
              key={n.id}
              className="v3-task-row"
              style={{ cursor: "pointer", opacity: n.read ? 0.6 : 1, padding: "6px 0", width: "100%", font: "inherit", color: "inherit", textAlign: "left" }}
              onClick={() => void markRead(n.id)}
            >
              <span
                className="v2-tag"
                style={{ background: n.read ? "var(--v2-bg-soft)" : "var(--v2-purple-soft, #f0ebff)" }}
              >
                {TYPE_ICON[n.type ?? "info"] ?? "i"}
              </span>
              <div className="v3-task-body">
                <div className="v3-task-title">{n.title}</div>
                <div className="v3-task-sub">{n.body}</div>
                <div className="v3-task-sub" style={{ fontSize: 10 }}>
                  {new Date(n.createdAt).toLocaleString(local())}
                </div>
              </div>
              {!n.read && <Check size={12} style={{ color: "var(--v2-purple)" }} />}
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
// NOTIF_SSE_BACKOFF_V1 - SSE con reconexion exponencial si cae.
export function subscribeNotificationsSSE(
  onMessage: (notif: unknown) => void,
  onError: (err: Error) => void,
): () => void {
  if (isSyntheticWorkspace()) return () => {};
  let backoff = 1000;
  let cancelled = false;
  let source: EventSource | null = null;

  const connect = () => {
    if (cancelled) return;
    try {
      source = new EventSource("/api/notifications/stream");
      source.onmessage = (e) => {
        try { onMessage(JSON.parse(e.data)); } catch { /* ignorar */ }
        backoff = 1000;
      };
      source.onerror = () => {
        source?.close();
        if (cancelled) return;
        onError(new Error("SSE disconnected"));
        backoff = Math.min(backoff * 2, 30000);
        setTimeout(connect, backoff);
      };
    } catch (err) {
      onError(err instanceof Error ? err : new Error("SSE failed"));
      backoff = Math.min(backoff * 2, 30000);
      setTimeout(connect, backoff);
    }
  };

  connect();
  return () => {
    cancelled = true;
    source?.close();
  };
}
