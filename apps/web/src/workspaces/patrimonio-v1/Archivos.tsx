// PATRIMONIO_V1 - todos los archivos: por tipo, en lista o en cuadrícula, ordenados y con buscador a pantalla completa.
import { useEffect, useMemo, useRef, useState } from "react";
import { txt } from "../../i18n";
import { ArrowDown, ArrowUp, Check, LayoutGrid, List, MoreVertical, RefreshCw, Search, ShieldCheck, Upload, X } from "lucide-react";
import { COLLECTIONS } from "../../api/mediateca";
import { BrandMark } from "../../components/BrandMark";
import { useAppBridge } from "../../lib/app-bridge";
import { Hoja, Pantalla } from "../piel-v1/Piel";
import Permisos from "../permisos-v1/Permisos";
import { busca, cuantos, cumple, ordena, ORDENES, TIPOS, type Filtro, type Orden, type Pieza, type Tipo } from "./modelo";
import AccionesPiezas from "./AccionesPiezas";
import { Cabeza, Dibujo, Ficha, medida, Pestanas, Tarjeta } from "./piezas";

const PARTES: readonly (readonly [Tipo | "total", string])[] = [["total", "Total"], ...TIPOS];
const TROZO = 60;
let rejilla = false;

export default function Archivos({ piezas, cargando, aviso, inicio, onBack, onRefrescar, onTaller }: { piezas: readonly Pieza[]; cargando: boolean; aviso: string; inicio: Filtro; onBack: () => void; onRefrescar: () => void; onTaller: (p: Pieza) => void }) {
  const bridge = useAppBridge(), [filtro, setFiltro] = useState(inicio), [cuadros, setCuadros] = useState(rejilla), [orden, setOrden] = useState<Orden>("fecha"), [baja, setBaja] = useState(true);
  const [hoja, setHoja] = useState<"orden" | "mas" | "permisos" | null>(null), [abierta, setAbierta] = useState<Pieza | null>(null), [buscando, setBuscando] = useState(false), [tope, setTope] = useState(TROZO);
  const lista = useMemo(() => ordena(piezas.filter((p) => cumple(p, filtro)), orden, baja), [piezas, filtro, orden, baja]);
  useEffect(() => setTope(TROZO), [filtro, orden, baja]);
  const grupo = filtro.etiqueta ? `#${filtro.etiqueta}` : filtro.compartidas ? txt("Compartido") : filtro.coleccion ? COLLECTIONS.find((c) => c.id === filtro.coleccion)?.label ?? filtro.coleccion : "";
  if (buscando) return <><Buscador piezas={piezas} onAbrir={setAbierta} onClose={() => setBuscando(false)} />{abierta && <Ficha pieza={abierta} onClose={() => setAbierta(null)} onTaller={onTaller} />}</>;
  return (
    <Pantalla className="es-root pt-root">
      <Cabeza titulo="Archivos" onBack={onBack}>
        <button type="button" className="pz-round" aria-label={txt("Buscar")} onClick={() => setBuscando(true)}><Search size={20} /></button>
        <button type="button" className="pz-round" aria-label={cuadros ? txt("Ver en lista") : txt("Ver en cuadrícula")} onClick={() => { rejilla = !cuadros; setCuadros(rejilla); }}>{cuadros ? <List size={20} /> : <LayoutGrid size={20} />}</button>
        <button type="button" className="pz-round" aria-label={txt("Más opciones")} onClick={() => setHoja("mas")}><MoreVertical size={20} /></button>
      </Cabeza>
      <Pestanas nombre={txt("Tipos de archivo")} todas={PARTES} abierta={filtro.tipo ?? "total"} onAbrir={(t) => setFiltro(({ tipo: _antes, ...resto }) => t === "total" ? resto : { ...resto, tipo: t })} />
      <div className="pt-body">
        <div className="pt-orden">
          <span role="status">{cargando ? txt("Abriendo…") : txt("{total} en total", { total: cuantos(lista.length) })}</span>
          <button type="button" onClick={() => setHoja("orden")}>{ORDENES.find(([id]) => id === orden)![1]}</button>
          <button type="button" className="pt-sentido" aria-label={baja ? txt("De mayor a menor. Cambiar") : txt("De menor a mayor. Cambiar")} onClick={() => setBaja(!baja)}>{baja ? <ArrowDown size={18} /> : <ArrowUp size={18} />}</button>
        </div>
        {grupo && <button type="button" className="pt-chip" onClick={() => setFiltro(filtro.tipo ? { tipo: filtro.tipo } : {})}>{grupo}<X size={15} aria-label={txt("Quitar")} /></button>}
        {aviso && <p className="pz-error" role="alert">{aviso}</p>}
        {cuadros
          ? <div className="pt-cuadros">{lista.slice(0, tope).map((p) => <button key={p.clave} type="button" onClick={() => setAbierta(p)}><Dibujo pieza={p} /><b>{p.nombre}</b><small>{medida(p)}</small></button>)}</div>
          : <div className="pt-lista">{lista.slice(0, tope).map((p) => <Tarjeta key={p.clave} pieza={p} onAbrir={setAbierta} />)}</div>}
        {lista.length > tope && <button type="button" className="pz-second pt-mas" onClick={() => setTope(tope + TROZO)}>{txt("Ver más")}</button>}
        {!cargando && !lista.length && !aviso && <div className="pz-empty"><BrandMark size={64} casa /><p>{piezas.length ? txt("No hay nada de este tipo.") : txt("Aún no hay archivos. Lo que subas a Drive o a Conocimiento saldrá aquí.")}</p></div>}
      </div>
      <AccionesPiezas piezas={lista} crear={{ dice: txt("Subir a Drive"), haz: () => bridge?.go("drive") }} onEditar={setAbierta} onCambio={onRefrescar} />
      {hoja === "orden" && <Hoja title={txt("Ordenar por")} onClose={() => setHoja(null)}><div className="es-menu">{ORDENES.map(([id, t]) => <button key={id} type="button" aria-pressed={orden === id} onClick={() => { setOrden(id); setBaja(id !== "nombre"); setHoja(null); }}><span className="pt-marca">{orden === id && <Check size={20} />}</span>{t}</button>)}</div></Hoja>}
      {hoja === "mas" && <Hoja title={txt("Archivos")} onClose={() => setHoja(null)}><div className="es-menu">
        <button type="button" onClick={() => { setHoja(null); bridge?.go("drive"); }}><Upload size={20} />{txt("Subir archivos en Drive")}</button>
        <button type="button" onClick={() => { setHoja(null); onRefrescar(); }}><RefreshCw size={20} />{txt("Actualizar")}</button>
        <button type="button" onClick={() => setHoja("permisos")}><ShieldCheck size={20} />{txt("Permisos de los agentes")}</button>
      </div><p className="pz-quiet">{txt("Aquí están los 50 últimos archivos de tu Drive y todo lo de Conocimiento.")}</p></Hoja>}
      {hoja === "permisos" && <Permisos en={filtro.coleccion ? `coleccion:${filtro.coleccion}` : "todo"} titulo={txt("Se aplica a todos los archivos.")} onClose={() => setHoja(null)} />}
      {abierta && <Ficha pieza={abierta} onClose={() => setAbierta(null)} onTaller={onTaller} />}
    </Pantalla>
  );
}
function Buscador({ piezas, onAbrir, onClose }: { piezas: readonly Pieza[]; onAbrir: (p: Pieza) => void; onClose: () => void }) {
  const [texto, setTexto] = useState(""), campo = useRef<HTMLInputElement>(null), halladas = useMemo(() => ordena(busca(piezas, texto), "fecha", true), [piezas, texto]);
  useEffect(() => campo.current?.focus(), []);
  return (
    <Pantalla className="es-root pt-root">
      <form className="pt-buscar" role="search" onSubmit={(e) => { e.preventDefault(); campo.current?.blur(); }}>
        <label><Search size={21} aria-hidden="true" /><input ref={campo} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={txt("Buscar")} aria-label={txt("Buscar archivos")} enterKeyHint="search" /></label>
        <button type="button" onClick={onClose}>{txt("Cancelar")}</button>
      </form>
      {texto.trim() ? <div className="pt-body"><p className="pt-orden"><span role="status">{cuantos(halladas.length)}</span></p><div className="pt-lista">{halladas.slice(0, TROZO).map((p) => <Tarjeta key={p.clave} pieza={p} onAbrir={onAbrir} />)}</div></div>
        : <div className="pt-agua" aria-hidden="true"><BrandMark size={96} casa /><span>AgntiaPro</span></div>}
    </Pantalla>
  );
}
