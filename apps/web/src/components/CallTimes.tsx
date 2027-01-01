// TIEMPOS_LLAMADA_V1 - dónde se van los segundos de cada respuesta. Se enciende en Ajustes > Voces y caras.
import { useState } from "react";
import { txt } from "../i18n";
import { middle, reportText, seconds, stages, type CallReport } from "../lib/call-timing";

export function CopyTimes({ text, className }: { text: string; className?: string }) {
  const [state, setState] = useState(txt("Copiar los tiempos"));
  return <button type="button" className={className} onClick={() => {
    void Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => setState(txt("Copiado")), () => setState(txt("No se pudo copiar")));
  }}>{state}</button>;
}

export default function CallTimes({ report }: { report: CallReport }) {
  const turn = report.turns.at(-1), usual = middle(report);
  if (!turn) return <p className="live-call-times">{txt("Los tiempos saldrán con la primera respuesta.")}</p>;
  return (
    <details className="live-call-times">
      <summary>{turn.audible === undefined ? txt("Midiendo…") : txt("Última respuesta: {tiempo}", { tiempo: seconds(turn.audible!) })}{usual !== null && ` · Normal: ${seconds(usual)}`}</summary>
      <dl>
        {stages(turn).map((stage) => <div key={stage.name}><dt>{stage.name}{stage.detail && <small>{stage.detail}</small>}</dt><dd>{seconds(stage.ms)}</dd></div>)}
      </dl>
      <CopyTimes key={report.turns.length} text={reportText(report)} />
    </details>
  );
}
