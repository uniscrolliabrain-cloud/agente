// Render 3D, dentro del Estudio: crear, tocar y mandar hacer piezas en 3D, tú o un agente con tu permiso.
//
// AGNTIA_RENDER_V1 - la escena es la misma para la pantalla y para el chat. Lo que hace Blender se guarda en Drive.
import { local, txt, txtDato, txtN } from "../../../i18n";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Camera, Check, Copy, Download, KeyRound, MessageSquareText, Plus, SunMedium, Trash2, Undo2 } from "lucide-react";
import { aplica, FORMAS, LUCES, MATERIALES, NOMBRE_LUZ, type Cambio3D, type Escena3D, type Nivel, type Objeto3D, type Permisos3D, type Pieza, type Portada3D, type Vista3D } from "@agente/domain/render";
import { abre3d, ajusta3d, aprueba3d, archivo3d, borra3d, cambia3d, deshaz3d, encarga3d, haz3d, nuevo3d, para3d, permisos3d, permiteAgente3d, permitePersona3d, portada3d } from "../../../api/render";
import { useTalkTo } from "../../../hooks/useTalkTo";
import Acciones from "../../piel-v1/Acciones";
import { Pedir, said } from "../../piel-v1/Pedir";
import { Cabecera, Foto, Hoja, Pantalla } from "../../piel-v1/Piel";
import { DesdeFoto, DesdePalabras } from "./Encargar";
import { FilaGpu, HojaGpu, useGpu } from "./Gpu";
import { Visor3D } from "./visor3d";
import "../../piel-v1/espacio.css";
import "../../piel-v1/cuadros.css";
import "./render3d.css";

const SABE = { palabras: false, foto: false };
/** Lo que se está haciendo, dicho para quien espera. */
const haciendo = (p: Pieza) => p.estado !== "haciendo" ? DICE[p.estado] : p.de === "palabras" ? txt("Haciéndose. Tarda unos 20 minutos") : p.de === "foto" ? txt("Haciéndose. Tarda unos 5 minutos") : DICE.haciendo;

const mayus = (t: string) => t[0]!.toUpperCase() + t.slice(1), COLORES = ["#ffffff", "#2b2433", "#8d4fe6", "#d9a93c", "#c4566f", "#3f7fbf", "#5f8a3a", "#9a6a3f", "#8a8d92"], num = (v: number) => v.toLocaleString(local(), { maximumFractionDigits: 2 });
const DICE: Record<Pieza["estado"], string> = { haciendo: txt("Haciéndose en Blender"), guardando: txt("Guardándose en Drive"), lista: txt("Lista", undefined, "pieza hecha"), parada: txt("Parada", undefined, "pieza"), fallo: txt("No ha salido") };
const viva = (p: Pieza) => p.estado === "haciendo" || p.estado === "guardando";

/** La foto de una pieza. Va con la sesión, así que se baja y se enseña desde la memoria. */
function FotoPieza({ proyecto, pieza, alt }: { proyecto: string; pieza: string; alt: string }) {
  const [url, pon] = useState("");
  useEffect(() => { const c = new AbortController(); let u = ""; archivo3d(proyecto, pieza, "foto", c.signal).then((b) => { if (!c.signal.aborted) pon(u = URL.createObjectURL(b)); }, () => undefined); return () => { c.abort(); if (u) URL.revokeObjectURL(u); }; }, [proyecto, pieza]);
  return url ? <img src={url} alt={alt} /> : null;
}

export default function Render3D({ onBack }: { onBack: () => void }) {
  const [p, setP] = useState<Portada3D | null>(null), [mal, setMal] = useState(""), [abierto, setAbierto] = useState<string | null>(null), [nombrando, setNombrando] = useState(false), [permisos, setPermisos] = useState(false), [otra, setOtra] = useState(0), { g, setG, setCerca } = useGpu(), [conGpu, setConGpu] = useState(false), pon = (si: boolean) => { setConGpu(si); setCerca(si); };
  useEffect(() => { if (abierto) return; const c = new AbortController(); portada3d(c.signal).then((x) => { setP(x); setMal(""); }, (e: unknown) => { if (!c.signal.aborted) setMal(said(e)); }); return () => c.abort(); }, [abierto, otra]);
  if (abierto) return <Proyecto key={abierto} id={abierto} sabe={p ?? SABE} onBack={() => setAbierto(null)} />;
  return (
    <Pantalla className="es-root cu-wide">
      <Cabecera title={txt("Render 3D")} eyebrow="Estudio" onBack={onBack} action={p ? <button type="button" className="pz-round" aria-label={txt("Permisos")} title={txt("Permisos")} onClick={() => setPermisos(true)}><KeyRound size={19} /></button> : null} />
      <div className="es-body">
        {mal && <div className="pz-empty"><p role="alert">{mal}</p><button type="button" className="pz-second" onClick={() => setOtra((n) => n + 1)}>{txt("Probar otra vez")}</button></div>}
        {!p && !mal && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
        {p && !p.motor && <p className="pz-error" role="status">{txt("El motor 3D está apagado. Puedes montar escenas; hacer la pieza tendrá que esperar.")}</p>}
        {p && !p.proyectos.length && <div className="pz-empty"><h2>{txt("Tu primera pieza")}</h2><p>{txt("Ponle nombre y móntala con formas, o pídesela a un agente en el chat.")}</p><button type="button" className="pz-main" onClick={() => setNombrando(true)}>{txt("Empezar")}</button></div>}
        {p && p.proyectos.length > 0 && <div className="cu-cards">{p.proyectos.map((x) => <button key={x.id} type="button" className="cu-card r3-card" onClick={() => setAbierto(x.id)}><span className="r3-foto">{x.foto ? <FotoPieza proyecto={x.id} pieza={x.foto} alt="" /> : <Box size={30} aria-hidden="true" />}</span><b>{x.nombre}</b><small>{txtN(x.objetos, "{n} objeto", "{n} objetos")}{x.mio ? x.empresa ? " " + txt("· con la empresa") : "" : " " + txt("· compartido contigo")}</small></button>)}</div>}
        {p && (p.destinos.length > 0 || g) && <section className="r3-donde"><h2 className="cu-title">{txt("Dónde se hacen")}</h2><ul>{p.destinos.filter((d) => !g || d.conectado).map((d) => <li key={d.id}><span>{d.nombre}</span><span className="cu-tag" data-warn={d.conectado ? undefined : true}>{d.conectado ? txt("Conectado") : txt("En preparación")}</span></li>)}{g && <FilaGpu g={g} abre={() => pon(true)} />}</ul></section>}
      </div>
      {p && p.proyectos.length > 0 && <Acciones nombre={txt("tus proyectos 3D")} crear={{ dice: txt("Nuevo proyecto"), haz: () => setNombrando(true) }} cosas={p.proyectos.map((x) => ({ id: x.id, nombre: x.nombre }))} editar={(id) => setAbierto(id)} borrar={{ vale: (id) => p.proyectos.find((x) => x.id === id)?.mio ?? false, haz: (id) => borra3d(id).then(() => setOtra((n) => n + 1)), aviso: (c) => txt("Se borra «{nombre}» del estudio. Las piezas que ya están en tu Drive se quedan.", { nombre: c.nombre }) }} />}
      {nombrando && <Nombre titulo="Nuevo proyecto 3D" dice="Crear" onClose={() => setNombrando(false)} haz={async (n) => { const v = await nuevo3d(n); setNombrando(false); setAbierto(v.id); }} />}
      {permisos && <Permisos onClose={() => setPermisos(false)} />}
      {conGpu && g && <HojaGpu g={g} setG={setG} onClose={() => pon(false)} />}
    </Pantalla>
  );
}

function Nombre({ titulo, dice, valor = "", onClose, haz }: { titulo: string; dice: string; valor?: string; onClose: () => void; haz: (n: string) => Promise<unknown> }) {
  const [n, pon] = useState(valor), [va, setVa] = useState(false), [mal, setMal] = useState("");
  return <Hoja title={titulo} onClose={onClose}><form className="r3-form" onSubmit={(e) => { e.preventDefault(); if (!n.trim() || va) return; setVa(true); haz(n.trim()).catch((x: unknown) => { setMal(said(x)); setVa(false); }); }}><label>{txt("Nombre")}<input value={n} onChange={(e) => pon(e.target.value)} maxLength={80} autoFocus placeholder={txt("Mesa del despacho")} /></label>{mal && <p className="pz-error" role="alert">{mal}</p>}<button type="submit" className="pz-main" disabled={!n.trim() || va}>{va ? txt("Un momento…") : dice}</button></form></Hoja>;
}

const NIVEL: Record<Nivel, string> = { nada: txt("Nada"), ver: txt("Ver"), crear: txt("Crear") };
function Permisos({ onClose }: { onClose: () => void }) {
  const [p, setP] = useState<Permisos3D | null>(null), [mal, setMal] = useState(""), [va, setVa] = useState(false);
  useEffect(() => { const c = new AbortController(); permisos3d(c.signal).then(setP, (e: unknown) => { if (!c.signal.aborted) setMal(said(e)); }); return () => c.abort(); }, []);
  const haz = (f: Promise<Permisos3D>) => { setVa(true); setMal(""); f.then(setP, (e: unknown) => setMal(said(e))).finally(() => setVa(false)); };
  return <Hoja title={txt("Permisos de Render 3D")} onClose={onClose}>
    {mal && <p className="pz-error" role="alert">{mal}</p>}{!p && !mal && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
    {p && <div className="r3-permisos"><h3>{txt("Tus agentes")}</h3><p className="pz-quiet">{txt("Lo que puede hacer cada uno cuando hablas con él. Aprobar y borrar es solo tuyo.")}</p>
      {p.agentes.map((a) => <div key={a.id} className="r3-quien"><Foto agent={a.id} name={a.nombre} /><b>{a.nombre}</b><span role="group" aria-label={txt("Permiso de {nombre}", { nombre: a.nombre })}>{(Object.keys(NIVEL) as Nivel[]).map((n) => <button key={n} type="button" aria-pressed={a.nivel === n} disabled={va} onClick={() => haz(permiteAgente3d(a.id, n))}>{NIVEL[n]}</button>)}</span></div>)}
      {p.dirige && p.personas.length > 1 && <><h3>{txt("Personas de la empresa")}</h3><p className="pz-quiet">{txt("Quién puede abrir Render 3D.")}</p>{p.personas.filter((x) => !x.siempre).map((x) => <label key={x.id} className="es-check"><input type="checkbox" checked={x.entra} disabled={va} onChange={(e) => haz(permitePersona3d(x.id, e.target.checked))} />{x.nombre}</label>)}</>}
    </div>}
  </Hoja>;
}

function Proyecto({ id, sabe, onBack }: { id: string; sabe: { palabras: boolean; foto: boolean }; onBack: () => void }) {
  const [v, setV] = useState<Vista3D | null>(null), [escena, setEscena] = useState<Escena3D | null>(null), [mal, setMal] = useState(""), [elegido, setElegido] = useState<string | null>(null), [hoja, setHoja] = useState<"" | "poner" | "ambiente" | "nombre" | "palabras" | "foto">(""), [mira, setMira] = useState<string | null>(null), [va, setVa] = useState(false), [sin3d, setSin3d] = useState(false);
  const tela = useRef<HTMLCanvasElement>(null), visor = useRef<Visor3D | null>(null), ahora = useRef<Vista3D | null>(null), cola = useRef(Promise.resolve()), faltan = useRef(0), encuadrado = useRef(false), laia = useTalkTo("laia"), vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const pon = useCallback((x: Vista3D) => { if (!vivo.current) return; ahora.current = x; setV(x); if (!faltan.current) setEscena(x.escena); }, []);
  // Los cambios van de uno en uno y se ven antes de que conteste el servidor.
  const cambia = useCallback((cambios: Cambio3D[]) => {
    setMal(""); setEscena((e) => { try { return e && aplica(e, cambios); } catch { return e; } }); faltan.current++;
    cola.current = cola.current.then(async () => { try { const x = await cambia3d(id, ahora.current!.version, cambios); faltan.current--; pon(x); } catch (e) { faltan.current = Math.max(0, faltan.current - 1); if (vivo.current) setMal(said(e)); await abre3d(id).then(pon, () => undefined); } });
  }, [id, pon]);
  const cambiaRef = useRef(cambia); cambiaRef.current = cambia;
  useEffect(() => { const c = new AbortController(); abre3d(id, c.signal).then(pon, (e: unknown) => { if (!c.signal.aborted) setMal(said(e)); }); return () => c.abort(); }, [id, pon]);
  // Lo que hace un agente desde el chat, o Blender, aparece solo.
  const hayViva = v?.piezas.some(viva) ?? false;
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === "visible" && !faltan.current) void abre3d(id).then((x) => { if (!faltan.current && x.version >= (ahora.current?.version ?? 0)) pon(x); }, () => undefined); }, hayViva ? 3_000 : 8_000); return () => clearInterval(t); }, [id, pon, hayViva]);
  const listo = escena !== null;
  useEffect(() => { if (!listo || !tela.current) return; try { visor.current = new Visor3D(tela.current, { elige: setElegido, mueve: (o, pos) => cambiaRef.current([{ hacer: "cambiar", id: o, pos }]) }); } catch (e) { console.warn("Render 3D: sin visor", e); setSin3d(true); } return () => { visor.current?.cierra(); visor.current = null; encuadrado.current = false; }; }, [listo]);
  useEffect(() => { if (!escena || !visor.current) return; visor.current.escena(escena); if (!encuadrado.current && escena.objetos.length) { encuadrado.current = true; visor.current.encuadra(escena.camara.giro, escena.camara.alto); } }, [escena, listo]);
  useEffect(() => { visor.current?.elige(elegido); }, [elegido, escena]);
  const o = escena?.objetos.find((x) => x.id === elegido), haz = (f: () => Promise<Vista3D>) => { setVa(true); setMal(""); void cola.current.then(f).then(pon, (e: unknown) => setMal(said(e))).finally(() => { if (vivo.current) setVa(false); }); };
  const anade = (forma: Objeto3D["forma"], texto?: string) => { const antes = escena?.objetos.length ?? 0; setHoja(""); if (!escena) return; const c: Cambio3D = { hacer: "poner", forma, ...(texto ? { texto } : {}) }, x = aplica(escena, [c]).objetos.at(-1)!; cambia([{ ...c, id: x.id, nombre: x.nombre }]); setElegido(x.id); if (!antes) encuadrado.current = false; };
  const crea = () => haz(async () => { const cam = visor.current?.camaraAhora; if (cam && ahora.current && (cam.giro !== ahora.current.escena.camara.giro || cam.alto !== ahora.current.escena.camara.alto)) pon(await cambia3d(id, ahora.current.version, [{ hacer: "camara", ...cam }])); return haz3d(id); });
  const ultimas = [...(v?.piezas ?? [])].reverse(), pieza = v?.piezas.find((x) => x.id === mira);
  return (
    <Pantalla className="es-root cu-wide r3-root">
      <Cabecera title={v?.nombre ?? txt("Render 3D")} eyebrow={escena ? txt("{objetos} · último cambio de {quien}", { objetos: txtN(escena.objetos.length, "{n} objeto", "{n} objetos"), quien: v?.por ?? "" }) : txt("Abriendo…")} onBack={onBack} action={<button type="button" className="pz-round" aria-label={txt("Deshacer")} title={txt("Deshacer")} disabled={!v?.atras || va} onClick={() => haz(() => deshaz3d(id, ahora.current!.version))}><Undo2 size={19} /></button>} />
      {!escena && mal && <div className="pz-empty"><p role="alert">{mal}</p></div>}
      {escena && <div className="r3-mesa">
        <div className="r3-visor">{sin3d ? <p className="pz-quiet r3-sin">{txt("Este navegador no puede enseñar 3D. Puedes seguir cambiando la escena y hacer la pieza.")}</p> : <canvas ref={tela} aria-label={txt("Escena 3D con {a}", { a: escena.objetos.map((x) => x.nombre).join(", ") || txt("nada todavía") })} role="img" />}
          {!sin3d && !escena.objetos.length && <p className="r3-vacio">{txt("Toca «Añadir» o pídeselo a un agente")}</p>}
          <button type="button" className="pz-round r3-centra" aria-label={txt("Ver todo")} title={txt("Ver todo")} onClick={() => visor.current?.encuadra()}><Box size={19} /></button></div>
        <div className="r3-lado">
          {mal && <p className="pz-error" role="alert">{mal}</p>}
          <div className="cu-filter" role="group" aria-label={txt("Objetos de la escena")}><button type="button" onClick={() => setHoja("poner")}><Plus size={17} />{txt("Añadir")}</button><button type="button" onClick={() => setHoja("ambiente")}><SunMedium size={17} />{txt("Luz")}</button>{escena.objetos.map((x) => <button key={x.id} type="button" aria-pressed={x.id === elegido} onClick={() => setElegido(x.id === elegido ? null : x.id)}><i className="r3-punto" style={{ background: x.color }} />{x.nombre}</button>)}</div>
          {o ? <Objeto key={o.id} o={o} cambia={(c) => cambia([{ hacer: "cambiar", id: o.id, ...c }])} copia={() => cambia([{ hacer: "copiar", id: o.id, veces: 1, paso: [Math.round((o.medida[0] + 0.2) * 20) / 20, 0, 0] }])} quita={() => { setElegido(null); cambia([{ hacer: "quitar", id: o.id }]); }} />
            : escena.objetos.length > 0 && <p className="pz-quiet">{txt("Toca un objeto para cambiarlo. Si ya está elegido, arrástralo.")}</p>}
          <button type="button" className="pz-main r3-haz" disabled={!escena.objetos.length || hayViva || va} onClick={crea}>{hayViva ? txt("Haciéndose…") : txt("Hacer la pieza")}</button>
          {(sabe.palabras || sabe.foto) && <div className="r3-otras"><span>{txt("O sin montarla tú")}</span><div className="pz-wrap">{sabe.palabras && <button type="button" className="pz-second" disabled={hayViva || va} onClick={() => setHoja("palabras")}><MessageSquareText size={17} />{txt("Con palabras")}</button>}{sabe.foto && <button type="button" className="pz-second" disabled={hayViva || va} onClick={() => setHoja("foto")}><Camera size={17} />{txt("Con una foto")}</button>}</div></div>}
          {ultimas.length > 0 && <section><h2 className="cu-title">{txt("Piezas")}</h2>{ultimas.map((x) => <div className="es-row" key={x.id}><button type="button" onClick={() => x.drive && setMira(x.id)} disabled={!x.drive}><span className="es-cara">{x.drive ? <FotoPieza proyecto={id} pieza={x.id} alt="" /> : <Box size={22} />}</span><span><b>{txt("Pieza")}{" "}{x.n}{x.aprobada && <span className="cu-tag">{txt("Aprobada")}</span>}</b><small>{x.falla ? txtDato(x.falla) : haciendo(x)}{x.pide ? ` · «${x.pide.slice(0, 60)}${x.pide.length > 60 ? "…" : ""}»` : x.de === "foto" ? " " + txt("· de una foto") : ""}{!x.de && x.version !== v?.version && x.estado === "lista" ? " " + txt("· de una versión anterior") : ""}</small></span></button>{x.estado === "haciendo" && <button type="button" className="pz-second" disabled={va} onClick={() => haz(() => para3d(id, x.id))}>{txt("Parar")}</button>}</div>)}</section>}
          {v?.mio && <div className="pz-wrap r3-mas"><button type="button" className="pz-second" onClick={() => setHoja("nombre")}>{txt("Cambiar nombre")}</button><button type="button" className="pz-second" aria-pressed={v.empresa} disabled={va} onClick={() => haz(() => ajusta3d(id, { empresa: !v.empresa }))}>{v.empresa ? <Check size={17} /> : null}{txt("Compartir con la empresa")}</button></div>}
        </div>
      </div>}
      {laia && v && <Pedir hint={txt("Pídeselo a LAIA")} busy={false} onAsk={(q) => laia(`En Agntia Render, en el proyecto «${v.nombre}» (${v.id}): ${q}`)} />}
      {hoja === "poner" && <Poner onClose={() => setHoja("")} pon={anade} />}
      {hoja === "palabras" && <DesdePalabras onClose={() => setHoja("")} manda={async (e) => { pon(await encarga3d(id, e)); setHoja(""); }} />}
      {hoja === "foto" && <DesdeFoto onClose={() => setHoja("")} manda={async (e) => { pon(await encarga3d(id, e)); setHoja(""); }} />}
      {hoja === "nombre" && v && <Nombre titulo="Cambiar el nombre" dice="Guardar" valor={v.nombre} onClose={() => setHoja("")} haz={async (n) => { pon(await ajusta3d(id, { nombre: n })); setHoja(""); }} />}
      {hoja === "ambiente" && escena && <Hoja title={txt("Luz y fondo")} onClose={() => setHoja("")}><div className="r3-form"><Trozos nombre="Luz" de={LUCES} es={escena.ambiente.luz} dice={(x) => NOMBRE_LUZ[x]} elige={(luz) => cambia([{ hacer: "ambiente", luz }])} /><Color nombre="Fondo" color={escena.ambiente.fondo} pon={(fondo) => cambia([{ hacer: "ambiente", fondo }])} lista={["#dfeaf4", "#ffffff", "#efe6ff", "#f5e3c8", "#cfe0c4", "#8fa3b8", "#241b33"]} /></div></Hoja>}
      {pieza?.drive && v && <VerPieza v={v} p={pieza} onClose={() => setMira(null)} aprueba={() => haz(() => aprueba3d(id, pieza.id))} va={va} />}
    </Pantalla>
  );
}

function Poner({ onClose, pon }: { onClose: () => void; pon: (f: Objeto3D["forma"], texto?: string) => void }) {
  const [texto, setTexto] = useState("");
  return <Hoja title={txt("Añadir a la escena")} onClose={onClose}><div className="r3-form"><div className="r3-formas">{FORMAS.filter((f) => f !== "texto").map((f) => <button key={f} type="button" className="pz-second" onClick={() => pon(f)}>{mayus(txtDato(f))}</button>)}</div><form onSubmit={(e) => { e.preventDefault(); if (texto.trim()) pon("texto", texto.trim()); }}><label>{txt("Letras en 3D")}<input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={60} placeholder={txt("Tu texto")} /></label><button type="submit" className="pz-second" disabled={!texto.trim()}>{txt("Poner letras")}</button></form></div></Hoja>;
}
function Trozos<T extends string>({ nombre, de, es, dice = mayus, elige }: { nombre: string; de: readonly T[]; es: T; dice?: (x: T) => string; elige: (x: T) => void }) { return <div className="r3-campo"><span>{nombre}</span><div className="cu-filter" role="group" aria-label={nombre}>{de.map((x) => <button key={x} type="button" aria-pressed={x === es} onClick={() => elige(x)}>{dice(x)}</button>)}</div></div>; }
function Color({ nombre, color, pon, lista = COLORES }: { nombre: string; color: string; pon: (c: string) => void; lista?: readonly string[] }) {
  const [va, setVa] = useState(color), t = useRef(0); useEffect(() => setVa(color), [color]); useEffect(() => () => window.clearTimeout(t.current), []);
  return <div className="r3-campo"><span>{nombre}</span><div className="r3-colores">{lista.map((c) => <button key={c} type="button" style={{ background: c }} aria-label={`${nombre} ${c}`} aria-pressed={c === color.toLowerCase()} onClick={() => pon(c)} />)}<label className="r3-otro" style={{ background: va }}><input type="color" value={va} aria-label={txt("{nombre}: elegir otro", { nombre })} onChange={(e) => { const c = e.target.value; setVa(c); window.clearTimeout(t.current); t.current = window.setTimeout(() => pon(c), 350); }} /></label></div></div>;
}
/** Una barra que enseña el número mientras se mueve y lo guarda al soltar. */
function Barra({ nombre, valor, min, max, paso, pon, unidad = "" }: { nombre: string; valor: number; min: number; max: number; paso: number; pon: (v: number) => void; unidad?: string }) {
  const [va, setVa] = useState(valor); useEffect(() => setVa(valor), [valor]); const fin = () => { if (va !== valor) pon(va); };
  return <label className="r3-barra"><span>{nombre}</span><input type="range" min={Math.min(min, valor)} max={Math.max(max, valor)} step={paso} value={va} onChange={(e) => setVa(Number(e.target.value))} onPointerUp={fin} onKeyUp={fin} onBlur={fin} /><output>{num(va)}{unidad}</output></label>;
}
function Objeto({ o, cambia, copia, quita }: { o: Objeto3D; cambia: (c: Partial<Omit<Objeto3D, "id">>) => void; copia: () => void; quita: () => void }) {
  const [mas, setMas] = useState(false), en = (que: "pos" | "giro" | "medida", i: number) => (x: number) => { const t = [...o[que]] as Objeto3D["pos"]; t[i] = x; cambia(que === "medida" && i === 1 && o.forma !== "plano" && Math.abs(o.pos[1] - o.medida[1] / 2) < 0.011 ? { medida: t, pos: [o.pos[0], x / 2, o.pos[2]] } : { [que]: t }); };
  const tope = (v: number) => Math.max(4, Math.ceil(v * 1.5)), lejos = (v: number) => Math.max(6, Math.ceil(Math.abs(v) * 1.5));
  return <section className="r3-objeto" aria-label={o.nombre}>
    <Color nombre="Color" color={o.color} pon={(color) => cambia({ color })} />
    <Trozos nombre="Material" de={MATERIALES} es={o.material} elige={(material) => cambia(material === "metal" ? { material, metal: 1, rugoso: 0.35 } : o.material === "metal" ? { material, metal: 0, rugoso: 0.6 } : { material })} />
    <Barra nombre="Ancho" unidad=" m" valor={o.medida[0]} min={0.05} max={tope(o.medida[0])} paso={0.05} pon={en("medida", 0)} />{o.forma !== "plano" && <Barra nombre="Alto" unidad=" m" valor={o.medida[1]} min={0.05} max={tope(o.medida[1])} paso={0.05} pon={en("medida", 1)} />}<Barra nombre="Fondo" unidad=" m" valor={o.medida[2]} min={0.05} max={tope(o.medida[2])} paso={0.05} pon={en("medida", 2)} />
    <Barra nombre="Subir" unidad=" m" valor={o.pos[1]} min={0} max={lejos(o.pos[1])} paso={0.05} pon={en("pos", 1)} /><Barra nombre="Girar" unidad="°" valor={o.giro[1]} min={-180} max={180} paso={5} pon={en("giro", 1)} />
    {mas && <><Barra nombre="A los lados" unidad=" m" valor={o.pos[0]} min={-lejos(o.pos[0])} max={lejos(o.pos[0])} paso={0.05} pon={en("pos", 0)} /><Barra nombre="Adelante" unidad=" m" valor={o.pos[2]} min={-lejos(o.pos[2])} max={lejos(o.pos[2])} paso={0.05} pon={en("pos", 2)} /><Barra nombre="Inclinar" unidad="°" valor={o.giro[0]} min={-180} max={180} paso={5} pon={en("giro", 0)} /><Barra nombre="Volcar" unidad="°" valor={o.giro[2]} min={-180} max={180} paso={5} pon={en("giro", 2)} /><Barra nombre="Áspero" valor={o.rugoso} min={0} max={1} paso={0.05} pon={(rugoso) => cambia({ rugoso })} /><Barra nombre="Bordes" valor={o.bisel} min={0} max={1} paso={0.05} pon={(bisel) => cambia({ bisel })} /><Barra nombre="Brilla" valor={o.luz} min={0} max={10} paso={0.5} pon={(luz) => cambia({ luz })} /></>}
    <div className="pz-wrap"><button type="button" className="pz-second" aria-expanded={mas} onClick={() => setMas(!mas)}>{mas ? txt("Menos") : txt("Más ajustes")}</button><button type="button" className="pz-second" onClick={copia}><Copy size={17} />{txt("Duplicar")}</button><button type="button" className="pz-second" data-danger onClick={quita}><Trash2 size={17} />{txt("Quitar")}</button></div>
  </section>;
}
function VerPieza({ v, p, onClose, aprueba, va }: { v: Vista3D; p: Pieza; onClose: () => void; aprueba: () => void; va: boolean }) {
  const [baja, setBaja] = useState(""), [mal, setMal] = useState("");
  const trae = (cual: "glb" | "blend" | "foto", fin: string) => { setBaja(cual); setMal(""); archivo3d(v.id, p.id, cual).then((b) => { const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = `${v.nombre} ${p.n}.${fin}`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60_000); }, (e: unknown) => setMal(said(e))).finally(() => setBaja("")); };
  const boton = (cual: "glb" | "blend" | "foto", fin: string, dice: ReactNode) => <button type="button" className="pz-second" disabled={baja !== ""} onClick={() => trae(cual, fin)}><Download size={17} />{dice}</button>;
  return <Hoja title={txt("Pieza {n}", { n: p.n })} onClose={onClose}><div className="r3-pieza"><FotoPieza proyecto={v.id} pieza={p.id} alt={txt("{nombre}, pieza {n}", { nombre: v.nombre, n: p.n })} /><p className="pz-quiet">{p.agente ? txt("La hizo un agente para {quien}.", { quien: p.quien }) : txt("La hizo {quien}.", { quien: p.quien })}{p.triangulos ? " " + txt("Tiene {n} triángulos.", { n: p.triangulos.toLocaleString(local()) }) : ""}{" "}{txt("Está en Drive, en la carpeta Agntia Render")}{v.mio ? "" : " " + txt("de quien creó el proyecto")}.</p>{mal && <p className="pz-error" role="alert">{mal}</p>}<div className="pz-wrap">{boton("glb", "glb", txt("Pieza 3D"))}{boton("blend", "blend", txt("Para Blender"))}{boton("foto", "png", txt("Foto"))}</div>{v.mio && (p.aprobada ? <p className="cu-tag r3-ok"><Check size={16} />{txt("Aprobada")}</p> : <button type="button" className="pz-main" disabled={va} onClick={aprueba}>{txt("Aprobar esta pieza")}</button>)}</div></Hoja>;
}
