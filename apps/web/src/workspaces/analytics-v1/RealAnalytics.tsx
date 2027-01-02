// ANALITICA_V2 - los números de la empresa que se pueden contar de verdad; cada uno lleva a su pantalla.
import { useEffect, useState, useSyncExternalStore } from "react";
import { txt, local } from "../../i18n";
import { captureSession, getSessionRevision, isRealSession, subscribeToSessionChanges } from "../../api/client";
import { listLeads } from "../../api/leads";
import { fetchAnalyticsOverview, type AnalyticsRange } from "../../api/analytics";
import { useAppBridge } from "../../lib/app-bridge";
import type { AppView } from "../../components/SidebarV2";
import { operationalMetrics } from "../../product/metrics/operational";
import { Cabecera, Pantalla } from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";

const RANGES: readonly [AnalyticsRange, string][] = [["7d", txt("7 días")], ["30d", txt("30 días")], ["90d", txt("90 días")]];
const CARDS: Record<string, [string, AppView]> = { "tasks-updated-completed": [txt("Trabajos terminados"), "tasks"], "tasks-open": [txt("Trabajos abiertos"), "tasks"], "projects-active": [txt("Proyectos activos"), "projects"], "actions-review-or-scheduled": [txt("Cosas por decidir"), "today"] };
export default function RealAnalytics() {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  return <ScopedAnalytics key={revision} />;
}
function ScopedAnalytics() {
  const [session] = useState(captureSession), [range, setRange] = useState<AnalyticsRange>("30d"), [again, setAgain] = useState(0), bridge = useAppBridge();
  const [data, setData] = useState<{ rows: ReturnType<typeof operationalMetrics>; at: string; range: AnalyticsRange } | null>(null), [error, setError] = useState(""), [leads, setLeads] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController(), tenant = session.session?.tenantId; setError("");
    if (!tenant || !isRealSession(session.session)) { setError(txt("No he podido confirmar tu empresa.")); return; }
    void fetchAnalyticsOverview(range, controller.signal).then((r) => { if (!controller.signal.aborted && session.isCurrent()) setData({ rows: operationalMetrics(r, tenant, range), at: r.generatedAt, range }); })
      .catch(() => { if (!controller.signal.aborted && session.isCurrent()) { setData(null); setError(txt("Ahora mismo no puedo leer los números.")); } });
    // Las mismas que enseña Proyectos, para que los dos sitios digan lo mismo.
    listLeads(controller.signal).then((l) => { if (session.isCurrent()) setLeads(l.length); }, () => {});
    return () => controller.abort();
  }, [range, again, session]);
  if (!session.isCurrent()) return null;
  const rows = data?.range === range ? data.rows : null, days = RANGES.find(([r]) => r === range)![1];
  const number = (v: number | null) => v === null ? <span aria-label={txt("Sin dato")}>–</span> : v.toLocaleString(local());
  return (
    <Pantalla className="es-root cu-wide">
      <Cabecera title={txt("Analítica")} star onBack={() => bridge?.go("apps")} action={null} />
      <Abajo><nav className="es-tabs" aria-label={txt("Periodo")}>{RANGES.map(([r, name]) => <button key={r} type="button" aria-current={range === r ? "page" : undefined} onClick={() => setRange(r)}>{name}</button>)}</nav></Abajo>
      <div className="es-body">
        {error ? <div className="pz-empty"><p role="alert">{error}</p><button type="button" className="pz-second" onClick={() => setAgain((n) => n + 1)}>{txt("Probar otra vez")}</button></div>
          : !rows ? <p className="pz-quiet" role="status">{txt("Contando…")}</p> : <>
            <div className="cu-cards">{rows.map((m, i) => { const card = CARDS[m.id]; if (!card) return null; const [name, view] = card; return (
              <button key={m.id} type="button" className="cu-card" data-main={i === 0 || undefined} disabled={!bridge} onClick={() => bridge?.go(view)}><strong>{number(m.measure.value)}</strong><small>{name}{i === 0 ? " " + txt("en {dias}", { dias: days }) : ""}</small></button>); })}
              <button type="button" className="cu-card" disabled={!bridge} onClick={() => bridge?.go("projects")}><strong>{number(leads)}</strong><small>{txt("Oportunidades guardadas")}</small></button></div>
            <p className="cu-foot">{txt("Contado el")}{" "}{new Date(data!.at).toLocaleString(local(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}{txt(". Los trabajos terminados cuentan por la fecha de su último cambio.")}{rows.some((m) => m.scope === txt("Hay más registros de los consultados")) ? " " + txt("Tienes tantos registros que el número real puede ser mayor.") : ""}</p>
          </>}
        <h2 className="cu-title">{txt("Tu dinero")}</h2>
        <div className="pz-wrap">{([["facturas", txt("Facturas")], ["gastos", txt("Gastos")], ["tesoreria", txt("Tesorería")]] as const).map(([v, name]) => <button key={v} type="button" className="pz-second" disabled={!bridge} onClick={() => bridge?.go(v)}>{name}</button>)}</div>
      </div>
    </Pantalla>
  );
}
