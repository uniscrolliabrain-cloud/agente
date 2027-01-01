// INTERRUPTOR_ANTESALA_V1 - enciende o apaga la antesala: con ella apagada, los cambios van directos a la app.
import { useEffect, useState } from "react";
import { txt } from "../i18n";
import { DoorOpen } from "lucide-react";
import { apiFetch } from "../api/client";

type State = { hay: boolean; encendida: boolean };
export default function AntesalaSwitch() {
  const [state, setState] = useState<State | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState("");
  useEffect(() => { const stop = new AbortController(); void apiFetch<State>("/api/antesala", { signal: stop.signal }).then(setState).catch(() => undefined); return () => stop.abort(); }, []);
  if (!state?.hay) return null;
  const change = async () => {
    setBusy(true); setError("");
    try { setState(await apiFetch<State>("/api/antesala", { method: "PUT", body: { encendida: !state.encendida } })); }
    catch (e) { setError(e instanceof Error ? e.message : txt("No se ha podido cambiar.")); }
    finally { setBusy(false); }
  };
  return (
    <>
      <button type="button" className="aj-row" role="switch" aria-checked={state.encendida} disabled={busy} onClick={() => void change()}>
        <DoorOpen size={20} aria-hidden="true" /><span>{txt("Antesala")}</span><small>{state.encendida ? txt("Encendida") : txt("Apagada")}</small>
        <i className="aj-switch" data-on={state.encendida} aria-hidden="true" />
      </button>
      {error && <p className="aj-text" role="alert">{error}</p>}
    </>
  );
}
