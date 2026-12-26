import { useEffect, useState } from "react";
import { apiFetch, captureSession } from "../../api/client";

interface Actor {
  publicationId: string;
  displayName: string;
  role: string;
  enabled: boolean;
}

interface Roster {
  tenantId: string;
  ownerId: string;
  actors: Actor[];
}

const endpoint = "/api/actor-activation";

export default function StarterTeam({ tenantId }: { tenantId: string }) {
  const [roster, setRoster] = useState<Roster | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [version, reload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const session = captureSession();
    setRoster(null);
    if (session.session?.tenantId !== tenantId) return;
    apiFetch<Roster>(endpoint, { signal: controller.signal }).then(result => {
      if (session.isCurrent() && !controller.signal.aborted && result.tenantId === tenantId) setRoster(result);
    }).catch(() => {
      if (session.isCurrent() && !controller.signal.aborted) setError("No se pudo consultar el equipo de esta empresa.");
    });
    return () => controller.abort();
  }, [tenantId, version]);

  async function activate(actor: Actor) {
    const session = captureSession();
    if (!roster || roster.tenantId !== tenantId || session.session?.tenantId !== tenantId || busy) return;
    setBusy(actor.publicationId);
    setError("");
    setNotice("");
    const approvalId = `actor-activation:${crypto.randomUUID()}`;
    const payload = { publicationId: actor.publicationId, approvalId, enabled: true, owners: [roster.ownerId], sopIds: [] };
    try {
      const request = await apiFetch<{ payload: { digest: string } }>(`${endpoint}/requests`, {
        method: "POST", body: { ...payload, reason: `Activar a ${actor.displayName} para mi cuenta` },
      });
      session.assertCurrent();
      await apiFetch(`${endpoint}/decisions`, {
        method: "POST", body: { owner: roster.ownerId, approvalId, digest: request.payload.digest, decision: "approve" },
      });
      session.assertCurrent();
      await apiFetch(`${endpoint}/apply`, { method: "POST", body: payload });
      window.dispatchEvent(new Event("agntia:actor-activation-changed"));
      setNotice(`${actor.displayName} ya está disponible para tu cuenta.`);
      reload(current => current + 1);
    } catch (reason) {
      if (session.isCurrent()) setError(reason instanceof Error ? reason.message : "No se pudo activar el profesional.");
    } finally {
      setBusy(null);
    }
  }

  if (!roster?.actors.length && !error && !notice) return null;
  return (
    <section className="co-insp-card" aria-label="Profesionales digitales">
      <h2>Profesionales digitales</h2>
      {roster?.actors.some(actor => !actor.enabled) && <p>Al activar a un profesional, lo añades a tu cuenta para conversar con él.</p>}
      {roster?.actors.map(actor => (
        <p key={actor.publicationId}>
          <strong>{actor.displayName}</strong> · {actor.role}{" "}
          {actor.enabled ? <span className="co-tag">Activo</span> : (
            <button type="button" className="co-mini" disabled={busy !== null} onClick={() => void activate(actor)}>
              {busy === actor.publicationId ? "Activando…" : `Activar a ${actor.displayName}`}
            </button>
          )}
        </p>
      ))}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
