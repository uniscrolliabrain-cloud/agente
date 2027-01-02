// PROYECTOS_V1 - la lista de proyectos: los que están en marcha, los terminados y las oportunidades. Desde aquí se crea uno, vacío o pegando una lista.
import { txt, txtN } from "../../i18n";
import { useCallback, useEffect, useState } from "react";
import { FolderKanban, Search } from "lucide-react";
import { captureSession } from "../../api/client";
import { createFolder } from "../../api/espacio";
import { listaProyectos, mueve, nuevoProyecto, pedidosDe, ponPreparado, trae, type ListaProyectos, type ResumenProyecto } from "../../api/proyectos";
import type { PedidoPermiso } from "../../api/archivos";
import { hacer } from "../../api/sala";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { useAppBridge } from "../../lib/app-bridge";
import { deTexto } from "../../../../../packages/domain/src/patrimonio/proyecto";
import LeadShelf from "../cartera-v1/LeadShelf";
import { Pedidos } from "../permisos-v1/Permisos";
import Acciones from "../piel-v1/Acciones";
import { said } from "../piel-v1/Pedir";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import Proyecto from "./Proyecto";
import { ambitos, useDepartamentos } from "./quien";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";
import "./proyectos.css";

type Parte = "marcha" | "terminados" | "oportunidades";
const PARTES: readonly [Parte, string][] = [["marcha", txt("En marcha")], ["terminados", txt("Terminados")], ["oportunidades", txt("Oportunidades")]];
const acabado = (p: ResumenProyecto) => ["archivada", "obsoleta", "rechazada"].includes(p.estado), llano = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();
const cuanto = (p: ResumenProyecto) => p.total ? txt("{hechas} de {total} hechas", { hechas: p.hechas, total: p.total }) : txt("Sin tareas todavía");

export default function Proyectos() {
  const bridge = useAppBridge(), [session] = useState(captureSession), pedido = bridge?.target?.view === "projects" ? bridge.target.id : null;
  const [abierto, setAbierto] = useState<string | null>(pedido), [parte, setParte] = useState<Parte>("marcha"), [busca, setBusca] = useState(""), [crea, setCrea] = useState(false);
  const [v, setV] = useState<ListaProyectos | null>(null), [pedidos, setPedidos] = useState<PedidoPermiso[]>([]), [mal, setMal] = useState(""), [ocupado, setOcupado] = useState("");
  const lee = useCallback(async (signal?: AbortSignal) => {
    try { const r = await listaProyectos(signal); if (signal?.aborted || !session.isCurrent()) return; setV(r); setMal(""); const x = await pedidosDe(null); if (!signal?.aborted && session.isCurrent()) setPedidos(x); }
    catch (e) { if (!signal?.aborted && session.isCurrent()) setMal(said(e)); }
  }, [session]);
  useEffect(() => { const c = new AbortController(); if (!abierto) void lee(c.signal); return () => c.abort(); }, [lee, abierto]);
  useEffect(() => { if (pedido) setAbierto(pedido); }, [pedido]);
  useLiveRefresh(() => { if (!abierto && !crea) void lee(); });
  if (!session.isCurrent()) return null;
  if (abierto) return <Proyecto key={abierto} id={abierto} onBack={() => setAbierto(null)} onOtro={setAbierto} />;

  const pon = async (clave: string, haz: () => Promise<{ id: string }>, abre: boolean) => { setOcupado(clave); setMal(""); try { const p = await haz(); if (abre) setAbierto(p.id); else await lee(); } catch (e) { setMal(said(e)); } finally { setOcupado(""); } };
  const suyos = (v?.proyectos ?? []).filter((p) => acabado(p) === (parte === "terminados")), salen = suyos.filter((p) => llano(`${p.nombre} ${p.texto}`).includes(llano(busca.trim())));
  return (
    <Pantalla className="es-root">
      <Cabecera title={txt("Proyectos")} star onBack={() => bridge?.go("apps")} action={null} />
      <Abajo><nav className="es-tabs" aria-label={txt("Qué ver")}>{PARTES.map(([id, name]) => <button key={id} type="button" aria-current={parte === id ? "page" : undefined} onClick={() => setParte(id)}>{name}</button>)}</nav></Abajo>
      <div className="es-body">
        {(parte === "oportunidades" || suyos.length > 5) && <label className="es-search"><Search size={18} aria-hidden="true" /><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={parte === "oportunidades" ? txt("Buscar una oportunidad") : txt("Buscar un proyecto")} aria-label={txt("Buscar")} /></label>}
        {mal && <p className="pz-error" role="alert">{mal} <button type="button" onClick={() => void lee()}><u>{txt("Probar otra vez")}</u></button></p>}
        {parte === "oportunidades" ? <LeadShelf query={busca} /> : !v ? !mal && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p> : <>
          {parte === "marcha" && <Pedidos pedidos={pedidos} onCambio={(xs) => setPedidos(xs.filter((x) => x.op === "persona"))} />}
          {parte === "marcha" && v.preparados.map((x) => <section key={x.clave} className="py-listo"><div><b>{x.nombre}</b><p>{txt("Ya está escrito, con {n} tarjetas. Ponlo y cámbialo a tu gusto.", { n: x.tarjetas })}</p></div><button type="button" className="pz-main" disabled={Boolean(ocupado)} onClick={() => void pon(x.clave, () => ponPreparado(x.clave), true)}>{ocupado === x.clave ? txt("Poniéndolo…") : txt("Poner este proyecto")}</button></section>)}
          {salen.map((p) => <div className="es-row" key={p.id}><button type="button" onClick={() => setAbierto(p.id)}><span className="es-icon"><FolderKanban size={20} /></span><span><b className="cu-two">{p.nombre}</b><small>{cuanto(p)}{p.toca && parte === "marcha" ? ` · ${txt("Ahora: {toca}", { toca: p.toca })}` : ""}</small>{p.total > 0 && <progress className="py-barra" max={p.total} value={p.hechas} aria-label={cuanto(p)} />}</span></button></div>)}
          {!salen.length && (suyos.length ? <p className="pz-quiet">{txt("No encuentro nada con eso.")}</p> : parte === "terminados" ? <div className="pz-empty"><p>{txt("Aún no hay proyectos terminados.")}</p></div> : !v.preparados.length && <div className="pz-empty"><h2>{txt("Tu primer proyecto")}</h2><p>{txt("Junta en un sitio sus tareas, documentos, decisiones y aplicaciones.")}</p><button type="button" className="pz-main" onClick={() => setCrea(true)}>{txt("Nuevo proyecto")}</button></div>)}
          {parte === "marcha" && v.antiguos.length > 0 && <section className="cu-group"><h2 className="cu-title">{txt("De la versión anterior")}<small>{v.antiguos.length}</small></h2>{v.antiguos.map((p) => <div className="es-row py-viejo" key={p.id}><span><b className="cu-two">{p.nombre}</b><small>{txt("Al traerlo, sus pasos pasan a ser tareas")}</small></span><button type="button" className="pz-second" disabled={Boolean(ocupado)} onClick={() => void pon(p.id, () => trae(p.id), false)}>{ocupado === p.id ? txt("Trayendo…") : txt("Traer")}</button></div>)}</section>}
        </>}
      </div>
      {parte !== "oportunidades" && v && <Acciones nombre="tus proyectos" crear={{ dice: txt("Nuevo proyecto"), haz: () => setCrea(true) }} cosas={salen.map((p) => ({ id: p.id, nombre: p.nombre, detalle: cuanto(p) }))}
        borrar={{ dice: txt("A la papelera"), aviso: () => txt("Se puede recuperar en Patrimonio › Sala › Conocimiento › Papelera. Sus tareas no se borran."), haz: async (id) => { await hacer("papelera", { id }); await lee(); } }}
        enviar={(id) => { const p = v.proyectos.find((x) => x.id === id)!; return { titulo: p.nombre, texto: txt("Proyecto «{nombre}». {cuanto}.{toca}", { nombre: p.nombre, cuanto: cuanto(p), toca: p.toca ? ` Ahora: ${p.toca}.` : "" }) }; }} />}
      {crea && <Nuevo onClose={() => setCrea(false)} onHecho={(id) => { setCrea(false); setParte("marcha"); setBusca(""); setAbierto(id); }} />}
    </Pantalla>
  );
}

function Nuevo({ onClose, onHecho }: { onClose: () => void; onHecho: (id: string) => void }) {
  const [id] = useState(() => crypto.randomUUID()), [nombre, setNombre] = useState(""), [texto, setTexto] = useState(""), [lista, setLista] = useState(""), [ve, setVe] = useState(0), [carpeta, setCarpeta] = useState(true), [ocupado, setOcupado] = useState(false), [mal, setMal] = useState(""), opciones = ambitos(useDepartamentos()), salen = lista.trim() ? deTexto(lista).apuntes.length : 0;
  const guarda = async () => {
    if (ocupado || !nombre.trim()) return; setOcupado(true); setMal("");
    try { await nuevoProyecto({ id, nombre: nombre.trim(), ...(texto.trim() ? { texto: texto.trim() } : {}), ...(lista.trim() ? { contenido: lista } : {}), ambito: opciones[ve]![1] }); }
    catch (e) { setMal(said(e)); setOcupado(false); return; }
    // El proyecto ya está. Si la carpeta falla, se puede crear después desde Documentos.
    if (carpeta) try { const c = await createFolder(nombre.trim().slice(0, 100), null); await mueve(id, `archivo:drive:${c.id}`, "Documentos"); } catch { /* se ofrece dentro */ }
    onHecho(id);
  };
  return (
    <Hoja title={txt("Nuevo proyecto")} onClose={onClose}>
      <form className="cu-part" onSubmit={(e) => { e.preventDefault(); void guarda(); }}>
        <label className="pz-field"><span>{txt("Nombre")}</span><input value={nombre} maxLength={200} onChange={(e) => setNombre(e.target.value)} required /></label>
        <label className="pz-field"><span>{txt("De qué va")}</span><textarea rows={3} maxLength={4000} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
        <label className="pz-field"><span>{txt("¿Ya tienes una lista? Pégala aquí")}</span><textarea rows={4} maxLength={200_000} value={lista} placeholder={txt("- Llamar al proveedor\n- Fallo: no se abre la web")} onChange={(e) => setLista(e.target.value)} /></label>
        {lista.trim() && <p className="pz-quiet" role="status">{salen ? txtN(salen, "Saldrá {n} tarjeta.", "Saldrán {n} tarjetas.") : txt("Pon cada cosa en su línea, con un guion delante.")}</p>}
        <label className="pz-field"><span>{txt("Quién lo ve")}</span><select value={ve} onChange={(e) => setVe(Number(e.target.value))}>{opciones.map(([t], i) => <option key={i} value={i}>{t}</option>)}</select></label>
        <label className="py-si"><input type="checkbox" checked={carpeta} onChange={(e) => setCarpeta(e.target.checked)} />{txt("Crear su carpeta en Drive")}</label>
        {mal && <p className="pz-error" role="alert">{mal}</p>}
        <button type="submit" className="pz-main" disabled={ocupado || !nombre.trim()}>{ocupado ? txt("Creando…") : txt("Crear proyecto")}</button>
      </form>
    </Hoja>
  );
}
