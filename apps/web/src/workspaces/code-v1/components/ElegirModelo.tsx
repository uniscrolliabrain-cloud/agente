// La lista para elegir el modelo de Agntia Code: buscador, filtros, precio y si ve fotos.
import { txt } from "../../../i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { ETHICAL_HACKER, type CodeModel, type CodeSelection } from "./CodeComposer";
import { buscaModelos, esCaro, FILTROS, precioModelo, type FiltroModelo } from "../adapters/modelos";

const TOPE = 60;
export function ElegirModelo({ models, selection, onChoose, connected, disabled, inChat }: {
  models: readonly CodeModel[]; selection: CodeSelection; onChoose: (value: CodeSelection) => void; connected: boolean; disabled: boolean; inChat: boolean;
}) {
  const [abierta, setAbierta] = useState(false), [texto, setTexto] = useState(""), [filtro, setFiltro] = useState<FiltroModelo>("todos"), [cuantos, setCuantos] = useState(TOPE);
  // Tumbado cabe poco: al abrir, la lista sube a la vista.
  const lista = useRef<HTMLDivElement>(null);
  useEffect(() => { if (abierta) lista.current?.scrollIntoView({ block: "start" }); }, [abierta]);
  const hacker = selection.model === ETHICAL_HACKER;
  const puesto = models.find((m) => m.id === selection.model);
  const salen = useMemo(() => buscaModelos(models.filter((m) => m.id !== ETHICAL_HACKER), texto, filtro), [models, texto, filtro]);
  return <section className="agcode-modelos" aria-label={txt("Modelo")}>
    <button type="button" className="agcode-modelo-puesto" aria-expanded={abierta} disabled={disabled || hacker} onClick={() => setAbierta((v) => !v)}>
      <span><small>{txt("Modelo")}</small><strong>{puesto?.label ?? selection.model}</strong>{puesto && precioModelo(puesto) && <small>{precioModelo(puesto)}</small>}</span><ChevronDown size={18}/>
    </button>
    {hacker ? <p className="agcode-muted">{txt("Ethical Hacker trabaja siempre con su experto.")}</p>
      : disabled ? <p className="agcode-muted">{txt("Está trabajando. Podrás cambiarlo cuando termine.")}</p>
      : inChat && <p className="agcode-muted">{txt("El cambio vale desde tu próximo mensaje. El chat sigue.")}</p>}
    {abierta && !disabled && !hacker && <div className="agcode-modelos-lista" ref={lista}>
      <label className="agcode-modelos-busca"><Search size={16}/><input type="search" value={texto} placeholder={txt("Busca: claude, qwen, gemini…")} aria-label={txt("Buscar modelo")} autoComplete="off" onChange={(e) => { setTexto(e.target.value); setCuantos(TOPE); }}/></label>
      <div className="agcode-modelos-filtros" role="group" aria-label={txt("Qué modelos ver")}>{FILTROS.map(([id, nombre]) => <button key={id} type="button" aria-pressed={filtro === id} onClick={() => { setFiltro(id); setCuantos(TOPE); }}>{nombre}</button>)}</div>
      <p className="agcode-muted">{salen.length}{" "}{txt("modelos. Precio por millón de palabras partidas.")}</p>
      <ul>{salen.slice(0, cuantos).map((m) => <li key={m.id}><button type="button" aria-pressed={m.id === selection.model} disabled={connected && !m.configured}
        onClick={() => { onChoose({ model: m.id, engine: "codex" }); setAbierta(false); }}>
        <span><strong>{m.label}</strong><small>{[precioModelo(m), m.ve ? "ve fotos" : "", esCaro(m) ? "caro" : ""].filter(Boolean).join(" · ")}</small></span>{m.id === selection.model && <Check size={18}/>}
      </button></li>)}</ul>
      {salen.length > cuantos && <button type="button" className="agcode-modelos-mas" onClick={() => setCuantos((n) => n + TOPE)}>{txt("Ver más")}</button>}
      {!salen.length && <p className="agcode-muted">{txt("No hay ninguno con ese nombre.")}</p>}
    </div>}
  </section>;
}
