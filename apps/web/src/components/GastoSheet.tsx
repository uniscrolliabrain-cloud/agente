// GASTO_A_LA_VISTA_V1 - lo gastado hoy, esta semana y este mes, por agente y por modelo. Sale encima de Ajustes › Modelos.
import { useEffect, useRef, useState } from "react";
import { local, txt, txtDato, txtN } from "../i18n";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { type Gasto, type LineaGasto, type Periodo, readGasto } from "../api/motores";
import { useSheet } from "../workspaces/agenda-v1/useSheet";

const PERIODOS: { id: Periodo; name: string }[] = [{ id: "hoy", name: txt("Hoy") }, { id: "semana", name: txt("Semana") }, { id: "mes", name: txt("Mes") }];
const money = (n: number) => n > 0 && n < 0.01 ? txt("menos de 0,01 $") : `${n.toLocaleString(local(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
const cost = (l: LineaGasto) => l.usd === null ? txt("Sin precio") : l.usd === 0 ? txt("Gratis") : money(l.usd);
const times = (n: number) => txtN(n, "{n} vez", "{n} veces");

export default function GastoSheet({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null), [data, setData] = useState<Gasto | null>(null), [error, setError] = useState(""), [when, setWhen] = useState<Periodo>("hoy"), [by, setBy] = useState<"agentes" | "modelos">("agentes");
  useSheet(panel, onClose);
  const load = () => { setError(""); readGasto().then(setData, (e: unknown) => setError(e instanceof Error ? e.message : txt("No se pudo cargar."))); };
  useEffect(load, []);
  const now = data?.periodos[when], app = now?.cobrado.app ?? null, code = now?.cobrado.code ?? null, total = app === null && code === null ? null : (app ?? 0) + (code ?? 0);
  // Agntia Code tiene su propia llave: se sabe cuánto gasta, no con qué modelo.
  const lines: LineaGasto[] = !now ? [] : by === "agentes" && code ? [...now.agentes, { nombre: "Agntia Code", usd: code, veces: 0, palabras: 0 }].sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0)) : now[by];
  const top = Math.max(...lines.map((l) => l.usd ?? 0), 0);
  const line = (l: LineaGasto) => <>
    <span className="ga-line"><b>{l.nombre}</b><span>{cost(l)}</span></span>
    <span className="ga-bar" aria-hidden="true"><i style={{ width: `${top ? Math.max(l.usd ? 2 : 0, (l.usd ?? 0) / top * 100) : 0}%` }} /></span>
    {l.veces > 0 && <small>{times(l.veces)}</small>}
  </>;
  return createPortal(<>
    <button type="button" className="settings-backdrop aj-backdrop ga-over" aria-label={txt("Cerrar el gasto")} tabIndex={-1} onClick={onClose} />
    <div className="settings-menu aj ga-over" role="dialog" aria-modal="true" aria-labelledby="ga-title" tabIndex={-1} ref={panel}>
      <header className="aj-head"><h2 id="ga-title">{txt("Gasto")}</h2><button type="button" className="aj-icon" aria-label={txt("Cerrar")} onClick={onClose}><X size={20} aria-hidden="true" /></button></header>
      <div className="aj-body mo">
        <div className="mo-chips" role="radiogroup" aria-label={txt("Periodo")}>{PERIODOS.map((p) => <button key={p.id} type="button" role="radio" aria-checked={when === p.id} onClick={() => setWhen(p.id)}>{txtDato(p.name)}</button>)}</div>
        {error && <><p className="aj-message" role="alert">{error}</p><button type="button" className="aj-secondary" onClick={load}>{txt("Reintentar")}</button></>}
        {!data && !error && <p className="aj-text">{txt("Cargando…")}</p>}
        {data && now && <>
          <div className="ga-total"><strong>{total === null ? "—" : money(total)}</strong><span>{total === null ? txt("OpenRouter no contesta ahora") : txt("cobrado por OpenRouter")}{data.saldo !== null && txt(" · te quedan {importe}", { importe: money(Math.max(0, data.saldo)) })}</span></div>
          <div className="mo-chips" role="radiogroup" aria-label={txt("Repartido por")}><button type="button" role="radio" aria-checked={by === "agentes"} onClick={() => setBy("agentes")}>{txt("Por agente")}</button><button type="button" role="radio" aria-checked={by === "modelos"} onClick={() => setBy("modelos")}>{txt("Por modelo")}</button></div>
          {lines.length === 0 ? <p className="aj-text">{txt("Nada todavía.")}</p> : <ul className="ga-list">{lines.map((l) => <li key={l.nombre}>{l.dentro?.length ? <details><summary>{line(l)}</summary><ul>{l.dentro.map((d) => <li key={d.nombre}><span>{d.nombre}</span><span>{cost(d)}</span></li>)}</ul></details> : line(l)}</li>)}</ul>}
          <p className="aj-text ga-note">{txt("El total es exacto. El reparto es aproximado: sale de lo que usa cada respuesta y el precio de hoy. Las voces en directo y lo que hace Agntia Code con cada modelo solo cuentan en el total.")}</p>
        </>}
      </div>
    </div>
  </>, document.body);
}
