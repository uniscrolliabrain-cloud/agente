// HOJAS_V1 - la hoja de cálculo abierta: cuadrícula, fórmulas, pestañas y guardado automático.
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { txt } from "../../i18n";
import { BarChart3, Bold, Download, Filter, Italic, PaintBucket, Plus, Redo2, Share, Undo2 } from "lucide-react";
import { useAppBridge } from "../../lib/app-bridge";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { createSheet, listSheets, readSheet, removeSheet, saveSheet, type Sheet, type SheetInfo, type Tab } from "../../api/hojas";
import { Cabecera, Hoja, Pantalla, type Saving } from "../piel-v1/Piel";
import Acciones from "../piel-v1/Acciones";
import { at, calculate, colName, MAX_COLS, MAX_ROWS, nameOf, put, range, series, shift, show, size, toCsv, type Cells } from "../../lib/hoja-calculo";
import "./hojas.css";

const said = (e: unknown) => e instanceof Error ? e.message : txt("No se pudo completar.");
const LAST = "agntia:hoja:ultima", fresh = (name: string): Tab => ({ id: crypto.randomUUID(), name, cells: {} });
const remember = (id: string | null) => { try { if (id) localStorage.setItem(LAST, id); else localStorage.removeItem(LAST); } catch { /* sin memoria local: se abre la más reciente */ } };
const recall = () => { try { return localStorage.getItem(LAST); } catch { return null; } };

/** Ancho del texto en pantalla. Las columnas de texto pueden ocupar dos líneas, para que quepan más en el móvil. */
const pen = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
function wide(text: string, bold: boolean, px: number): number { if (!pen) return text.length * px * .55; pen.font = `${bold ? 700 : 500} ${px}px Manrope, sans-serif`; return pen.measureText(text).width; }

export default function SheetWorkspace() {
  const bridge = useAppBridge();
  const [all, setAll] = useState<SheetInfo[] | null>(null), [sheet, setSheet] = useState<Sheet | null>(null), [tabs, setTabs] = useState<Tab[]>([]), [tabId, setTabId] = useState(""), [error, setError] = useState(""), [saving, setSaving] = useState<Saving>("guardado");
  const [past, setPast] = useState<Tab[][]>([]), [next, setNext] = useState<Tab[][]>([]), [sel, setSel] = useState("A1"), [edit, setEdit] = useState<string | null>(null), [drag, setDrag] = useState<string | null>(null), [only, setOnly] = useState<{ col: number; values: Set<string> } | null>(null);
  const [panel, setPanel] = useState<"hojas" | "compartir" | "grafica" | "filtro" | "pestana" | null>(null);
  const writing = useRef<string | null>(null); writing.current = edit;
  const fx = useRef<HTMLInputElement>(null), grid = useRef<HTMLDivElement>(null), dirty = useRef(false), live = useRef({ sheet, tabs }), chain = useRef<Promise<unknown>>(Promise.resolve()); live.current = { sheet, tabs };
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0], cells: Cells = tab?.cells ?? {};
  const value = useMemo(() => calculate(cells), [cells]), { cols, rows } = size(cells), pos = at(sel), current = cells[sel];

  const enter = useCallback((s: Sheet) => { dirty.current = false; live.current = { sheet: s, tabs: s.tabs }; setSheet(s); setTabs(s.tabs); setTabId(s.tabs[0]!.id); setPast([]); setNext([]); setSel("A1"); setEdit(null); setOnly(null); setSaving("guardado"); setError(""); remember(s.id); }, []);
  const save = useCallback((change: Partial<Pick<Sheet, "title" | "shared">> = {}) => {
    const run = chain.current.then(async () => {
      const { sheet: s, tabs: t } = live.current; if (!s || (!dirty.current && !Object.keys(change).length)) return;
      const mine = dirty.current; dirty.current = false; setSaving("guardando");
      try {
        const saved = await saveSheet(s.id, s.version, { ...change, ...(mine ? { tabs: t } : {}) });
        if (live.current.sheet?.id !== s.id) return; live.current.sheet = saved; setSheet(saved); setError(""); setSaving(dirty.current ? "sin_guardar" : "guardado");
      } catch (e) { if (mine) dirty.current = true; setSaving("sin_guardar"); throw e; }
    });
    chain.current = run.catch(() => undefined); return run;
  }, []);
  const refresh = useCallback(async () => { const { items } = await listSheets(); const sorted = items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); setAll(sorted); return sorted; }, []);
  useEffect(() => {
    let on = true;
    refresh().then(async (items) => { const pick = items.find((i) => i.id === recall()) ?? items[0]; if (pick) { const s = await readSheet(pick.id); if (on) enter(s); } }).catch((e) => on && setError(said(e)));
    return () => { on = false; if (dirty.current) void save().catch(() => undefined); };
  }, [refresh, enter, save]);
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(() => { save().catch((e) => setError(said(e))); }, 800); return () => clearTimeout(t); }, [tabs, save]);

  const leave = async () => { if (dirty.current) await save(); };
  const goTo = async (id: string) => { setPanel(null); try { await leave(); enter(await readSheet(id)); } catch (e) { setError(said(e)); } };
  const make = async () => { setPanel(null); try { await leave(); enter(await createSheet({ id: crypto.randomUUID(), title: txt("Hoja sin título"), tabs: [fresh("Hoja 1")] })); await refresh(); } catch (e) { setError(said(e)); } };

  const apply = useCallback((now: Tab[]) => { const old = live.current.tabs; dirty.current = true; setPast((p) => [...p.slice(-59), old]); setNext([]); live.current.tabs = now; setTabs(now); setSaving("sin_guardar"); }, []);
  const change = (edited: (c: Cells) => Cells) => { const id = tab?.id; const now = live.current.tabs; const old = now.find((t) => t.id === id); if (!old) return; const made = edited(old.cells); if (made !== old.cells) apply(now.map((t) => t.id === id ? { ...t, cells: made } : t)); };
  const travel = (from: Tab[][], to: typeof setPast, set: typeof setPast) => { const target = from.at(-1); if (!target) return; const old = live.current.tabs; to((p) => [...p, old]); set(from.slice(0, -1)); dirty.current = true; live.current.tabs = target; setTabs(target); setEdit(null); setSaving("sin_guardar"); if (!target.some((t) => t.id === tabId)) setTabId(target[0]!.id); };
  const undo = () => travel(past, setNext, setPast), redo = () => travel(next, setPast, setNext);
  const commit = () => { const now = writing.current; if (now === null) return; writing.current = null; const v = now.trim(), name = sel; setEdit(null); if (v !== (cells[name]?.v ?? "")) change((c) => put(c, name, { v })); };
  const go = (dc: number, dr: number) => { const name = nameOf(Math.min(cols - 1, Math.max(0, pos.c + dc)), Math.min(rows - 1, Math.max(0, pos.r + dr))); setSel(name); requestAnimationFrame(() => grid.current?.querySelector(`[data-cell="${name}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" })); };
  const choose = (name: string) => { if (name === sel) { setEdit(edit ?? cells[name]?.v ?? ""); fx.current?.focus(); return; } commit(); setSel(name); grid.current?.focus({ preventScroll: true }); };
  const keys = (e: KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    const move = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Tab: [e.shiftKey ? -1 : 1, 0] }[e.key];
    if (mod && k === "z") { e.preventDefault(); (e.shiftKey ? redo : undo)(); } else if (mod && k === "y") { e.preventDefault(); redo(); } else if (mod && (k === "b" || k === "i")) { e.preventDefault(); toggle(k); }
    else if (mod || e.altKey) return;
    else if (move && !(e.key === "Tab" && (pos.c === (e.shiftKey ? 0 : cols - 1)))) { e.preventDefault(); go(move[0]!, move[1]!); }
    else if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); setEdit(current?.v ?? ""); fx.current?.focus(); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); if (current?.v) change((c) => put(c, sel, { v: "" })); }
    else if (e.key.length === 1) { e.preventDefault(); setEdit(e.key); fx.current?.focus(); }
  };
  const toggle = (what: "b" | "i") => change((c) => put(c, sel, { [what]: !c[sel]?.[what] }));
  const paint = () => change((c) => put(c, sel, { f: c[sel]?.f === "lila" ? "oro" : c[sel]?.f === "oro" ? null : "lila" }));
  const paste = (text: string) => change((c) => { let out = c; text.replace(/\r/g, "").replace(/\n$/, "").split("\n").slice(0, MAX_ROWS - pos.r).forEach((line, r) => line.split("\t").slice(0, MAX_COLS - pos.c).forEach((v, k) => { out = put(out, nameOf(pos.c + k, pos.r + r), { v: v.trim() }); })); return out; });

  // El punto de la esquina copia la celda hacia abajo o hacia un lado.
  const under = (e: PointerEvent) => { const name = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-cell]")?.dataset.cell; if (!name) return null; const p = at(name), down = Math.abs(p.r - pos.r) >= Math.abs(p.c - pos.c); return down ? nameOf(pos.c, p.r) : nameOf(p.c, pos.r); };
  const drop = () => { const to = drag; setDrag(null); if (!to || to === sel) return; const from = cells[sel]; change((c) => range(`${sel}:${to}`).filter((n) => n !== sel).reduce((out, n) => { const p = at(n); return put(out, n, { v: shift(from?.v ?? "", p.c - pos.c, p.r - pos.r), b: !!from?.b, i: !!from?.i, f: from?.f ?? null }); }, c)); };
  const filling = new Set(drag ? range(`${sel}:${drag}`) : []);

  const heads = Array.from({ length: cols }, (_, c) => show(value(nameOf(c, 0))).trim().toLowerCase());
  const small = useMediaQuery("(max-width: 520px)"), px = small ? 13.5 : 15, side = small ? 11 : 17;
  const widths = Array.from({ length: cols }, (_, c) => { let n = 0; for (let r = 0; r < rows; r++) { const name = nameOf(c, r), v = value(name), text = show(v), bold = !!cells[name]?.b || c === 0; if (!text || v.error) continue; const whole = wide(text, bold, px); n = Math.max(n, heads[c] === "estado" && r > 0 ? wide(text, true, px * .9) + 13 : typeof v.value === "number" ? whole : Math.max(whole * .56, ...text.split(/\s+/).map((w) => wide(w, bold, px)))); } return Math.ceil(Math.min(260, Math.max(small ? 60 : 76, n + side))); });
  const numeric = (c: number) => typeof value(nameOf(c, 1)).value === "number";
  const visible = (r: number) => r === 0 || !only || /^total\b/i.test(show(value(nameOf(0, r)))) || !Object.keys(cells).some((n) => at(n).r === r && cells[n]!.v) || only.values.has(show(value(nameOf(only.col, r))));
  const download = (name: string, text: string, type: string) => { const url = URL.createObjectURL(new Blob([text], { type })), a = document.createElement("a"); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10_000); };
  const back = () => bridge?.go("apps");
  const quita = async (id: string) => { dirty.current = false; await removeSheet(id); remember(null); setSheet(null); const left = await refresh(); if (left[0]) enter(await readSheet(left[0].id)); };

  if (!sheet || !tab) return (
    <Pantalla className="hc-root"><Cabecera title={txt("Hojas de cálculo")} star onBack={back} action={null} />
      <div className="pz-empty">{error ? <p role="alert">{error}</p> : !all || all.length ? <p>{txt("Abriendo…")}</p> : <><p>{txt("Todavía no hay ninguna hoja.")}</p><button type="button" className="pz-main" onClick={() => void make()}><Plus size={20} />{txt("Nueva hoja")}</button></>}</div>
    </Pantalla>
  );
  return (
    <Pantalla className="hc-root">
      <Cabecera title={<button type="button" aria-label={txt("{titulo}. Ver todas las hojas", { titulo: sheet.title })} onClick={() => { setPanel("hojas"); void refresh().catch(() => undefined); }}>{sheet.title}</button>} star eyebrow="Workspace · AgntiaPro" saving={saving} onBack={back}
        action={<button type="button" className="pz-round" aria-label={txt("Compartir")} onClick={() => setPanel("compartir")}><Share size={20} /></button>} />
      <div className="hc-tools" role="toolbar" aria-label={txt("Herramientas")} onPointerDown={(e) => { if (edit === null) e.preventDefault(); }}>
        <button type="button" aria-label={txt("Deshacer")} disabled={!past.length} onClick={undo}><Undo2 size={22} /></button><button type="button" aria-label={txt("Rehacer")} disabled={!next.length} onClick={redo}><Redo2 size={22} /></button><i aria-hidden="true" />
        <button type="button" aria-label={txt("Negrita")} aria-pressed={!!current?.b} onClick={() => toggle("b")}><Bold size={22} /></button><button type="button" aria-label={txt("Cursiva")} aria-pressed={!!current?.i} onClick={() => toggle("i")}><Italic size={22} /></button><button type="button" aria-label={txt("Color de fondo")} aria-pressed={!!current?.f} onClick={paint}><PaintBucket size={22} /></button>
        <button type="button" aria-label={txt("Gráfica")} onClick={() => setPanel("grafica")}><BarChart3 size={22} /></button><button type="button" aria-label={txt("Filtrar")} aria-pressed={!!only} onClick={() => setPanel("filtro")}><Filter size={22} /></button>
      </div>
      <label className="hc-fx"><em>{txt("fx")}</em><input ref={fx} aria-label={txt("Contenido de {hoja}", { hoja: sel })} autoCapitalize="sentences" autoComplete="off" spellCheck={false} enterKeyHint="done" value={edit ?? current?.v ?? ""} onFocus={() => { if (edit === null) setEdit(current?.v ?? ""); }} onChange={(e) => setEdit(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); go(0, 1); if (window.matchMedia("(pointer: fine)").matches) grid.current?.focus({ preventScroll: true }); else e.currentTarget.blur(); } else if (e.key === "Escape") { writing.current = null; setEdit(null); grid.current?.focus({ preventScroll: true }); } }} /></label>
      {error && <p className="pz-note" role="alert">{error} <button type="button" className="hc-link" onClick={() => { readSheet(sheet.id).then(enter, (e) => setError(said(e))); }}>{txt("Volver a abrir")}</button></p>}
      <div className="hc-grid" ref={grid} role="grid" aria-label={`${sheet.title}, ${tab.name}`} aria-rowcount={rows + 1} aria-colcount={cols + 1} aria-activedescendant={`hc-${sel}`} tabIndex={0} onKeyDown={keys} onPaste={(e) => { e.preventDefault(); paste(e.clipboardData.getData("text/plain")); }} onCopy={(e) => { e.preventDefault(); e.clipboardData.setData("text/plain", show(value(sel))); }}
        style={{ gridTemplateColumns: `28px ${widths.map((w) => `minmax(${w}px, ${w}fr)`).join(" ")}` }}>
        <div role="row" className="hc-line"><span className="hc-corner" />{widths.map((_, c) => <span key={c} role="columnheader" className="hc-col" data-on={c === pos.c || undefined}>{colName(c)}</span>)}</div>
        {Array.from({ length: rows }, (_, r) => {
          if (!visible(r)) return null;
          const total = r > 0 && /^total\b/i.test(show(value(nameOf(0, r))));
          return <div role="row" className="hc-line" key={r} data-total={total || undefined}><span role="rowheader" className="hc-num" data-on={r === pos.r || undefined}>{r + 1}</span>
            {widths.map((_, c) => { const name = nameOf(c, r), result = value(name), text = name === sel && edit !== null ? edit : show(result), style = cells[name], pill = r > 0 && !total && heads[c] === "estado" && text !== "" && !(name === sel && edit !== null);
              return <div role="gridcell" id={`hc-${name}`} key={c} data-cell={name} className="hc-cell" aria-selected={name === sel} data-right={typeof result.value === "number" || (r === 0 && numeric(c)) || undefined} data-b={style?.b} data-i={style?.i} data-f={style?.f} data-error={result.error} data-fill={filling.has(name) || undefined} data-first={(c === 0 && r > 0) || undefined} data-soft={(r > 0 && !total && heads[c] === "servicio") || undefined} onClick={() => choose(name)}>
                {pill ? <span className="hc-pill" data-gold={/pendiente|retras|vencid/i.test(text) || undefined}>{text}</span> : <span>{text}</span>}
                {name === sel && <i className="hc-grip" aria-hidden="true" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); commit(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(sel); }} onPointerMove={(e) => { if (drag) { const to = under(e); if (to) setDrag(to); } }} onPointerUp={drop} onPointerCancel={() => setDrag(null)} />}
              </div>; })}</div>;
        })}
      </div>
      <div className="hc-tabs"><div role="tablist" aria-label={txt("Pestañas")}>{tabs.map((t) => <button type="button" role="tab" key={t.id} aria-selected={t.id === tab.id} onClick={() => { if (t.id === tab.id) { setPanel("pestana"); return; } commit(); setTabId(t.id); setSel("A1"); setOnly(null); grid.current?.scrollTo(0, 0); }}>{t.name}</button>)}</div>
        <button type="button" className="pz-round" aria-label={txt("Nueva pestaña")} disabled={tabs.length >= 20} onClick={() => { commit(); let n = tabs.length + 1; while (tabs.some((t) => t.name === `Hoja ${n}`)) n++; const made = fresh(`Hoja ${n}`); apply([...live.current.tabs, made]); setTabId(made.id); setSel("A1"); setOnly(null); }}><Plus size={20} /></button></div>

      {edit === null && <Acciones nombre={sheet.title} sola cosas={[{ id: sheet.id, nombre: sheet.title }]} crear={{ dice: txt("Nueva hoja"), haz: () => void make() }} editarYa={() => { setPanel("hojas"); void refresh().catch(() => undefined); }}
        {...(sheet.mine ? { borrar: { aviso: () => txt("Se borra para siempre, con todas sus pestañas."), haz: quita } } : {})}
        enviar={() => { const csv = toCsv(cells), name = `${sheet.title} - ${tab.name}.csv`.replace(/[\\/:*?"<>|]/g, " "); return { titulo: sheet.title, texto: csv.slice(0, 6000), mime: "text/csv", archivo: async () => new File([csv], name, { type: "text/csv" }) }; }} />}
      {panel === "hojas" && <Hoja title={txt("Hojas de cálculo")} onClose={() => setPanel(null)}>
        <Rename label={txt("Nombre de esta hoja")} value={sheet.title} max={80} onSave={(title) => { setPanel(null); save({ title }).catch((e) => setError(said(e))); }} />
        <div className="pz-list">{(all ?? []).filter((s) => s.id !== sheet.id).map((s) => <button type="button" key={s.id} onClick={() => void goTo(s.id)}><span><b>{s.title}</b><small>{s.mine ? s.shared ? txt("Compartida con la empresa") : txt("Solo tú") : txt("De otra persona")}</small></span></button>)}</div>
        <button type="button" className="pz-main" onClick={() => void make()}><Plus size={20} />{txt("Nueva hoja")}</button></Hoja>}
      {panel === "compartir" && <Hoja title={txt("Compartir")} onClose={() => setPanel(null)}>
        {sheet.mine ? <div className="pz-field"><span>{txt("Quién puede verla y cambiarla")}</span><div className="pz-wrap">{([[false, txt("Solo yo")], [true, txt("Toda la empresa")]] as const).map(([v, name]) => <button type="button" className="pz-second" key={name} aria-pressed={sheet.shared === v} onClick={() => { if (sheet.shared !== v) save({ shared: v }).catch((e) => setError(said(e))); }}>{name}</button>)}</div></div> : <p className="pz-quiet">{txt("Otra persona de la empresa la ha compartido contigo.")}</p>}
        <button type="button" className="pz-second" onClick={() => download(`${sheet.title} - ${tab.name}.csv`.replace(/[\\/:*?"<>|]/g, " "), toCsv(cells), "text/csv;charset=utf-8")}><Download size={18} />{txt("Descargar «")}{tab.name}»</button>
        {sheet.mine && <Erase onErase={() => { setPanel(null); quita(sheet.id).catch((e) => setError(said(e))); }} />}</Hoja>}
      {panel === "grafica" && <Hoja title={txt("Gráfica")} onClose={() => setPanel(null)}><Chart cells={cells} prefer={pos.c} cols={cols} /></Hoja>}
      {panel === "filtro" && <Hoja title={txt("Filtrar")} onClose={() => setPanel(null)}><FilterPanel cells={cells} rows={rows} cols={cols} start={only?.col ?? Math.max(0, heads.indexOf("estado"))} only={only} onChange={setOnly} /></Hoja>}
      {panel === "pestana" && <Hoja title={txt("Pestaña")} onClose={() => setPanel(null)}><Rename label={txt("Nombre")} value={tab.name} max={40} onSave={(name) => { setPanel(null); apply(live.current.tabs.map((t) => t.id === tab.id ? { ...t, name } : t)); }} />
        {tabs.length > 1 && <button type="button" className="pz-second" onClick={() => { setPanel(null); const left = live.current.tabs.filter((t) => t.id !== tab.id); apply(left); setTabId(left[0]!.id); }}>{txt("Quitar pestaña")}</button>}</Hoja>}
    </Pantalla>
  );
}

function Rename({ label, value, max, onSave }: { label: string; value: string; max: number; onSave: (v: string) => void }) {
  const [text, setText] = useState(value), good = text.trim() !== "" && text.trim() !== value;
  return <form className="pz-field" onSubmit={(e) => { e.preventDefault(); if (good) onSave(text.trim()); }}><span>{label}</span><input aria-label={label} maxLength={max} value={text} onChange={(e) => setText(e.target.value)} />{good && <button className="pz-second">{txt("Guardar nombre")}</button>}</form>;
}
function Erase({ onErase }: { onErase: () => void }) {
  const [sure, setSure] = useState(false);
  return sure ? <div className="pz-field"><span>{txt("Se borra para siempre, con todas sus pestañas.")}</span><button type="button" className="pz-second" onClick={onErase}>{txt("Sí, borrar la hoja")}</button></div> : <button type="button" className="pz-second" onClick={() => setSure(true)}>{txt("Borrar la hoja")}</button>;
}
/** Una sola medida: barras de un color con su valor escrito al lado. */
function Chart({ cells, prefer, cols }: { cells: Cells; prefer: number; cols: number }) {
  const options = useMemo(() => Array.from({ length: cols }, (_, c) => ({ c, ...series(cells, c) })).filter((s) => s.items.length > 0), [cells, cols]);
  const [col, setCol] = useState(prefer), chosen = options.find((o) => o.c === col) ?? options[0];
  if (!chosen) return <p className="pz-quiet">{txt("Escribe nombres en la columna A y números en otra para ver la gráfica.")}</p>;
  const items = chosen.items.slice(0, 40), low = Math.min(0, ...items.map((i) => i.value)), span = Math.max(0, ...items.map((i) => i.value)) - low || 1;
  return <figure className="hc-chart"><figcaption>{chosen.title}</figcaption>{options.length > 1 && <div className="pz-wrap">{options.map((o) => <button type="button" className="pz-second" key={o.c} aria-pressed={o === chosen} onClick={() => setCol(o.c)}>{o.title}</button>)}</div>}
    <ul>{items.map((i, k) => <li key={k} title={`${i.label}: ${show({ value: i.value, unit: chosen.unit })}`}><span>{i.label}</span><b>{show({ value: i.value, unit: chosen.unit })}</b><i><u style={{ left: `${(Math.min(0, i.value) - low) / span * 100}%`, width: `${Math.abs(i.value) / span * 100}%` }} /></i></li>)}</ul>{chosen.items.length > 40 && <p className="pz-quiet">{txt("Se ven las primeras 40 filas.")}</p>}</figure>;
}
function FilterPanel({ cells, rows, cols, start, only, onChange }: { cells: Cells; rows: number; cols: number; start: number; only: { col: number; values: Set<string> } | null; onChange: (o: { col: number; values: Set<string> } | null) => void }) {
  const [col, setCol] = useState(start), value = useMemo(() => calculate(cells), [cells]), values: string[] = [];
  for (let r = 1; r < rows; r++) { const t = show(value(nameOf(col, r))); if (t && !/^total\b/i.test(show(value(nameOf(0, r)))) && !values.includes(t)) values.push(t); }
  const on = only?.col === col ? only.values : null;
  return <><div className="pz-field"><span>{txt("Columna")}</span><div className="pz-wrap">{Array.from({ length: cols }, (_, c) => ({ c, t: show(value(nameOf(c, 0))) })).filter((x) => x.t).map((x) => <button type="button" className="pz-second" key={x.c} aria-pressed={x.c === col} onClick={() => setCol(x.c)}>{x.t}</button>)}</div></div>
    <div className="pz-field"><span>{txt("Enseñar solo")}</span>{values.length ? <div className="pz-wrap">{values.slice(0, 60).map((v) => <button type="button" className="pz-second" key={v} aria-pressed={!!on?.has(v)} onClick={() => { const s = new Set(on ?? []); if (!s.delete(v)) s.add(v); onChange(s.size ? { col, values: s } : null); }}>{v}</button>)}</div> : <p className="pz-quiet">{txt("Esta columna está vacía.")}</p>}</div>
    {only && <button type="button" className="pz-second" onClick={() => onChange(null)}>{txt("Ver todo")}</button>}<p className="pz-quiet">{txt("El filtro solo cambia lo que ves. La suma cuenta todas las filas.")}</p></>;
}
