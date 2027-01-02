// FICHAS_V1 - lo que guarda la empresa. Cada aplicación abre con su propia pantalla (Vistas.tsx); la lista y la ficha son comunes.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { txt, txtN, txtDato, local } from "../../i18n";
import { Archive, ArrowRight, Download, LayoutGrid, List, Mail, Minus, Phone, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import { aviso, cuentas, hecho, sigue, type Campo, type ModuloId, type Paso } from "@agente/domain/fichas";
import { changeFicha, createFicha, eraseFicha, listFichas, type Ficha } from "../../api/fichas";
import { useAppBridge } from "../../lib/app-bridge";
import { useTalkTo } from "../../hooks/useTalkTo";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import { Pedir, said } from "../piel-v1/Pedir";
import Acciones from "../piel-v1/Acciones";
import { borrador, busca, cambios, csv, escrito, euros, impuestos, MODULOS, puede, total } from "./modelo";
import { Avance, Extras, type Contacto } from "./Extras";
import { nombreVista, Vista } from "./Vistas";
import { Gestoria } from "./Gestoria";
import "../piel-v1/espacio.css";
import "./fichas.css";

type Parte = "abiertas" | "cerradas" | "archivadas";
const PARTES: [Parte, string][] = [["abiertas", txt("En marcha")], ["cerradas", txt("Terminado")], ["archivadas", txt("Archivado")]];
const HINTS: Record<ModuloId, string[]> = {
  clientes: [txt("¿A quién tengo que llamar?"), txt("Añade un cliente")], compras: [txt("¿Qué falta por aprobar?"), txt("Pide una compra")], gastos: [txt("¿Cuánto llevo gastado?"), txt("Apunta un gasto")],
  inventario: [txt("¿Qué queda poco?"), txt("Añade un artículo")], contratos: [txt("¿Qué contratos acaban pronto?"), txt("Añade un contrato")], personal: [txt("¿Quién está de vacaciones?"), txt("Añade a una persona")],
  facturas: [txt("¿Qué facturas me deben?"), txt("¿Cuánto IVA llevo este trimestre?")], tesoreria: [txt("¿Llego a fin de mes?"), txt("Apunta un pago previsto")], cobros: [txt("¿Quién me debe dinero?"), txt("Escribe un recordatorio amable")], tienda: [txt("¿Qué se está agotando?"), txt("Escribe una descripción")],
  atencion: [txt("¿A quién tengo que contestar?"), txt("Ayúdame a contestar")], posventa: [txt("¿A quién llamo esta semana?"), txt("¿Quién está descontento?")], portal: [txt("Escribe el mensaje para el cliente"), txt("¿Qué páginas están abiertas?")],
  diseno: [txt("¿Qué falta por aprobar?"), txt("Dame ideas para un cartel")], redes: [txt("Dame ideas para esta semana"), txt("Escribe una publicación")], objetivos: [txt("¿Cómo van mis objetivos?"), txt("Ayúdame a poner una meta")], seleccion: [txt("¿Qué entrevistas tengo?"), txt("Prepara preguntas para la entrevista")],
  automatizaciones: [txt("¿Qué toca hoy?"), txt("Dame ideas de encargos")], procedimientos: [txt("Escribe los pasos de algo"), txt("¿Qué toca hoy?")], mantenimiento: [txt("¿Qué hay que revisar?"), txt("Apunta una avería")], produccion: [txt("¿Qué va tarde?"), txt("¿Qué se entrega esta semana?")], cumplimiento: [txt("¿Qué vence este mes?"), txt("Apunta una obligación")],
};

const LISTA = "agntia_fichas_lista_v1";
const guardadas = (): string[] => { try { const v: unknown = JSON.parse(localStorage.getItem(LISTA) ?? "[]"); return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; } catch { return []; } };
const leeLista = (m: ModuloId) => guardadas().includes(m);
export default function Fichas({ modulo }: { modulo: ModuloId }) {
  const m = MODULOS[modulo], bridge = useAppBridge(), talk = useTalkTo("laia");
  const [data, setData] = useState<{ dirige: boolean; items: Ficha[] } | null>(null), [clientes, setClientes] = useState<Contacto[]>([]), [bad, setBad] = useState("");
  const [parte, setParte] = useState<Parte>("abiertas"), [lista, setLista] = useState(() => leeLista(modulo)), [text, setText] = useState(""), [open, setOpen] = useState<Ficha | "nueva" | null>(null), [busy, setBusy] = useState<string | null>(null), [estado, setEstado] = useState(""), [next, setNext] = useState<Paso | null>(null), [ok, setOk] = useState<ModuloId | null>(null), alive = useRef(true);
  const links = m.campos.some((c) => c.tipo === "cliente") || modulo === "clientes";
  const load = useCallback(async () => { try { const r = await listFichas(modulo); if (alive.current) { setData(r); setBad(""); } } catch (e) { if (alive.current) setBad(said(e)); } }, [modulo]);
  useEffect(() => { alive.current = true; void load(); if (links) listFichas("clientes").then((r) => { if (alive.current) setClientes(r.items.map(({ id, nombre, datos }) => ({ id, nombre, telefono: String(datos.telefono ?? ""), correo: String(datos.correo ?? "") }))); }, () => undefined); return () => { alive.current = false; }; }, [load, links]);
  const names = useMemo(() => new Map(clientes.map((c) => [c.id, c.nombre])), [clientes]);
  const all = data?.items ?? [], inside = busca(all.filter((f) => text.trim() ? !f.archivada || parte === "archivadas" : parte === "archivadas" ? f.archivada : !f.archivada && m.cerrados.includes(f.estado) === (parte === "cerradas")), text), kinds = m.estados.filter((s) => inside.some((f) => f.estado === s)), shown = kinds.includes(estado) ? inside.filter((f) => f.estado === estado) : inside, sum = total(m, shown), money = all.some((f) => !f.archivada) ? cuentas(modulo, all) : [];
  const put = (f: Ficha) => setData((d) => d && { ...d, items: [f, ...d.items.filter((x) => x.id !== f.id)] });
  const count = async (f: Ficha, by: number) => { setBusy(f.id); setBad(""); try { const next = await changeFicha(modulo, f, { datos: { [m.cuenta!]: Math.max(0, Number(f.datos[m.cuenta!] ?? 0) + by) } }); setData((d) => d && { ...d, items: d.items.map((x) => x.id === f.id ? next : x) }); } catch (e) { setBad(said(e)); await load(); } finally { setBusy(null); } };
  const own = parte === "abiertas" && !lista && !text.trim() && Boolean(data) && all.some((f) => !f.archivada && !m.cerrados.includes(f.estado));
  const eligeLista = (on: boolean) => { setLista(on); try { const rest = guardadas().filter((x) => x !== modulo); localStorage.setItem(LISTA, JSON.stringify(on ? [...rest, modulo] : rest)); } catch { /* sin sitio: vale para esta vez */ } };
  const toca = async (f: Ficha, change: Parameters<typeof changeFicha>[2]) => { setBusy(f.id); setBad(""); try { const saved = await changeFicha(modulo, f, change); setData((d) => d && { ...d, items: d.items.map((x) => x.id === f.id ? saved : x) }); } catch (e) { setBad(said(e)); await load(); } finally { setBusy(null); } };
  const save = () => { const url = URL.createObjectURL(new Blob([csv(m, shown, names)], { type: "text/csv;charset=utf-8" })), a = document.createElement("a"); a.href = url; a.download = `${m.nombre}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const line = (f: Ficha) => m.resumen.map((id) => { const s = escrito(m.campos.find((c) => c.id === id)!, f.datos[id], names); return s && id === m.cuenta ? `Hay ${s}` : s; }).concat(modulo === "facturas" ? [euros(impuestos(f.datos).total)] : []).filter(Boolean).join(" · ");
  return (
    <Pantalla className="es-root">
      <Cabecera title={m.nombre} star onBack={() => bridge?.go("apps")} action={null} />
      <Abajo><nav className="es-tabs" aria-label={txt("Partes de {nombre}", { nombre: txtDato(m.nombre) })}>{PARTES.map(([k, label]) => <button key={k} type="button" aria-current={parte === k ? "page" : undefined} onClick={() => { setParte(k); setEstado(""); }}>{label}</button>)}</nav></Abajo>
      <div className="es-body">
        <div className="vi-busca"><label className="es-search"><Search size={19} aria-hidden="true" /><input value={text} onChange={(e) => setText(e.target.value)} placeholder={txt("Buscar en {modulo}", { modulo: txtDato(m.nombre).toLowerCase() })} aria-label={txt("Buscar en {modulo}", { modulo: txtDato(m.nombre) })} enterKeyHint="search" />{text && <button type="button" aria-label={txt("Borrar la búsqueda")} onClick={() => setText("")}><X size={18} /></button>}</label>{parte === "abiertas" && <button type="button" className="vi-cambia" aria-pressed={!lista} aria-label={lista ? txt("Ver {vista}", { vista: nombreVista(modulo) }) : txt("Ver como lista")} onClick={() => eligeLista(!lista)}>{lista ? <LayoutGrid size={19} /> : <List size={19} />}</button>}</div>
        {m.ojo && data && !all.length && <p className="fi-note">{txtDato(m.ojo)}</p>}
        {!own && money.length > 0 && <div className="fi-money">{money.map((x) => <div key={x.nombre}><small>{x.nombre}</small><b data-minus={x.euros < 0 || undefined}>{euros(x.euros)}</b></div>)}</div>}
        {!own && kinds.length > 1 && <div className="es-chips fi-kinds" role="group" aria-label={txt("Filtrar por estado")}><button type="button" aria-pressed={!kinds.includes(estado)} onClick={() => setEstado("")}>{txt("Todo")}</button>{kinds.map((s) => <button key={s} type="button" aria-pressed={estado === s} onClick={() => setEstado(estado === s ? "" : s)}>{txtDato(s)} {inside.filter((f) => f.estado === s).length}</button>)}</div>}
        {ok && <div className="es-done" role="status"><div>{txt("Está en")}{" "}{txtDato(MODULOS[ok].nombre)}.</div><div className="pz-wrap"><button type="button" className="pz-second" onClick={() => bridge?.go(ok)}>{txt("Abrir")}{" "}{txtDato(MODULOS[ok].nombre)}</button></div></div>}
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        {own && <Vista modulo={modulo} m={m} items={all.filter((f) => !f.archivada)} names={names} clientes={clientes} dirige={data!.dirige} busy={busy !== null} onOpen={setOpen} pide={talk}
          onState={(f, s) => void toca(f, { estado: s })} onData={(f, datos) => void toca(f, { datos })} onDone={(f) => void toca(f, hecho(modulo, f))} onAdd={(datos, s) => setNext({ a: modulo, texto: "", nombre: "", datos, ...(s ? { estado: s } : {}) })} />}
        {!own && shown.length > 0 && <div className="fi-sum"><span>{txtN(shown.length, "{n} ficha", "{n} fichas")}{sum ? <> · <b>{euros(sum)}</b></> : null}</span><button type="button" className="pz-second" onClick={save}><Download size={16} /> Excel</button></div>}
        {!own && shown.map((f) => { const warn = aviso(modulo, f); return (
          <div className="es-row" key={f.id}>
            <button type="button" onClick={() => setOpen(f)}><span className="fi-text"><b>{f.nombre}</b>{line(f) && <small>{line(f)}</small>}<span className="fi-tags"><i>{txtDato(f.estado)}</i>{warn && warn !== f.estado && <i data-warn>{warn}</i>}</span>{m.progreso && <Avance m={m} f={f} />}</span></button>
            {m.cuenta && !f.archivada && (modulo !== "tienda" || typeof f.datos.quedan === "number") && (data?.dirige || !m.decide.includes(f.estado)) && <span className="fi-count"><button type="button" aria-label={txt("Quitar uno de {nombre}", { nombre: f.nombre })} disabled={busy === f.id || !Number(f.datos[m.cuenta])} onClick={() => void count(f, -1)}><Minus size={18} /></button><button type="button" aria-label={txt("Añadir uno a {nombre}", { nombre: f.nombre })} disabled={busy === f.id} onClick={() => void count(f, 1)}><Plus size={18} /></button></span>}
          </div>); })}
        {parte === "abiertas" && !text.trim() && all.length > 0 && <Gestoria modulo={modulo} />}
        {!data && !bad && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
        {data && !shown.length && <div className="pz-empty"><p>{text.trim() ? txt("No encuentro nada con eso.") : parte === "archivadas" ? txt("No hay nada archivado.") : parte === "cerradas" ? txt("Aún no hay nada terminado.") : txtDato(m.vacio)}</p>{parte === "abiertas" && !text.trim() && <button type="button" className="pz-main" onClick={() => setOpen("nueva")}><Plus size={18} /> {" "}{txt("Añadir")}{" "}{m.uno}</button>}</div>}
      </div>
      {talk && data && <Pedir hint={txt("Pídeselo a LAIA")} busy={false} chips={HINTS[modulo]} onAsk={(q) => talk(txt("En {modulo}: {pregunta}", { modulo: txtDato(m.nombre), pregunta: q }))} />}
      {data && <Acciones nombre={txtDato(m.nombre)} crear={{ dice: txt("Añadir {elemento}", { elemento: txtDato(m.uno) }), haz: () => setOpen("nueva") }} cosas={inside.map((f) => ({ id: f.id, nombre: f.nombre, detalle: [txtDato(f.estado), line(f)].filter(Boolean).join(" · ") }))}
        editar={(id) => { const f = all.find((x) => x.id === id); if (f) setOpen(f); }}
        borrar={{ aviso: (c) => all.find((f) => f.id === c.id)?.archivada ? txt("Se borra para siempre y no se podrá recuperar.") : txt("Se guarda en «Archivado». Desde ahí puedes recuperarlo o borrarlo para siempre."),
          haz: async (id) => { const f = all.find((x) => x.id === id); if (!f) return; if (f.archivada) { await eraseFicha(modulo, id); await load(); } else put(await changeFicha(modulo, f, { archivada: true })); } }}
        enviar={(id) => { const f = all.find((x) => x.id === id)!; return { titulo: f.nombre, texto: [txt("{modulo}. {estado}.", { modulo: txtDato(m.nombre), estado: txtDato(f.estado) }), ...m.campos.flatMap((c) => { const s = escrito(c, f.datos[c.id], names); return s ? [txt("{campo}: {valor}", { campo: txtDato(c.nombre), valor: s })] : []; })].join("\n") }; }} />}
      {open && data && <Editor key={open === "nueva" ? "nueva" : open.id} modulo={modulo} ficha={open === "nueva" ? undefined : open} dirige={data.dirige} clientes={clientes} onClose={() => setOpen(null)} onSaved={(f, stay) => { put(f); setOk(null); setOpen(stay ? f : null); }} onGone={() => { setOpen(null); void load(); }} onNext={(p) => { setOpen(null); setNext(p); }} />}
      {next && data && <Editor key={`sigue-${next.a}`} modulo={next.a} inicio={next} dirige={data.dirige} clientes={clientes} onClose={() => setNext(null)} onSaved={(f) => { if (next.a === modulo) put(f); else setOk(next.a); setNext(null); }} onGone={() => setNext(null)} />}
    </Pantalla>
  );
}

const INPUT: Partial<Record<Campo["tipo"], { type?: string; inputMode?: "decimal" | "tel" | "email" | "url" }>> = { euros: { inputMode: "decimal" }, numero: { inputMode: "decimal" }, fecha: { type: "date" }, correo: { inputMode: "email" }, telefono: { type: "tel" }, web: { inputMode: "url" } };
function Editor({ modulo, ficha, inicio, dirige, clientes, onClose, onSaved, onGone, onNext }: { modulo: ModuloId; ficha?: Ficha | undefined; inicio?: Paso; dirige: boolean; clientes: Contacto[]; onClose: () => void; onSaved: (f: Ficha, stay?: boolean) => void; onGone: () => void; onNext?: (p: Paso) => void }) {
  const m = MODULOS[modulo], [start] = useState(() => borrador(m, ficha)), [draft, setDraft] = useState(() => inicio ? borrador(m, inicio) : start), [name, setName] = useState(ficha?.nombre ?? inicio?.nombre ?? ""), [state, setState] = useState(ficha?.estado ?? inicio?.estado ?? m.estados[0]!), [id] = useState(() => ficha?.id ?? crypto.randomUUID());
  const [busy, setBusy] = useState(false), [bad, setBad] = useState(""), [ask, setAsk] = useState<"salir" | "borrar" | null>(null);
  const from = ficha?.estado ?? m.estados[0]!, locked = Boolean(ficha && !dirige && m.decide.includes(ficha.estado)), dirty = name.trim() !== (ficha?.nombre ?? "") || state !== from || m.campos.some((c) => (draft[c.id] ?? "") !== start[c.id]);
  const run = async (job: () => Promise<void>) => { setBusy(true); setBad(""); try { await job(); } catch (e) { setBad(said(e)); setBusy(false); } };
  const save = () => void run(async () => {
    const r = cambios(m, ficha ? start : {}, draft); if ("mal" in r) throw new Error(r.mal);
    if (!ficha) { onSaved(await createFicha(modulo, { id, nombre: name.trim(), estado: state, datos: r.datos })); return; }
    onSaved(await changeFicha(modulo, ficha, { ...(name.trim() !== ficha.nombre ? { nombre: name.trim() } : {}), ...(state !== from ? { estado: state } : {}), ...(Object.keys(r.datos).length ? { datos: r.datos } : {}) }));
  });
  // Una ficha nueva puede venir ya empezada (columna, cliente…): si no se ha escrito nada, se sale sin preguntar.
  const [abre] = useState(() => JSON.stringify([name, state, draft])), tocada = dirty && JSON.stringify([name, state, draft]) !== abre;
  const leave = () => tocada && !busy ? setAsk("salir") : onClose();
  if (ask) return <Hoja title={ask === "salir" ? txt("¿Salir sin guardar?") : txt("¿Borrar para siempre?")} onClose={() => setAsk(null)}><p className="pz-quiet">{ask === "salir" ? txt("Se perderá lo que has cambiado.") : txt("«{nombre}» no se podrá recuperar.", { nombre: ficha?.nombre ?? "" })}</p>{bad && <p className="pz-error" role="alert">{bad}</p>}<div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => ask === "salir" ? onClose() : void run(async () => { await eraseFicha(modulo, ficha!.id); onGone(); })}>{ask === "salir" ? txt("Salir sin guardar") : txt("Borrar para siempre")}</button><button type="button" className="pz-second" onClick={() => setAsk(null)}>{txt("No, seguir aquí")}</button></div></Hoja>;
  const own = clientes.find((c) => c.id === ficha?.datos.cliente), tel = String(ficha?.datos.telefono ?? own?.telefono ?? ""), mail = String(ficha?.datos.correo ?? own?.correo ?? ""), after = ficha && !dirty ? sigue(modulo, ficha) : null, tax = modulo === "facturas" ? cambios(m, {}, draft) : null;
  return (
    <Hoja title={ficha ? ficha.nombre : txt("Añadir {elemento}", { elemento: txtDato(m.uno) })} onClose={leave}>
      {m.ojo && <p className="fi-note">{txtDato(m.ojo)}</p>}
      {(tel || mail) && <div className="pz-wrap">{tel && <a className="pz-second" href={`tel:${tel.replace(/[^+\d]/g, "")}`}><Phone size={16} /> {" "}{txt("Llamar")}</a>}{mail && <a className="pz-second" href={`mailto:${mail}`}><Mail size={16} /> {" "}{txt("Escribir")}</a>}</div>}
      {ficha && !ficha.archivada && <Extras m={m} ficha={ficha} dirige={dirige} locked={locked} dirty={dirty} busy={busy} tel={tel} mail={mail} onDone={() => void run(async () => onSaved(await changeFicha(modulo, ficha, hecho(modulo, ficha))))} onSaved={(f) => { onSaved(f, true); setBusy(false); }} run={run} />}
      {after && onNext && <button type="button" className="pz-second" onClick={() => onNext(after)}>{after.texto} <ArrowRight size={16} /></button>}
      {locked && <p className="pz-quiet">{txt("Ya está decidido.")}{" "}{m.tras?.[from] ? txt("Puedes pasarlo a {estados}.", { estados: m.tras[from]!.map((s) => `«${txtDato(s)}»`).join(txt(" o ")) }) : txt("Solo puede cambiarlo quien dirige.")}</p>}
      <form className="fi-form" onSubmit={(e) => { e.preventDefault(); if (name.trim() && !busy) save(); }}>
        <fieldset disabled={busy || locked}><label className="pz-field"><span>{txtDato(m.titulo)}</span><input value={name} maxLength={160} onChange={(e) => setName(e.target.value)} required /></label></fieldset>
        <div className="pz-field"><span>{txt("Estado")}</span><div className="pz-wrap" role="group" aria-label={txt("Estado")}>{m.estados.map((s) => <button key={s} type="button" className="pz-second" aria-pressed={state === s} disabled={busy || !puede(m, dirige, from, s)} onClick={() => setState(s)}>{txtDato(s)}</button>)}</div>{!dirige && m.decide.length > 0 && <small className="pz-quiet">{txt("Lo aprueba quien dirige.")}</small>}</div>
        <fieldset disabled={busy || locked}>{m.campos.map((c) => { const value = draft[c.id] ?? "", set = (v: string) => setDraft((d) => ({ ...d, [c.id]: v })), options = c.tipo === "cliente" ? clientes.map((x) => [x.id, x.nombre] as const) : c.opciones?.map((x) => [x, txtDato(x)] as const);
          return <label className="pz-field" key={c.id}><span>{txtDato(c.nombre)}{c.tipo === "euros" ? " (€)" : ""}</span>{options ? <select value={value} onChange={(e) => set(e.target.value)}><option value="">{txt("Sin elegir")}</option>{value && !options.some(([k]) => k === value) && <option value={value}>{txt("Ya no está")}</option>}{options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
            : c.tipo === "largo" ? <textarea rows={3} maxLength={4000} value={value} onChange={(e) => set(e.target.value)} /> : <input {...INPUT[c.tipo]} maxLength={300} value={value} onChange={(e) => set(e.target.value)} />}</label>; })}</fieldset>
        {tax && "datos" in tax && <p className="pz-quiet">{txt("Total:")}{" "}<b>{euros(impuestos(tax.datos as Ficha["datos"]).total)}</b></p>}
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        <button type="submit" className="pz-main" disabled={busy || !name.trim() || (Boolean(ficha) && !dirty)}>{busy ? txt("Guardando…") : txt("Guardar")}</button>
      </form>
      {ficha && <><div className="pz-wrap">{(dirige || ficha.mia) && <button type="button" className="pz-second" disabled={busy} onClick={() => void run(async () => onSaved(await changeFicha(modulo, ficha, { archivada: !ficha.archivada })))}>{ficha.archivada ? <><RotateCcw size={16} /> {" "}{txt("Recuperar")}</> : <><Archive size={16} /> {" "}{txt("Archivar")}</>}</button>}{dirige && ficha.archivada && <button type="button" className="pz-second" data-danger disabled={busy} onClick={() => setAsk("borrar")}><Trash2 size={16} /> {" "}{txt("Borrar para siempre")}</button>}</div>
        <details className="fi-past"><summary>{txt("Qué ha pasado")}</summary><ol>{[...ficha.historial].reverse().map((h, i) => <li key={i}><b>{h.que}</b>{h.detalle?.map((d) => { const c = m.campos.find((x) => x.id === d.dato); return c && <p key={d.dato} className="pz-quiet">{c.nombre}: {escrito(c, d.antes ?? undefined, new Map(clientes.map((x) => [x.id, x.nombre]))) || txt("vacío")} → {escrito(c, d.ahora ?? undefined, new Map(clientes.map((x) => [x.id, x.nombre]))) || txt("vacío")}</p>; })}<small>{h.quien} · {new Date(h.cuando).toLocaleString(local(), { dateStyle: "medium", timeStyle: "short" })}</small></li>)}</ol></details></>}
    </Hoja>
  );
}
