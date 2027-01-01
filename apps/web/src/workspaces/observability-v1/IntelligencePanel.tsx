// ESTADO_INTELIGENCIA_V1 - cada pieza de la inteligencia, con su color y su motivo en palabras.
import { txt } from "../../i18n";
import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import { readIntelligence, type IntelligencePiece } from "../../api/observer";

const COLOR = { verde: txt("Funciona"), ambar: txt("A medias"), rojo: txt("Falla") } as const;

export default function IntelligencePanel() {
  const [shown, setShown] = useState<{ pieces: IntelligencePiece[]; at: string } | null>(null);
  const [error, setError] = useState(""), [busy, setBusy] = useState(true), [again, setAgain] = useState(0);
  useEffect(() => {
    const controller = new AbortController(), live = () => !controller.signal.aborted;
    setBusy(true); setError("");
    readIntelligence(controller.signal).then((r) => { if (live()) setShown({ pieces: r.piezas, at: r.at }); }, (e: unknown) => {
      if (live()) { setShown(null); setError(e instanceof ApiError && e.status === 403 ? txt("Solo lo ve quien dirige la empresa.") : txt("No se ha podido leer el estado.")); }
    }).finally(() => { if (live()) setBusy(false); });
    return () => controller.abort();
  }, [again]);
  const broken = shown?.pieces.filter((p) => p.color === "rojo").length ?? 0;
  return (
    <section className="ob-panel">
      <header><h2>{txt("Estado de la inteligencia")}</h2><small>{shown ? broken ? `${broken} ${broken === 1 ? "pieza falla" : "piezas fallan"}` : txt("Nada falla") : ""}</small></header>
      <div className="ob-panel-body">
        <button type="button" className="ob-btn" disabled={busy} onClick={() => setAgain((n) => n + 1)}>{busy ? txt("Mirando…") : txt("Mirar otra vez")}</button>
        {error && <p className="ob-alert" role="alert">{error}</p>}
        {shown && <ul className="ob-state-list">
          {shown.pieces.map((p) => <li key={p.id} data-color={p.color}>
            <span className="ob-state-dot">{COLOR[p.color]}</span>
            <div><b>{p.nombre}</b><p>{p.motivo}</p><small>{p.interruptor}</small></div>
          </li>)}
        </ul>}
      </div>
    </section>
  );
}
