// VISTAS_V1 - las pantallas del dinero: el IVA del trimestre, la curva de la caja, quién te debe y en qué se va.
import { useId, useState, type PointerEvent } from "react";
import { Check, ChevronLeft, ChevronRight, MessageCircle, X } from "lucide-react";
import { MODULOS } from "@agente/domain/fichas";
import { antiguedad, caja, corto, cuando, fecha, gastos, HOY, iva, num, otroTrimestre, porFecha, tramo, trimestreDe } from "./vistas";
import { Aviso, Bloque, Nada, type VistaProps } from "./VistaPiezas";
import { euros, impuestos, internacional, mensaje, puede } from "./modelo";

const TRI = ["enero a marzo", "abril a junio", "julio a septiembre", "octubre a diciembre"];
export function Facturas({ items, names, dirige, busy, onOpen, onState }: VistaProps) {
  const now = trimestreDe(HOY()), [id, setId] = useState(now), [lado, setLado] = useState<"Emitida" | "Recibida">("Emitida"), t = iva(items, id), open = items.filter((f) => f.estado === "Pendiente" && f.datos.tipo === lado).sort(porFecha("vence")), max = Math.max(t.cobrado, t.pagado, 1), drafts = items.filter((f) => f.estado === "Borrador" || (f.estado === "Pendiente" && !f.datos.tipo));
  return <>
    <section className="vi-iva" aria-label="IVA del trimestre">
      <header><button type="button" aria-label="Trimestre anterior" onClick={() => setId(otroTrimestre(id, -1))}><ChevronLeft size={20} /></button><span><b>IVA · {id.slice(5)}.º trimestre</b><small>{TRI[Number(id.slice(5)) - 1]} de {id.slice(0, 4)}</small></span><button type="button" aria-label="Trimestre siguiente" disabled={id >= now} onClick={() => setId(otroTrimestre(id, 1))}><ChevronRight size={20} /></button></header>
      <strong>{euros(Math.abs(t.resultado))}</strong><p>{!t.facturas ? "No hay facturas con fecha en estos meses." : t.resultado > 0 ? "saldría a pagar" : t.resultado < 0 ? "saldría a tu favor" : "sale a cero"}</p>
      <dl>{([["Has cobrado", t.cobrado], ["Has pagado", t.pagado]] as const).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{euros(value)}</dd><i style={{ width: `${Math.max(0, value) / max * 100}%` }} /></div>)}</dl>
      {t.retenido > 0 && <p>Te han retenido {euros(t.retenido)} de IRPF.</p>}
      <p>Cuenta como si todo el IVA pagado se pudiera descontar.{t.sinFecha ? ` Faltan ${t.sinFecha} sin fecha.` : ""}</p>
    </section>
    <div className="vi-dos" role="group" aria-label="Qué facturas">{(["Emitida", "Recibida"] as const).map((k) => { const own = items.filter((f) => f.estado === "Pendiente" && f.datos.tipo === k); return <button key={k} type="button" aria-pressed={lado === k} onClick={() => setLado(k)}><small>{k === "Emitida" ? "Te deben" : "Debes"}</small><b>{euros(own.reduce((n, f) => n + impuestos(f.datos).total, 0))}</b></button>; })}</div>
    {open.map((f) => { const v = fecha(f, "vence"), late = v !== null && v < HOY(); return <article className="vi-factura" key={f.id} data-tarde={late || undefined}><button type="button" onClick={() => onOpen(f)}><small>{[f.datos.numero && `N.º ${f.datos.numero}`, names.get(String(f.datos.cliente)) ?? f.datos.proveedor].filter(Boolean).join(" · ") || "Sin número"}</small><b>{f.nombre}</b><span>{v ? late ? <Aviso>{lado === "Emitida" ? "Debía estar cobrada" : "Debía estar pagada"} {cuando(v)}</Aviso> : `Vence ${cuando(v)}` : "Sin fecha de pago"}</span></button><div><strong>{euros(impuestos(f.datos).total)}</strong>{puede(MODULOS.facturas, dirige, f.estado, "Pagada") && <button type="button" className="pz-second" disabled={busy} onClick={() => onState(f, "Pagada")}><Check size={16} /> Pagada</button>}</div></article>; })}
    {!open.length && <Nada>{lado === "Emitida" ? "Nadie te debe ninguna factura." : "No debes ninguna factura."}</Nada>}
    {drafts.length > 0 && <Bloque title="Sin terminar">{drafts.map((f) => <button key={f.id} type="button" className="vi-linea" onClick={() => onOpen(f)}><b>{f.nombre}</b><small>{f.datos.tipo ? "Borrador" : "¿Es tuya o de un proveedor?"}</small></button>)}</Bloque>}
  </>;
}

const W = 340, H = 150;
export function Tesoreria({ items, dirige, busy, onOpen, onState }: VistaProps) {
  const { puntos, peor, sinFecha } = caja(items), [at, setAt] = useState<number | null>(null), fill = useId(), next = items.filter((f) => f.estado === "Previsto").sort(porFecha("fecha")), end = puntos.at(-1)!, start = Date.parse(puntos[0]!.dia), span = Math.max(1, Date.parse(end.dia) - start);
  const lo = Math.min(0, ...puntos.map((p) => p.saldo)), hi = Math.max(1, ...puntos.map((p) => p.saldo)), x = (d: string) => 6 + (Date.parse(d) - start) / span * (W - 12), y = (n: number) => 10 + (hi - n) / (hi - lo) * (H - 20);
  const path = puntos.map((p, i) => i ? `H${x(p.dia)}V${y(p.saldo)}` : `M${x(p.dia)} ${y(p.saldo)}`).join(""), pick = puntos[at ?? 0]!;
  const near = (e: PointerEvent<SVGSVGElement>) => { const box = e.currentTarget.getBoundingClientRect(), px = (e.clientX - box.left) / box.width * W; setAt(puntos.reduce((best, p, i) => Math.abs(x(p.dia) - px) < Math.abs(x(puntos[best]!.dia) - px) ? i : best, 0)); };
  return <>
    <section className="vi-caja" aria-label="Cómo va el dinero">
      <small>{at === null ? "Tienes hoy" : corto(pick.dia)}</small><strong data-minus={pick.saldo < 0 || undefined}>{euros(pick.saldo)}</strong><p>{at === null ? puntos.length > 1 ? `El ${corto(end.dia)} tendrías ${euros(end.saldo)}` : "Apunta lo que viene para ver la curva." : pick.que.join(", ")}</p>
      {puntos.length > 1 && <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`De ${euros(puntos[0]!.saldo)} hoy a ${euros(end.saldo)} el ${corto(end.dia)}. Debajo está la lista.`} onPointerDown={near} onPointerMove={(e) => { if (e.buttons || e.pointerType === "mouse") near(e); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setAt(null); }}>
        <defs><linearGradient id={fill} x2="0" y2="1"><stop stopColor="var(--pz-violet)" stopOpacity=".28" /><stop offset="1" stopColor="var(--pz-violet)" stopOpacity="0" /></linearGradient></defs>
        <path d={`${path}V${y(0)}H${x(puntos[0]!.dia)}Z`} fill={`url(#${fill})`} /><line x1="0" x2={W} y1={y(0)} y2={y(0)} /><path d={path} className="vi-curva" />{at !== null && <line className="vi-aqui" x1={x(pick.dia)} x2={x(pick.dia)} y1="0" y2={H} />}
        {puntos.map((p, i) => <circle key={p.dia + i} cx={x(p.dia)} cy={y(p.saldo)} r={i === (at ?? 0) ? 6 : 4} />)}</svg>}
      {puntos.length > 1 && <div className="vi-ejes"><span>hoy</span><span>{corto(end.dia)}</span></div>}
      {peor.saldo < 0 && <Aviso>El {corto(peor.dia)} te faltarían {euros(-peor.saldo)}</Aviso>}{sinFecha > 0 && <p>Hay {sinFecha} sin fecha que no {sinFecha === 1 ? "cuenta" : "cuentan"} aquí.</p>}
    </section>
    <Bloque title="Lo que viene">{next.map((f) => { const d = fecha(f, "fecha"), out = f.datos.tipo === "Sale"; return <div className="vi-mov" key={f.id}><time>{d ? <><b>{d.slice(8)}</b>{new Date(`${d}T12:00`).toLocaleDateString("es-ES", { month: "short" })}</> : "—"}</time><button type="button" onClick={() => onOpen(f)}><b>{f.nombre}</b><small>{d ? d < HOY() ? "¿Ya está hecho?" : cuando(d) : "Sin fecha"}</small></button><strong data-sale={out || undefined}>{out ? "−" : "+"}{euros(num(f.datos.importe))}</strong>{puede(MODULOS.tesoreria, dirige, f.estado, "Hecho") && <button type="button" className="vi-ok" aria-label={`${f.nombre} ya está hecho`} disabled={busy} onClick={() => onState(f, "Hecho")}><Check size={18} /></button>}</div>; })}{!next.length && <Nada>No hay nada previsto.</Nada>}</Bloque>
  </>;
}

export function Cobros({ items, clientes, dirige, busy, onOpen, onState }: VistaProps) {
  const [sel, setSel] = useState<number | null>(null), open = items.filter((f) => ["Pendiente", "Reclamado"].includes(f.estado)), bars = antiguedad(open), max = Math.max(1, ...bars.map((b) => b.euros)), shown = open.filter((f) => sel === null || tramo(f) === sel).sort(porFecha("vence"));
  const groups = [...new Set(shown.map((f) => String(f.datos.cliente ?? "")))].map((id) => ({ id, who: clientes.find((c) => c.id === id), list: shown.filter((f) => String(f.datos.cliente ?? "") === id) }));
  return <>
    <section className="vi-deben" aria-label="Cuánto te deben, por retraso"><small>Te deben</small><strong>{euros(bars.reduce((n, b) => n + b.euros, 0))}</strong>
      {bars.map((b, i) => <button key={b.nombre} type="button" aria-pressed={sel === i} disabled={!b.cuantos} onClick={() => setSel(sel === i ? null : i)}><span>{b.nombre}</span><i><u data-nivel={i} style={{ width: `${b.euros / max * 100}%` }} /></i><b>{euros(b.euros)}</b></button>)}</section>
    {groups.map(({ id, who, list }) => <section className="vi-persona" key={id || "sin"}><header><span aria-hidden="true">{(who?.nombre ?? "?").charAt(0)}</span><b>{who?.nombre ?? "Sin cliente puesto"}</b><strong>{euros(list.reduce((n, f) => n + num(f.datos.importe), 0))}</strong></header>
      {list.map((f) => { const v = fecha(f, "vence"), text = mensaje(MODULOS.cobros, f); return <div key={f.id} className="vi-deuda"><button type="button" onClick={() => onOpen(f)}><b>{f.nombre}</b><small>{euros(num(f.datos.importe))} · {v ? v < HOY() ? `venció ${cuando(v)}` : `vence ${cuando(v)}` : "sin fecha"}{f.estado === "Reclamado" ? " · ya se lo recordaste" : ""}</small></button><div className="pz-wrap">
        {who?.telefono && text && <a className="pz-second" target="_blank" rel="noreferrer" href={`https://wa.me/${internacional(who.telefono)}?text=${encodeURIComponent(text)}`}><MessageCircle size={16} /> Recordar</a>}
        {f.estado === "Pendiente" && <button type="button" className="pz-second" disabled={busy} onClick={() => onState(f, "Reclamado")}>Ya se lo dije</button>}{puede(MODULOS.cobros, dirige, f.estado, "Cobrado") && <button type="button" className="pz-second" disabled={busy} onClick={() => onState(f, "Cobrado")}><Check size={16} /> Cobrado</button>}</div></div>; })}</section>)}
    {!open.length && <Nada>Nadie te debe nada.</Nada>}
  </>;
}

const mes = (id: string, month: "short" | "long") => new Date(`${id}-15T12:00`).toLocaleDateString("es-ES", { month });
export function Gastos({ items, dirige, busy, onOpen, onState }: VistaProps) {
  const [id, setId] = useState(HOY().slice(0, 7)), [tipo, setTipo] = useState(""), g = gastos(items, id), last = gastos(items, HOY().slice(0, 7)).meses, max = Math.max(1, ...last.map((m) => m.euros)), top = Math.max(1, ...g.tipos.map((t) => t.euros)), wait = items.filter((f) => f.estado === "Por revisar"), list = g.items.filter((f) => !tipo || String(f.datos.tipo ?? "Otros") === tipo);
  return <>
    <section className="vi-gasto"><small>Gastado en {mes(id, "long")}</small><strong>{euros(g.total)}</strong>
      <div className="vi-meses" role="group" aria-label="Elige el mes">{last.map((m) => <button key={m.mes} type="button" aria-pressed={m.mes === id} aria-label={`${mes(m.mes, "long")}: ${euros(m.euros)}`} onClick={() => { setId(m.mes); setTipo(""); }}><i><u style={{ height: `${Math.max(m.euros ? 6 : 2, m.euros / max * 100)}%` }} /></i>{mes(m.mes, "short")}</button>)}</div></section>
    {g.tipos.length > 0 && <Bloque title="En qué se va"><div className="vi-tipos">{g.tipos.map((t) => <button key={t.tipo} type="button" aria-pressed={tipo === t.tipo} onClick={() => setTipo(tipo === t.tipo ? "" : t.tipo)}><span>{t.tipo}</span><b>{euros(t.euros)}</b><i><u style={{ width: `${t.euros / top * 100}%` }} /></i></button>)}</div></Bloque>}
    {wait.length > 0 && <Bloque title={dirige ? "Te toca decidir" : "Esperando a que lo miren"}>{wait.map((f) => <article key={f.id} className="vi-ticket"><button type="button" onClick={() => onOpen(f)}><small>{[f.datos.tipo, f.datos.donde, fecha(f, "fecha") && corto(fecha(f, "fecha")!)].filter(Boolean).join(" · ")}</small><b>{f.nombre}</b><strong>{euros(num(f.datos.importe))}</strong></button>{dirige && <footer><button type="button" disabled={busy} onClick={() => onState(f, "Rechazado")}><X size={18} /> No</button><button type="button" disabled={busy} onClick={() => onState(f, "Aprobado")}><Check size={18} /> Vale</button></footer>}</article>)}</Bloque>}
    <Bloque title={tipo || "Los de este mes"}>{list.map((f) => <button key={f.id} type="button" className="vi-linea" onClick={() => onOpen(f)}><b>{f.nombre}</b><small>{f.estado}</small><strong>{euros(num(f.datos.importe))}</strong></button>)}{!list.length && <Nada>Ningún gasto este mes.</Nada>}</Bloque>
  </>;
}
