// ROLE_SELECTOR_V1 - dropdown de rol activo del chat.

import { useEffect, useState, useSyncExternalStore } from "react";
import { txt } from "../i18n";
import { apiFetch, captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";

interface AgentRole {
  id: string;
  name: string;
  active: boolean;
}

interface Props {
  value?: string;
  onChange?: (id: string | undefined) => void;
}

export default function RoleSelector({ value, onChange }: Props) {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  const [loadedRevision, setLoadedRevision] = useState<number | null>(null);
  const [roles, setRoles] = useState<AgentRole[]>([]);

  useEffect(() => {
    const session = captureSession();
    const controller = new AbortController();
    let cancelled = false;
    setLoadedRevision(null);
    setRoles([]);
    void (async () => {
      try {
        const list = await apiFetch<AgentRole[]>("/api/agent/roles", {signal:controller.signal});
        if (!cancelled && session.isCurrent()) { setRoles(list.filter((r) => r.active)); setLoadedRevision(revision); }
      } catch {
        /* silencio */
      }
    })();
    return () => { cancelled = true; controller.abort(); };
  }, [revision]);

  if (loadedRevision !== revision || roles.length === 0) return null;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
      <span style={{ fontSize: 11, color: "var(--v2-text-3)" }}>{txt("Rol:")}</span>
      <select
        className="v2-pill"
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value || undefined)}
        style={{ padding: "4px 10px", fontSize: 12 }}
      >
        <option value="">{txt("Sin rol")}</option>
        {roles.map((r) => (
          <option key={r.id} value={r.id}>{r.name} ({r.id})</option>
        ))}
      </select>
    </div>
  );
}